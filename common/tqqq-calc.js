// TQQQ 무한매수 계산 (TQQQ 화면과 메인 대시보드가 함께 씀). 화면 코드 없음, 순수 계산만.
// S: 전략 설정, E: 체결 기록 배열 (hAmA-data/tqqq/history.json의 settings, entries)
(function(g){
  const fl=n=>Math.floor(n*100+1e-9)/100,ce=n=>Math.ceil(n*100-1e-9)/100;
  const num=v=>(v===""||v==null||isNaN(+v))?null:+v;
  const hasT=e=>e.t!==undefined&&e.t!==null&&e.t!==""&&!isNaN(+e.t);

  // 체결 기록을 날짜순으로 따라가며 현재 포지션·T·사이클을 계산
  function derive(S,E){
    const N=+S.N||40,rate=(+S.rp||0)/100;
    let total=+S.total||0,capC=total*(1-rate),resC=total*rate;
    let cash=capC,qty=0,cost=0,resUsed=0,tiers={},cyc=1,start=null,cp=0,cc=0,cycles=[],pnlAll=0,T=0;const Ta={};
    const arr=E.slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.ts-b.ts);
    for(const e of arr){
      const v=e.p*e.q;
      if(e.side==="sell"){
        const q=Math.min(e.q,qty);if(q<=0){Ta[e.ts]=T;continue}
        const before=qty;
        cost-=cost*q/qty;const pr=e.p*q;cash+=pr;cp+=pr;qty-=q;
        if(qty<=0){
          const pnl=cp-cc;pnlAll+=pnl;cycles.push({n:cyc,s:start,e:e.d,cc,cp,pnl});
          total=cash+(resC-resUsed);
          if(S.re){capC=total*(1-rate);resC=total*rate}
          cash=capC;cost=0;qty=0;resUsed=0;tiers={};cyc++;start=null;cp=0;cc=0;T=0;
        }else T=hasT(e)?+e.t:ce(T*qty/before);
      }else{
        if(!start)start=e.d;
        if(e.side==="reserve"){resUsed+=v;tiers[e.tier]=1;if(hasT(e))T=+e.t}
        else{
          const unit=(cash>0&&N-T>0)?cash/(N-T):capC/N;
          cash-=v;T=hasT(e)?+e.t:ce(T+v/unit);
        }
        qty+=e.q;cost+=v;cc+=v;
      }
      Ta[e.ts]=T;
    }
    return {capC,resC,cash,qty,avg:qty>0?cost/qty:0,resLeft:resC-resUsed,tiers,cyc,start,cycles,pnlAll,total,T,Ta};
  }

  // 오늘의 LOC 주문. D는 derive 결과
  function orders(S,D){
    const N=+S.N||40,tg=+S.tg||0,fb=+S.fb||0,pc=num(S.pc);
    const {cash,qty,avg,T}=D;
    const ex=T>N-1;
    const unit=(ex||cash<=0)?0:cash/(N-T);
    const star=tg-(tg*2/N)*T,front=T<N/2,sub=S.m01?0.01:0;
    const ORD=[],msgs=[];
    if(cash<0)msgs.push("잔금이 마이너스입니다. 체결 기록이나 총 투자 총액을 확인하세요.");
    if(qty===0){
      if(pc==null)msgs.push("전일 종가를 입력하면 첫 매수 주문을 계산합니다.");
      else{const p=fl(pc*(1+fb/100)),q=Math.floor(unit/p);ORD.push({side:"buy",type:"LOC (첫 매수)",p,q});if(q<1)msgs.push("1회 매수금으로 1주를 살 수 없습니다.")}
    }else{
      const starP=avg*(1+star/100);
      if(ex)msgs.push(`원금 소진 구간입니다(T=${T.toFixed(2)}). 신규 LOC 매수는 없습니다. 쿼터손절 모드는 원문 규칙대로 직접 진행하세요. 보유 수량의 1/4은 ${Math.floor(qty/4)}주입니다.`);
      else if(front){
        const pa=fl(avg),pb=fl(starP-sub),qa=Math.floor(unit/2/pa),qb=Math.floor(unit/2/pb);
        ORD.push({side:"buy",type:"LOC 평단 0.5회",p:pa,q:qa},{side:"buy",type:"LOC 별가 0.5회",p:pb,q:qb});
        if(qa<1||qb<1)msgs.push("반 회차 금액이 1주 미만인 주문이 있습니다.");
      }else{
        const pb=fl(starP-sub),qb=Math.floor(unit/pb);
        ORD.push({side:"buy",type:"LOC 별가 1회",p:pb,q:qb});
        if(qb<1)msgs.push("1회 매수금으로 1주를 살 수 없습니다.");
      }
      const q1=Math.floor(qty/4),q2=qty-q1;
      if(q1>0)ORD.push({side:"sell",type:"LOC 별가 (수량의 1/4)",p:ce(starP),q:q1});
      if(q2>0)ORD.push({side:"sell",type:"지정가 목표가 (나머지 3/4)",p:ce(avg*(1+tg/100)),q:q2});
    }
    return {ORD,msgs,unit,star,front,ex};
  }

  g.TQ={derive,orders,hasT,fl,ce,num};
})(window);
