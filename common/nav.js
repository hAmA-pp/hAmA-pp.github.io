// 하위 페이지 공용 상단 메뉴: <body> 맨 앞에서 <script src="../common/nav.js"></script>로 불러온다.
// 메인 페이지와 같은 구성(☰ · TQQQ · PLAN · TOOLS · ABOUT · hAmA · 연결 설정 · 테마)을 그리고 동작을 붙인다.
(function(){
  var me=document.currentScript,root=new URL("../",me.src).href,path=location.pathname;
  var cur=/\/tqqq\//.test(path)?"tqqq":/\/plan\//.test(path)?"plan":"";
  function on(k){return cur===k?' class="hm-link on" aria-current="page"':' class="hm-link"'}
  function don(k){return cur===k?' class="on" aria-current="page"':''}
  var svgMenu='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
  var svgX='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var svgKey='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4"/><path d="M10.4 12.6 20 3M16.5 6.5l3 3M14 9l2.5 2.5"/></svg>';
  var svgMoon='<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var svgSun='<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  me.insertAdjacentHTML("beforebegin",
    '<header class="hm-top" id="top">'+
      '<div class="hm-l">'+
        '<button class="hm-icon" id="hmMenu" type="button" aria-label="메뉴 열기" aria-controls="hmDrawer" aria-expanded="false">'+svgMenu+'</button>'+
        '<a'+on("tqqq")+' href="'+root+'tqqq/">TQQQ</a>'+
        '<a'+on("plan")+' href="'+root+'plan/">PLAN</a>'+
        '<a class="hm-link" href="'+root+'#tools">TOOLS</a>'+
        '<a class="hm-link" href="'+root+'#about">ABOUT</a>'+
      '</div>'+
      '<a class="hm-logo" href="'+root+'">hAmA</a>'+
      '<div class="hm-r">'+
        '<a class="hm-icon" id="hmKey" href="'+root+'#connect" aria-label="GitHub 연결 설정" title="GitHub 연결 설정">'+svgKey+'<span class="hm-dot"></span></a>'+
        '<button class="hm-icon hm-theme" id="hmTheme" type="button" aria-label="다크/라이트 모드 전환" title="다크/라이트 모드 전환">'+svgMoon+svgSun+'</button>'+
      '</div>'+
    '</header>'+
    '<div class="hm-dim" id="hmDim"></div>'+
    '<aside class="hm-drawer" id="hmDrawer" aria-label="메뉴" aria-hidden="true">'+
      '<div class="hm-head"><a class="hm-logo" href="'+root+'">hAmA</a>'+
        '<button class="hm-icon" id="hmClose" type="button" aria-label="메뉴 닫기">'+svgX+'</button></div>'+
      '<div class="hm-list">'+
        '<a href="'+root+'"><b>HOME</b><small>메인 페이지</small></a>'+
        '<a'+don("tqqq")+' href="'+root+'tqqq/"><b>TQQQ 무한매수</b><small>주문 계산 · 토스 자동 주문 · 체결 이력</small></a>'+
        '<a'+don("plan")+' href="'+root+'plan/"><b>PLAN</b><small>연간계획 · 월간점검 · 가계부</small></a>'+
        '<a href="'+root+'#about"><b>ABOUT</b><small>이 공간에 대하여</small></a>'+
        '<a href="'+root+'#connect"><b>연결 설정</b><small>GitHub 토큰 · 이 기기에만 저장</small></a>'+
      '</div>'+
      '<p class="hm-foot">© '+new Date().getFullYear()+' hAmA</p>'+
    '</aside>');

  var html=document.documentElement,body=document.body;
  function $(id){return document.getElementById(id)}

  // 테마 (메인과 같은 hama-theme 공유)
  $("hmTheme").addEventListener("click",function(){
    var t=html.getAttribute("data-theme");
    if(t!=="light"&&t!=="dark")t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
    var n=t==="dark"?"light":"dark";html.setAttribute("data-theme",n);
    try{localStorage.setItem("hama-theme",n)}catch(e){}
  });

  // 햄버거 메뉴
  var drawer=$("hmDrawer"),btn=$("hmMenu");
  function menu(open){
    body.classList.toggle("hm-menu",open);btn.setAttribute("aria-expanded",String(open));drawer.setAttribute("aria-hidden",String(!open));
    if(open)$("hmClose").focus();
  }
  btn.addEventListener("click",function(){menu(true)});
  $("hmClose").addEventListener("click",function(){menu(false);btn.focus()});
  $("hmDim").addEventListener("click",function(){menu(false)});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&body.classList.contains("hm-menu"))menu(false)});

  // 연결 상태 점: 초록=연결 정상, 주황=토큰 문제, 없음=토큰 없음·확인 못 함
  function rd(k){try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return {}}}
  var s=rd("hama-gh"),t=rd("tqqq-gh-cfg"),p=rd("hama-plan-gh"),key=$("hmKey");
  var owner=s.owner||t.owner||p.owner||(/\.github\.io$/.test(location.hostname)?location.hostname.split(".")[0]:""),token=s.token||t.token||p.token||"";
  function mark(st){key.classList.toggle("ok",st==="ok");key.classList.toggle("bad",st==="bad");key.title="GitHub 연결 설정"+(st==="ok"?" · 연결됨":st==="bad"?" · 연결 안 됨":"")}
  if(owner&&token&&window.fetch)fetch("https://api.github.com/repos/"+encodeURIComponent(owner)+"/hAmA-data",{cache:"no-store",
    headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token,"X-GitHub-Api-Version":"2022-11-28"}})
    .then(function(r){if(r.ok)mark("ok");else if(r.status===401||r.status===403||r.status===404)mark("bad")}).catch(function(){});
})();
