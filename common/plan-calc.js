// 연간 계획(목표·가계부) 계산 (연간 계획 화면과 메인 대시보드가 함께 씀). 화면 코드 없음, 순수 계산만.
// d: hAmA-data/plan/YYYY.json(연도별), st: 화면에서 입력 중인 값 {ED, CHECKED} (대시보드는 비워서 넘기면 d에 저장된 값을 씀)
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
    function rec(g,m){
      const gi=GOALS.indexOf(g),e=ED[gi+":"+m];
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
      if(g.k==="num"){if(r.v==null)return r.s==="x"?false:null;return g.dir===">="?r.v>=g.goal:r.v<=g.goal}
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
      const sav=GOALS.find(g=>g.auto==="net"),savOk=sav?periods(sav,NOW).filter(m=>met(sav,rec(sav,m))).length:0;
      const monthly=GOALS.filter(g=>g.p==="M"&&g.k!=="ms");
      const done=monthly.filter(g=>rec(g,M).s||rec(g,M).v!=null).length;
      // 기록이 있는 가장 최근 달 (이번 달이 비어 있으면 거슬러 올라감)
      let showM=M;while(showM>1&&!(book(showM)&&!book(showM).empty))showM--;
      const show=book(showM)&&!book(showM).empty?book(showM):null;
      return {M,all,cum,nets,savOk,monthly,done,left:monthly.length-done,showM,show,areas:AREAS.filter(Boolean).map(a=>({a,n:GOALS.filter(x=>x.a===a).length,r:areaRate(a)}))};
    }
    return {book,pIdx,rec,met,periods,total,rate,avg,areaRate,summary};
  };
  g.PlanCalc.nowOf=nowOf;
})(window);
