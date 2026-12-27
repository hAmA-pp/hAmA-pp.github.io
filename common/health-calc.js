// 헬스 계산 (헬스 화면이 씀). 화면 코드 없음. 점검: node common/health-calc.test.js
// 저장 형식 hAmA-data/health/log.json (v1):
//  {v:1, ex:[{n:"벤치프레스", part:"가슴"}],                                     내가 정한 운동 종목
//   days:[{d:"YYYY-MM-DD", cardio:[{kind,km,inc,min}], lift:[{n,kg,reps,sets}], note}],   하루 한 건 (안 넣은 값은 null)
//   rt:[{id, name, cardio:[...], lift:[...]}],                                  루틴. 줄마다 고유 번호 r. 체크하면 그 줄을 days에 r째 복사
//   body:[{d, w:체중kg, smm:골격근량kg, pbf:체지방률%, score, vis}],              하루 한 건
//   goals:{days|min|km|sets:{t}, w|smm|pbf:{t, due, start, d}}}                  주간 목표 / 인바디 목표(시작값·정한 날)
(function(g){
  function addDays(d,n){var x=new Date(d+"T00:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
  function weekStart(d){return addDays(d,-(new Date(d+"T00:00:00Z").getUTCDay()+6)%7)}   // 월요일 시작
  function byDate(a){return (a||[]).slice().sort(function(x,y){return x.d<y.d?-1:x.d>y.d?1:0})}
  function normalize(l){
    l=l||{};var a=function(x){return Array.isArray(x)?x:[]};
    return Object.assign({},l,{v:1,ex:a(l.ex),rt:a(l.rt),body:a(l.body),goals:l.goals||{},
      days:a(l.days).map(function(x){return Object.assign({},x,{cardio:a(x.cardio),lift:a(x.lift)})})});
  }
  function daySum(x){
    var o={km:0,min:0,sets:0};
    x.cardio.forEach(function(c){o.km+=c.km||0;o.min+=c.min||0});
    x.lift.forEach(function(l){o.sets+=l.sets||0});
    return o;
  }
  // 이번 주를 마지막으로 n주. 기록 없는 주도 0으로 채움
  function weekly(days,today,n){
    var out=[],at={},w0=weekStart(today);
    for(var i=n-1;i>=0;i--){var w=addDays(w0,-7*i);out.push(at[w]={w:w,days:0,km:0,min:0,sets:0})}
    days.forEach(function(x){var r=at[weekStart(x.d)];if(!r||x.d>today)return;var s=daySum(x);r.days++;r.km+=s.km;r.min+=s.min;r.sets+=s.sets});
    return out;
  }
  // 종목별 요약: 한 날, 세트, 최고 무게, 마지막 날
  function exStats(days){
    var m={};
    days.forEach(function(x){var seen={};x.lift.forEach(function(l){
      var r=m[l.n]||(m[l.n]={n:l.n,days:0,sets:0,kg:0,last:""});
      if(!seen[l.n]){seen[l.n]=1;r.days++}
      r.sets+=l.sets||0;r.kg=Math.max(r.kg,l.kg||0);if(x.d>r.last)r.last=x.d;
    })});
    return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.days-a.days||b.sets-a.sets});
  }
  // 종목 추이: 그날 최고 무게. 무게를 넣은 적이 없는 맨몸 운동은 한 세트 최고 횟수
  function exSeries(days,name){
    var rows=byDate(days).map(function(x){return {d:x.d,l:x.lift.filter(function(l){return l.n===name})}}).filter(function(x){return x.l.length});
    var kg=rows.some(function(x){return x.l.some(function(l){return l.kg>0})}),pts=[];
    rows.forEach(function(x){var v=Math.max.apply(null,x.l.map(function(l){return (kg?l.kg:l.reps)||0}));if(v>0)pts.push({d:x.d,v:v})});
    return {unit:kg?"kg":"회",pts:pts};
  }
  function bodySeries(body,k){return byDate(body).filter(function(b){return b[k]!=null}).map(function(b){return {d:b.d,v:b[k]}})}
  // 목표 진행: {cur, p:0~1, done}. 인바디 목표는 시작값에서 목표까지 온 비율(줄이기·늘리기 모두)
  function goalProgress(k,goal,log,today){
    if(k==="w"||k==="smm"||k==="pbf"){
      var s=bodySeries(log.body,k),cur=s.length?s[s.length-1].v:null;
      var st=goal.start;if(st==null){var f=s.filter(function(x){return x.d>=goal.d})[0];st=f?f.v:null}
      if(cur==null||st==null)return {cur:cur,start:st,p:0,done:false};
      var span=goal.t-st,done=span<0?cur<=goal.t:span>0?cur>=goal.t:cur===goal.t;
      return {cur:cur,start:st,p:done?1:span?Math.max(0,Math.min(1,(cur-st)/span)):0,done:done};
    }
    var c=weekly(log.days,today,1)[0][k];
    return {cur:c,p:Math.min(1,c/goal.t),done:c>=goal.t};
  }
  // 같은 날 기록 합치기. orig: 수정 중이던 날짜(새 기록이면 null)
  function putDay(days,rec,orig){
    var out=days.filter(function(x){return x.d!==orig}),same=out.filter(function(x){return x.d===rec.d})[0];
    if(!same)return out.concat(rec);
    var m={d:rec.d,cardio:same.cardio.concat(rec.cardio),lift:same.lift.concat(rec.lift),note:[same.note,rec.note].filter(Boolean).join("\n")};
    return out.map(function(x){return x===same?m:x});
  }
  // 루틴 한 줄 체크(on)·해제. type: cardio|lift, item.r로 짝을 찾음. 남은 게 없으면 그날 기록도 지움
  function hasItem(days,d,r){return days.some(function(x){return x.d===d&&x.cardio.concat(x.lift).some(function(i){return i.r===r})})}
  function checkItem(days,d,type,item,on){
    if(on===hasItem(days,d,item.r))return days;
    if(on){var rec={d:d,cardio:[],lift:[],note:""};rec[type].push(Object.assign({},item));return putDay(days,rec,null)}
    var no=function(i){return i.r!==item.r};
    return days.map(function(x){return x.d===d?Object.assign({},x,{cardio:x.cardio.filter(no),lift:x.lift.filter(no)}):x})
      .filter(function(x){return x.d!==d||x.cardio.length||x.lift.length||x.note});
  }
  g.HealthCalc={hasItem:hasItem,checkItem:checkItem,addDays:addDays,weekStart:weekStart,byDate:byDate,normalize:normalize,daySum:daySum,weekly:weekly,exStats:exStats,
    exSeries:exSeries,bodySeries:bodySeries,goalProgress:goalProgress,putDay:putDay};
})(typeof window!=="undefined"?window:globalThis);
