// 테니스 일지 계산 (테니스 일지 화면이 씀). 화면 코드 없음.
// 저장 형식 hAmA-data/tennis/log.json (v2):
//  {v:2, events:[{id, d:"YYYY-MM-DD", ev:"신인부(홍성)", kind:"대회|연습경기|클럽", fmt:"단식|복식", partner,
//                 games:[{round:"예선 1경기", opp, score:"6-4", res:"W|L|D", surf:"하드|클레이|잔디"}], final:"본선 64강", good, bad, cmt}],
//   serves:[{id,d,tot,in,kind,note}]}
// v1(경기 한 건씩 matches[])은 normalize()가 v2로 옮긴다: 같은 날·같은 이름·같은 단복식 경기를 한 대회로 묶음.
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

  function normalize(log){
    log=log||{};
    var out={v:2,events:Array.isArray(log.events)?log.events.slice():[],serves:Array.isArray(log.serves)?log.serves:[]};
    (log.matches||[]).forEach(function(m){                         // v1 → v2
      var e=out.events.find(function(x){return x._v1&&x.d===m.d&&x.ev===(m.ev||"")&&x.fmt===m.fmt});
      if(!e){e={id:m.id,d:m.d,ev:m.ev||"",kind:m.kind||"대회",fmt:m.fmt||"복식",partner:m.partner||"",games:[],final:"",good:m.good||"",bad:m.bad||"",cmt:m.cmt||"",_v1:1};out.events.push(e)}
      e.games.push({round:m.round||"",opp:m.opp||"",score:m.score||"",res:m.res||""});
    });
    out.events.forEach(function(e){delete e._v1;e.games=e.games||[]});
    return out;
  }

  function sortEvents(es){return (es||[]).slice().sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:String(b.id).localeCompare(String(a.id))})}
  // 모든 경기를 한 줄씩 (대회 정보 포함), 최신 대회 먼저 · 대회 안에서는 입력 순서
  function flatGames(es){
    var out=[];sortEvents(es).forEach(function(e){(e.games||[]).forEach(function(x,i){out.push({d:e.d,ev:e.ev,kind:e.kind,fmt:e.fmt,partner:e.partner,round:x.round,opp:x.opp,score:x.score,res:x.res,surf:x.surf||"",eid:e.id,i:i})})});
    return out;
  }
  function record(games){var w=0,l=0,d=0;(games||[]).forEach(function(x){if(x.res==="W")w++;else if(x.res==="L")l++;else d++});return {w:w,l:l,d:d}}
  // 최종 결과 자동: 진 경기(마지막으로 진 경기)의 라운드. 진 경기가 없으면 결승 승리일 때만 우승, 아니면 비움
  function autoFinal(e){
    var gs=e.games||[];if(!gs.length)return "";
    var lost=gs.filter(function(x){return x.res==="L"});
    if(lost.length)return lost[lost.length-1].round||"";
    var last=gs[gs.length-1];
    if(/결승/.test(last.round||"")&&!/준결승/.test(last.round||"")&&last.res==="W")return "우승";
    return "";
  }
  function finalOf(e){return (e.final||"").trim()||autoFinal(e)}

  function matchStats(games){
    var o={n:games.length,w:0,l:0,d:0,sw:0,sl:0,gw:0,gl:0};
    games.forEach(function(m){
      if(m.res==="W")o.w++;else if(m.res==="L")o.l++;else o.d++;
      var p=parseScore(m.score);o.sw+=p.sw;o.sl+=p.sl;o.gw+=p.gw;o.gl+=p.gl;
    });
    return o;
  }
  function groupBy(games,f){
    var m={};games.forEach(function(x){var k=f(x);if(!k)return;var r=m[k]||(m[k]={k:k,n:0,w:0,l:0});r.n++;if(x.res==="W")r.w++;else if(x.res==="L")r.l++});
    return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.n-a.n||b.w-a.w});
  }
  // 라운드 단계: 예선 / 본선 / 그 밖
  function stageOf(round){round=round||"";return /예선|조별|리그/.test(round)?"예선":/본선|강$|강\s|준결승|결승|8강|4강|16강|32강|64강|128강/.test(round)?"본선":round?"기타":""}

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
    ((log&&log.events)||[]).forEach(function(e){var r=record(e.games);add(e.d,(e.ev||e.kind||"경기")+" "+r.w+"승 "+r.l+"패"+(finalOf(e)?" · "+finalOf(e):""))});
    ((log&&log.serves)||[]).forEach(function(s){add(s.d,"서브 "+s.in+"/"+s.tot)});
    return d;
  }
  // 캘린더에 '대회'가 들어간 최근 일정 중 기록이 없는 날
  function unrecordedTournaments(tennisEvents,events,days){
    var from=Date.now()-days*864e5,have={},seen={},out=[];
    (events||[]).forEach(function(m){have[m.d]=1});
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
  g.TennisCalc={parseScore:parseScore,normalize:normalize,sortEvents:sortEvents,flatGames:flatGames,record:record,autoFinal:autoFinal,finalOf:finalOf,
    matchStats:matchStats,groupBy:groupBy,stageOf:stageOf,serveStats:serveStats,groupServe:groupServe,
    activityDays:activityDays,unrecordedTournaments:unrecordedTournaments,tennisCats:tennisCats};
})(typeof window!=="undefined"?window:globalThis);
