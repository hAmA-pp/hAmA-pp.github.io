// 연간 계획(목표·가계부) 계산 (연간 계획 화면과 메인 대시보드가 함께 씀). 화면 코드 없음, 순수 계산만.
// d: hAmA-data/plan/YYYY.json(연도별), st: 화면에서 입력 중인 값 {ED, CHECKED}과 헬스 인바디 기록 body(health/log.json) (대시보드는 비워서 넘기면 d에 저장된 값을 씀)
// 저장 형식: data.json에 ED(목표별 월 기록, "목표번호:월" → {s|v|why}), RET(월 회고), CHECKED(점검 완료한 달)가 함께 들어감
(function(g){
  // 이번 달: 계획 연도가 올해면 오늘 날짜의 달(데이터의 NOW보다 늦으면), 아니면 데이터의 NOW 그대로
  function nowOf(d){var t=new Date(),y=d.META&&+d.META.year;if(y===t.getFullYear())return Math.max(+d.NOW||1,t.getMonth()+1);if(y&&y<t.getFullYear())return 12;return +d.NOW||1}
  g.PlanCalc=function(d,st){
    // 화면에서 입력 중인 값(st)이 없으면 데이터 파일에 저장된 값(d.ED, d.CHECKED)을 쓴다
    const {GOALS,SUM,BUD,AREAS}=d,NOW=nowOf(d),ED=(st&&st.ED)||d.ED||{},CHECKED=(st&&st.CHECKED)||d.CHECKED||{};

    // 가계부: 변동비 = 지출 합계 − 카드로 낸 고정비 (카드비에 이미 포함되므로 이중 계산 방지)
    function book(m){
      const b=BUD[m];
      if(!b){const s=SUM[m];if(!s)return null;return {sal:s[0],oth:s[1],inc:s[0]+s[1],fix:s[2],vr:s[3],out:s[2]+s[3],net:s[0]+s[1]-s[2]-s[3],detail:false}}
      let sal=0,oth=0,minus=0;b.tx.forEach(([sg,c,a])=>{if(sg==="+"){c==="급여"?sal+=a:oth+=a}else minus+=a});
      const fix=b.fx.reduce((s,r)=>s+r[1],0),cardFx=b.fx.filter(r=>r[2]==="카드").reduce((s,r)=>s+r[1],0);
      const vr=Math.max(0,minus-cardFx); // 카드비가 아직 안 들어온 달은 음수가 되지 않게
      return {sal,oth,inc:sal+oth,fix,vr,cardFx,minus,out:fix+vr,net:sal+oth-fix-vr,detail:true,empty:!b.tx.length};
    }
    // 목표의 m월 기록 (점검 화면에서 입력한 값이 우선)
    function pIdx(g,m){return g.p==="Q"?Math.ceil(m/3)-1:g.p==="H"?(m<=6?0:1):m-1}
    // 오늘 기록: g.day={t:"n"(횟수)|"b"(달성·미달), dir, goal}, g.days={"MM-DD":횟수 또는 1|0}. 매월 체크 목표에서만 쓴다
    const dayOn=g=>!!(g.day&&g.k==="chk"&&g.p==="M"&&!g.auto);
    const mmdd=(m,i)=>String(m).padStart(2,"0")+"-"+String(i).padStart(2,"0");
    // 그날 값. 달성·미달은 누르지 않고 지나간 날을 미달(0)로 본다. 오늘은 아직 비워 두고, 켠 날(day.from) 전은 세지 않는다
    function dayVal(g,m,i){
      const v=(g.days||{})[mmdd(m,i)];if(v!=null||g.day.t!=="b")return v;
      const t=new Date();return mmdd(m,i)>=(g.day.from||"01-01")&&new Date(+d.META.year,m-1,i)<new Date(t.getFullYear(),t.getMonth(),t.getDate())?0:undefined;
    }
    function dayInfo(g,m){
      const y=+d.META.year,vs=Array.from({length:new Date(y,m,0).getDate()},(_,i)=>dayVal(g,m,i+1)).filter(v=>v!=null);
      const n=vs.reduce((s,v)=>s+v,0),left=Math.ceil((new Date(y,m,1)-new Date())/864e5); // left: 오늘을 포함해 남은 날(지난달은 0 이하)
      return {n,logged:vs.length,left,ok:g.day.dir==="<="?n<=g.day.goal:n>=g.day.goal};
    }
    const isBody=g=>g.k==="num"&&(g.auto==="w"||g.auto==="smm"||g.auto==="pbf");
    function rec(g,m){
      if(isBody(g)){ // 그 달에 마지막으로 잰 인바디 값
        const p=d.META.year+"-"+String(m).padStart(2,"0"),b=((st&&st.body)||[]).filter(x=>x.d.startsWith(p)&&x[g.auto]!=null).sort((x,y)=>x.d<y.d?1:-1)[0];
        if(b)return {v:b[g.auto],d:b.d};
      }
      const gi=GOALS.indexOf(g),e=ED[gi+":"+m];
      if(dayOn(g)){
        const i=dayInfo(g,m),why=e&&e.why;
        // 기록이 없는 달은 직접 고른 값(e)을 쓴다. '이하' 목표는 빠뜨린 기록이 있을 수 있어 확인(e.s)해야 달성
        if(i.logged)return {n:i.n,why,s:g.day.dir==="<="?(!i.ok?"x":e&&e.s==="o"?"o":undefined):i.ok?"o":i.left<=0?"x":undefined};
      }
      if(e)return e;
      if(g.auto==="net"){const b=book(m);return b&&!b.empty?{v:b.net}:{}}
      if(g.auto==="check"&&m===NOW&&CHECKED[m])return {s:"o"};
      if(g.k==="ms")return {s:g.s,note:g.note};
      const raw=(g.v||[])[pIdx(g,m)];
      if(raw==null)return {};
      if(g.k==="ratio")return raw[0]==null?{}:{used:raw[0],lim:raw[1]};
      if(g.k==="num"||g.k==="cnt"||g.k==="sum")return {v:raw};
      const [s,note]=String(raw).split("|");return {s,note};
    }
    function met(g,r){
      if(g.k==="chk")return r.s==="o"?true:r.s==="x"?false:null;
      if(g.k==="num"){if(r.v==null)return r.s==="x"?false:null;if(g.goal==null)return null; /* 목표값을 정하기 전엔 기록만 */return g.dir===">="?r.v>=g.goal:r.v<=g.goal}
      if(g.k==="ratio")return r.used==null?null:r.used>=r.lim;
      return null;
    }
    function periods(g,upto){ // upto월까지 끝난 기간 + 현재 기간
      if(g.p==="Q")return [3,6,9,12].filter(e=>e-2<=upto);
      if(g.p==="H")return [6,12].filter(e=>e-5<=upto);
      return Array.from({length:upto},(_,i)=>i+1);
    }
    function total(g,upto){let s=0;for(let m=1;m<=(upto||NOW);m++){const r=rec(g,m);if(r.v!=null)s+=r.v}return s}
    function rate(g,upto){
      upto=upto||NOW;
      if(g.k==="ms")return g.s==="done"?1:g.s==="doing"?.5:0;
      if(g.k==="cnt"||g.k==="sum"){const s=total(g,upto);return Math.max(0,Math.min(1,s/g.goal))}
      let ok=0,n=0;periods(g,upto).forEach(m=>{const r=met(g,rec(g,m));if(r!==null){n++;if(r)ok++}});
      return n?ok/n:null;
    }
    const avg=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((s,x)=>s+x,0)/a.length:0};
    const areaRate=a=>avg(GOALS.filter(g=>g.a===a).map(g=>rate(g)));

    // 요약 화면용 숫자 (연간 계획 '요약' 탭과 메인 대시보드)
    function summary(M){
      M=M||NOW;
      const all=avg(GOALS.map(g=>rate(g)));
      let cum=0;const nets=[];for(let m=1;m<=12;m++){const x=book(m);const v=x&&!x.empty?x.net:null;nets.push(v);if(v!=null)cum+=v}
      const savOk=nets.slice(0,NOW).filter(v=>v!=null&&v>=d.META.saveGoal).length;
      const monthly=GOALS.filter(g=>g.p==="M"&&g.k!=="ms");
      const done=monthly.filter(g=>rec(g,M).s||rec(g,M).v!=null).length;
      // 기록이 있는 가장 최근 달 (이번 달이 비어 있으면 거슬러 올라감)
      let showM=M;while(showM>1&&!(book(showM)&&!book(showM).empty))showM--;
      const show=book(showM)&&!book(showM).empty?book(showM):null;
      return {M,all,cum,nets,savOk,monthly,done,left:monthly.length-done,showM,show,areas:AREAS.filter(Boolean).map(a=>({a,n:GOALS.filter(x=>x.a===a).length,r:areaRate(a)}))};
    }
    return {book,pIdx,dayOn,dayVal,dayInfo,isBody,rec,met,periods,total,rate,avg,areaRate,summary};
  };
  g.PlanCalc.nowOf=nowOf;
})(window);
