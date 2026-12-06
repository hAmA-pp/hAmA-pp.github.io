// 일정(구글 캘린더) 읽기·분류·집계 (일정 화면과 메인 대시보드가 함께 씀). 화면 코드 없음.
// 저장 형식 hAmA-data/calendar/events.json: {v, importedAt, cals:[이름], skipped:{recurring}, events:[[시작(UTC ms), 분, 종일(0/1), 캘린더번호, 제목]]}
//          hAmA-data/calendar/rules.json : {v, kinds:[{name, kw:[제목 키워드], cal:[캘린더 이름]}]}  위에서부터 먼저 맞는 종류
(function(g){
  var H9=9*3600e3,DAY=864e5;

  // 기본 분류 규칙: 1차로 제목 키워드, 맞는 게 없으면 2차로 캘린더 이름
  var DEFAULT_RULES={v:1,kinds:[
    {name:"테니스",kw:["테니스","tennis","월례회","신인부","클럽대항전","스트링"],cal:[]},
    {name:"기타 운동",kw:["헬스","스쿼시","탁구","배드민턴","러닝","수영","요가","필라테스","등산","골프"],cal:["Sports"]},
    {name:"경조사",kw:["결혼","웨딩","돌잔치","장례","조문","부고"],cal:[]},
    {name:"휴가",kw:["연차","휴가","패밀리데이","반차"],cal:[]},
    {name:"모임·회식",kw:["회식","모임","MT","나이트","청첩장","동창","뒤풀이","약속","술","저녁"],cal:[]},
    {name:"업무",kw:["출장","야간근무","교육","평가","워크샵","세미나","회의"],cal:["Company"]},
    {name:"자기관리·병원",kw:["미용","제모","치료","병원","치과","피부","검진"],cal:[]},
    {name:"배움",kw:["학원","레슨","수업","강의"],cal:[]}
  ]};
  var OTHER="기타";

  /* ---------- .ics 읽기 ---------- */
  function unesc(s){return s.replace(/\\n/gi," ").replace(/\\([,;\\])/g,"$1").trim()}
  // TZID 지역 시각 → UTC ms (서머타임 포함, Intl 사용)
  function zoned(y,mo,d,h,mi,s,tz){
    var guess=Date.UTC(y,mo-1,d,h,mi,s);
    try{
      var f=new Intl.DateTimeFormat("en-US",{timeZone:tz,year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric",hourCycle:"h23"});
      for(var i=0;i<2;i++){var p={};f.formatToParts(new Date(guess)).forEach(function(x){p[x.type]=+x.value});
        guess+=Date.UTC(y,mo-1,d,h,mi,s)-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)}
      return guess;
    }catch(e){return Date.UTC(y,mo-1,d,h,mi,s)-H9}
  }
  function dt(key,v){
    var m=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/.exec(v);if(!m)return null;
    if(!m[4])return {t:Date.UTC(+m[1],+m[2]-1,+m[3])-H9,a:1};                 // 종일: 한국 자정
    if(m[7])return {t:Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]),a:0};
    var tz=(/TZID=([^;:]+)/.exec(key)||[])[1]||"Asia/Seoul";
    return {t:zoned(+m[1],+m[2],+m[3],+m[4],+m[5],+m[6],tz),a:0};
  }
  // text: .ics 내용, cal: 캘린더 이름 → {events:[{t,m,a,cal,n}], recurring, cancelled}
  function parseICS(text,cal){
    text=text.replace(/\r?\n[ \t]/g,"");
    var out=[],rec=0,can=0;
    text.split("BEGIN:VEVENT").slice(1).forEach(function(blk){
      var body=blk.split("END:VEVENT")[0],s=null,e=null,n="",rr=false,st="";
      body.split(/\r?\n/).forEach(function(line){
        var i=line.indexOf(":");if(i<0)return;var k=line.slice(0,i),v=line.slice(i+1),key=k.split(";")[0];
        if(key==="DTSTART")s=dt(k,v);else if(key==="DTEND")e=dt(k,v);else if(key==="SUMMARY")n=unesc(v);else if(key==="RRULE")rr=true;else if(key==="STATUS")st=v;
      });
      if(!s)return;if(rr){rec++;return}if(st==="CANCELLED"){can++;return}
      var mins=e?Math.max(0,Math.round((e.t-s.t)/6e4)):(s.a?1440:60);
      out.push({t:s.t,m:mins,a:s.a,cal:cal,n:n||"(제목 없음)"});
    });
    return {events:out,recurring:rec,cancelled:can};
  }
  // 여러 캘린더 → 저장 형식
  function pack(list){ // list: [{cal, events}]
    var cals=[],ev=[],seen={};
    list.forEach(function(x){var ci=cals.indexOf(x.cal);if(ci<0){ci=cals.length;cals.push(x.cal)}
      x.events.forEach(function(e){var k=e.t+"|"+e.n+"|"+ci;if(seen[k])return;seen[k]=1;ev.push([e.t,e.m,e.a,ci,e.n])})});
    // 시각 → 캘린더 → 제목 → 길이 순으로 고정 (구글이 같은 시각 일정을 매번 다른 순서로 줘도 결과가 같게)
    ev.sort(function(a,b){return a[0]-b[0]||a[3]-b[3]||(a[4]<b[4]?-1:a[4]>b[4]?1:0)||a[1]-b[1]||a[2]-b[2]});
    return {v:1,importedAt:new Date().toISOString(),cals:cals,events:ev};
  }
  function unpack(d){return (d&&d.events||[]).map(function(r){return {t:r[0],m:r[1],a:r[2],cal:d.cals[r[3]],n:r[4]}})}

  /* ---------- 분류 ---------- */
  function kindOf(e,rules){
    var ks=(rules||DEFAULT_RULES).kinds,t=(e.n||"").toLowerCase(),i,j;
    for(i=0;i<ks.length;i++)for(j=0;j<(ks[i].kw||[]).length;j++){var w=String(ks[i].kw[j]).trim().toLowerCase();if(w&&t.indexOf(w)>=0)return ks[i].name}
    for(i=0;i<ks.length;i++)if((ks[i].cal||[]).indexOf(e.cal)>=0)return ks[i].name;
    return OTHER;
  }
  function kindNames(rules){return (rules||DEFAULT_RULES).kinds.map(function(k){return k.name}).concat([OTHER])}

  /* ---------- 집계 (한국 시간 기준) ---------- */
  function kst(t){var d=new Date(t+H9);return {y:d.getUTCFullYear(),mo:d.getUTCMonth()+1,d:d.getUTCDate(),wd:d.getUTCDay(),h:d.getUTCHours(),key:d.toISOString().slice(0,10)}}
  // 날짜별: 일정 있는 날, 바쁜 날(평일 18시 이후 시작 또는 주말의 시간 일정)
  function days(events){
    var D={};
    events.forEach(function(e){
      var k=kst(e.t),x=D[k.key]||(D[k.key]={y:k.y,mo:k.mo,wd:k.wd,any:false,busy:false,eve:false,wk:false,min:0});
      if(e.a)return;                                  // 종일 일정(연차·생일 등)은 바쁜 정도에서 제외
      x.any=true;x.min+=e.m;
      if(k.wd===0||k.wd===6){x.busy=true;x.wk=true}else if(k.h>=18){x.busy=true;x.eve=true}
    });
    return D;
  }
  // 기간 [from,to) 요약
  function summarize(events,rules,from,to){
    var ev=events.filter(function(e){return e.t>=from&&e.t<to}),D=days(ev),kinds={};
    ev.forEach(function(e){var k=kindOf(e,rules);kinds[k]=(kinds[k]||0)+1});
    var dd=Object.keys(D).map(function(k){return D[k]});
    return {n:ev.length,kinds:kinds,days:dd.filter(function(x){return x.any}).length,busy:dd.filter(function(x){return x.busy}).length,
      eve:dd.filter(function(x){return x.eve}).length,wk:dd.filter(function(x){return x.wk}).length,hours:dd.reduce(function(s,x){return s+x.min},0)/60};
  }
  function monthStart(y,m){return Date.UTC(y,m-1,1)-H9}
  function yearStart(y){return monthStart(y,1)}
  // 해당 연도 1~12월 요약 배열
  function months(events,rules,y){var a=[];for(var m=1;m<=12;m++)a.push(summarize(events,rules,monthStart(y,m),m===12?yearStart(y+1):monthStart(y,m+1)));return a}
  function years(events){var s={};events.forEach(function(e){s[kst(e.t).y]=1});return Object.keys(s).map(Number).sort()}
  // 주말 수(기간 안 토·일 날짜 수), 주 수
  function weekendDays(from,to){var n=0;for(var t=from;t<to;t+=DAY){var w=new Date(t+H9).getUTCDay();if(w===0||w===6)n++}return n}
  function upcoming(events,now,n){return events.filter(function(e){return e.t>=now}).slice(0,n||5)}

  g.CalCalc={DEFAULT_RULES:DEFAULT_RULES,OTHER:OTHER,parseICS:parseICS,pack:pack,unpack:unpack,kindOf:kindOf,kindNames:kindNames,
    kst:kst,days:days,summarize:summarize,monthStart:monthStart,yearStart:yearStart,months:months,years:years,weekendDays:weekendDays,upcoming:upcoming};
})(typeof window!=="undefined"?window:globalThis);
