// 테니스 일지 계산 (테니스 일지 화면이 씀, 대시보드에서 재사용 가능). 화면 코드 없음.
// 저장 형식 hAmA-data/tennis/log.json:
//  {v, matches:[{id,d:"YYYY-MM-DD",ev,kind:"대회|연습경기|클럽",fmt:"단식|복식",round,partner,opp,score:"6-4 3-6 10-7",res:"W|L|D",
//               st:{fi,ft,df,ace,win,ue}, good, bad, cmt}],
//   serves:[{id,d,tot,in,kind,note}]}
(function(g){
  // 점수 "6-4 3-6 10-7", "7-6(5) 6-3" → 세트·게임 득실과 결과. 10점 이상 마지막 세트는 매치 타이브레이크(세트만 셈)
  function parseScore(s){
    var sets=[],re=/(\d+)\s*[-:]\s*(\d+)/g,m;
    while((m=re.exec(String(s||""))))sets.push([+m[1],+m[2]]);
    var sw=0,sl=0,gw=0,gl=0;
    sets.forEach(function(x,i){
      if(x[0]>x[1])sw++;else if(x[0]<x[1])sl++;
      var mtb=i===sets.length-1&&i>0&&Math.max(x[0],x[1])>=10;
      if(!mtb){gw+=x[0];gl+=x[1]}
    });
    var res=sets.length?(sw>sl?"W":sw<sl?"L":gw>gl?"W":gw<gl?"L":"D"):"";
    return {sets:sets,sw:sw,sl:sl,gw:gw,gl:gl,res:res};
  }
  function sortMatches(ms){return (ms||[]).slice().sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:String(b.id).localeCompare(String(a.id))})}
  function num(v){return v===null||v===undefined||v===""||isNaN(+v)?null:+v}
  function matchStats(ms){
    var o={n:ms.length,w:0,l:0,d:0,sw:0,sl:0,gw:0,gl:0,serve:{n:0,fi:0,ft:0,df:0,dfN:0,win:0,wN:0,ue:0,uN:0,ueW:null,ueL:null}};
    var ueW=[],ueL=[];
    ms.forEach(function(m){
      if(m.res==="W")o.w++;else if(m.res==="L")o.l++;else o.d++;
      var p=parseScore(m.score);o.sw+=p.sw;o.sl+=p.sl;o.gw+=p.gw;o.gl+=p.gl;
      var s=m.st||{},any=false,v;
      if(num(s.ft)){o.serve.ft+=num(s.ft);o.serve.fi+=num(s.fi)||0;any=true}
      if((v=num(s.df))!==null){o.serve.df+=v;o.serve.dfN++;any=true}
      if((v=num(s.win))!==null){o.serve.win+=v;o.serve.wN++;any=true}
      if((v=num(s.ue))!==null){o.serve.ue+=v;o.serve.uN++;any=true;(m.res==="W"?ueW:m.res==="L"?ueL:[]).push(v)}
      if(num(s.ace))any=true;
      if(any)o.serve.n++;
    });
    var avg=function(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null};
    o.serve.ueW=avg(ueW);o.serve.ueL=avg(ueL);
    return o;
  }
  function groupBy(ms,f){
    var m={};ms.forEach(function(x){var k=f(x);if(!k)return;var r=m[k]||(m[k]={k:k,n:0,w:0,l:0});r.n++;if(x.res==="W")r.w++;else if(x.res==="L")r.l++});
    return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.n-a.n||b.w-a.w});
  }
  // 서브: 전체, 최근 5회와 그 전 5회 성공률
  function serveStats(ss){
    ss=(ss||[]).slice().sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});
    var rate=function(a){var t=0,i=0;a.forEach(function(x){t+=x.tot;i+=x.in});return t?i/t:null};
    var tot=0,inn=0;ss.forEach(function(x){tot+=x.tot;inn+=x.in});
    return {n:ss.length,tot:tot,in:inn,recent:ss.length?rate(ss.slice(-5)):null,prev:ss.length>5?rate(ss.slice(-10,-5)):null};
  }
  function groupServe(ss){
    var m={};(ss||[]).forEach(function(x){var k=x.kind||"섞어서",r=m[k]||(m[k]={k:k,n:0,tot:0,in:0});r.n++;r.tot+=x.tot;r.in+=x.in});
    return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.tot-a.tot});
  }
  var H9=9*3600e3;
  function kday(t){return new Date(t+H9).toISOString().slice(0,10)}
  // 잔디용: 날짜 → {n: 그날 테니스 활동 수, what: 무엇을 했는지}
  function activityDays(log,tennisEvents){
    var d={};function add(k,w){var x=d[k]||(d[k]={n:0,what:[]});x.n++;if(x.what.length<4)x.what.push(w)}
    (tennisEvents||[]).forEach(function(e){if(e.t<=Date.now())add(kday(e.t),e.n)});
    ((log&&log.matches)||[]).forEach(function(m){add(m.d,"경기 "+(m.res==="W"?"승":m.res==="L"?"패":"")+(m.ev?" · "+m.ev:""))});
    ((log&&log.serves)||[]).forEach(function(s){add(s.d,"서브 "+s.in+"/"+s.tot)});
    return d;
  }
  // 캘린더에 '대회'가 들어간 최근 일정 중 경기 기록이 없는 날
  function unrecordedTournaments(tennisEvents,matches,days){
    var from=Date.now()-days*864e5,have={},seen={},out=[];
    (matches||[]).forEach(function(m){have[m.d]=1});
    (tennisEvents||[]).forEach(function(e){
      if(e.t<from||e.t>Date.now()||!/대회|신인부|대항전|오픈/.test(e.n))return;
      var k=kday(e.t);if(have[k]||seen[k])return;seen[k]=1;out.push(e);
    });
    return out.reverse().slice(0,8);
  }
  // 테니스 일정 종류 (제목으로)
  var CATS=[["레슨",/레슨/],["대회",/대회|신인부|대항전|오픈/],["월례회·모임",/월례회|모임|번개|정모/],["장비",/스트링|그립|라켓/]];
  function tennisCats(evs){
    var m={};(evs||[]).forEach(function(e){var k="일반 테니스";for(var i=0;i<CATS.length;i++)if(CATS[i][1].test(e.n)){k=CATS[i][0];break}m[k]=(m[k]||0)+1});
    return Object.keys(m).map(function(k){return {k:k,n:m[k]}}).sort(function(a,b){return b.n-a.n});
  }
  g.TennisCalc={parseScore:parseScore,sortMatches:sortMatches,matchStats:matchStats,groupBy:groupBy,serveStats:serveStats,groupServe:groupServe,
    activityDays:activityDays,unrecordedTournaments:unrecordedTournaments,tennisCats:tennisCats};
})(typeof window!=="undefined"?window:globalThis);
