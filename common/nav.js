// 공용 상단 메뉴: <body> 맨 앞에서 <script src="(../)common/nav.js"></script>로 불러온다. 메인 포함 모든 페이지.
// ☰ · 로고 · hAmA / 현재 페이지 … 연결 설정(메인 #connect) · 테마를 그리고 동작을 붙인다. 페이지 이동은 ☰ 서랍 메뉴로.
(function(){
  var me=document.currentScript,root=new URL("../",me.src).href,path=location.pathname;
  var cur=/\/tqqq\//.test(path)?"tqqq":/\/plan\//.test(path)?"plan":/\/calendar\//.test(path)?"calendar":/\/tennis\//.test(path)?"tennis":/\/health\//.test(path)?"health":/\/autotrade\//.test(path)?"autotrade":"";
  function don(k){return cur===k?' class="on" aria-current="page"':''}
  var svgMenu='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
  var svgX='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var svgKey='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4"/><path d="M10.4 12.6 20 3M16.5 6.5l3 3M14 9l2.5 2.5"/></svg>';
  var svgMoon='<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var svgSun='<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var svgPal='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-.9 2-1.9 0-1.3-1-1.6-1-2.7 0-.9.7-1.4 1.6-1.4H17a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><path d="M7.5 12h.01M9.5 7.8h.01M14.5 7.8h.01" stroke-width="2.4"/></svg>';
  var NAME={tqqq:"TQQQ 무한매수",plan:"연간 계획",calendar:"일정",tennis:"테니스 일지",health:"헬스",autotrade:"자동매매"};
  // 서랍 메뉴 아이콘 (16px 선 아이콘)
  function ic(p){return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
  var IC={home:ic('<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>'),
    tqqq:ic('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
    plan:ic('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/>'),
    calendar:ic('<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/>'),
    tennis:ic('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8"/>'),
    health:ic('<path d="M8.5 12h7"/><rect x="5" y="6" width="3.5" height="12" rx="1"/><rect x="15.5" y="6" width="3.5" height="12" rx="1"/><path d="M2.5 9.5v5M21.5 9.5v5"/>'),
    autotrade:ic('<path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3"/><path d="M5 3v5h5M19 21v-5h-5"/>'),
    key:ic('<circle cx="7.5" cy="15.5" r="4"/><path d="M10.4 12.6 20 3M16.5 6.5l3 3M14 9l2.5 2.5"/>')};
  // 서랍 메뉴 페이지 목록: [키, 이름, 설명]. 순서는 이 기기에 저장(hama-menu-order)
  var PAGES=[["home","대시보드","TQQQ·연간 계획·일정 요약"],["tqqq","TQQQ 무한매수","오늘 주문, 토스 자동 주문, 체결 이력"],["plan","연간 계획","목표, 월간점검, 가계부, 가계부 흐름"],
    ["calendar","일정","약속 종류별 집계, 바쁜 정도"],["tennis","테니스 일지","경기 기록, 서브 연습, 테니스 일정"],["health","헬스","운동 기록, 인바디, 목표"],["autotrade","자동매매","전략 규칙, 자동 주문, 실행 기록"]];
  try{var ord=JSON.parse(localStorage.getItem("hama-menu-order")||"[]");PAGES.sort(function(x,y){var i=ord.indexOf(x[0]),j=ord.indexOf(y[0]);return (i<0?99:i)-(j<0?99:j)})}catch(e){}
  var svgUp='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',svgDn='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  var logo='<img class="hm-mark" src="'+root+'icon/favicon.svg?v=4" alt="" width="32" height="32">';
  me.insertAdjacentHTML("beforebegin",
    '<header class="hm-top" id="top">'+
      '<div class="hm-l">'+
        '<button class="hm-icon" id="hmMenu" type="button" aria-label="메뉴 열기" aria-controls="hmDrawer" aria-expanded="false">'+svgMenu+'</button>'+
        '<a class="hm-home" href="'+root+'" aria-label="hAmA 대시보드">'+logo+'</a>'+
        '<nav class="hm-crumb" aria-label="현재 위치"><a href="'+root+'">hAmA</a>'+(cur?'<span class="sep">/</span><a href="'+root+cur+'/" aria-current="page"><b>'+NAME[cur]+'</b></a>':'<span class="sep">/</span><b>대시보드</b>')+'</nav>'+
      '</div>'+
      '<div class="hm-r">'+
        '<a class="hm-icon" id="hmKey" href="'+root+'#connect" aria-label="GitHub 연결 설정" title="GitHub 연결 설정">'+svgKey+'<span class="hm-dot"></span></a>'+
        '<button class="hm-icon" id="hmColor" type="button" popovertarget="hmColors" aria-label="화면 색 고르기" title="화면 색 고르기">'+svgPal+'</button>'+
        '<button class="hm-icon hm-theme" id="hmTheme" type="button" aria-label="다크/라이트 모드 전환" title="다크/라이트 모드 전환">'+svgMoon+svgSun+'</button>'+
      '</div>'+
    '</header>'+
    '<div class="hm-colors" id="hmColors" popover role="dialog" aria-label="화면 색 고르기"></div>'+
    '<div class="hm-dim" id="hmDim"></div>'+
    '<aside class="hm-drawer" id="hmDrawer" aria-label="메뉴" aria-hidden="true">'+
      '<div class="hm-head"><a class="hm-home" href="'+root+'">'+logo+'</a>'+
        '<button class="hm-icon" id="hmClose" type="button" aria-label="메뉴 닫기">'+svgX+'</button></div>'+
      '<div class="hm-list">'+
        PAGES.map(function(p){var on=cur===p[0]||(!cur&&p[0]==="home");
          return '<div class="hm-it" data-k="'+p[0]+'"><a'+(on?' class="on" aria-current="page"':'')+' href="'+root+(p[0]==="home"?"":p[0]+"/")+'">'+IC[p[0]]+'<b>'+p[1]+'</b><small>'+p[2]+'</small></a>'+
            '<span class="hm-mv"><button type="button" data-mv="-1" aria-label="'+p[1]+' 위로">'+svgUp+'</button><button type="button" data-mv="1" aria-label="'+p[1]+' 아래로">'+svgDn+'</button></span></div>'}).join("")+
        '<hr>'+
        '<a href="'+root+'#connect">'+IC.key+'<b>연결 설정</b><small>GitHub 토큰, 이 기기에만 저장</small></a>'+
      '</div>'+
      '<p class="hm-foot"><span>© '+new Date().getFullYear()+' hAmA</span><button type="button" id="hmEdit" aria-pressed="false">메뉴 순서 바꾸기</button></p>'+
    '</aside>');

  var html=document.documentElement,body=document.body;
  function $(id){return document.getElementById(id)}

  // 테마 (메인과 같은 hama-theme 공유). 직접 고른 테마는 홈 화면 앱 상단 막대 색(theme-color)에도 반영
  function barColor(t){if(t==="light"||t==="dark")document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=getComputedStyle($("top")).backgroundColor})}
  barColor(html.getAttribute("data-theme"));
  $("hmTheme").addEventListener("click",function(){
    var t=html.getAttribute("data-theme");
    if(t!=="light"&&t!=="dark")t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
    var n=t==="dark"?"light":"dark";html.setAttribute("data-theme",n);barColor(n);
    try{localStorage.setItem("hama-theme",n)}catch(e){}
  });

  // 화면 색: 다크용(hama-cd)과 라이트용(hama-cl)을 따로 기억해서 해·달 버튼이 고른 두 색을 오간다. 색 값은 colors.css
  (function(){
    var box=$("hmColors"),L={dark:[["","기본"],["slate","슬레이트"],["sage","세이지"],["graph","그라파이트"],["navy","네이비"],["purple","퍼플"],["forest","포레스트"],["wine","와인"],["ocean","오션"],["choco","초콜릿"]],light:[["","기본"],["mist","안개"],["two","투톤"],["cobalt","코발트"],["tomato","토마토"],["emerald","에메랄드"],["violet","바이올렛"],["lemon","레몬"],["pink","핑크"]]};
    function at(m){return m==="dark"?"cd":"cl"}
    function mode(){var t=html.getAttribute("data-theme");return t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"}
    box.innerHTML=["dark","light"].map(function(m){return '<h3 id="hmc-'+m+'">'+(m==="dark"?"다크":"라이트")+'</h3><div class="sws" role="group" aria-labelledby="hmc-'+m+'">'+
      L[m].map(function(c){return '<button type="button" data-m="'+m+'" data-c="'+c[0]+'"><i '+(c[0]?'data-theme="'+m+'" data-'+at(m)+'="'+c[0]+'"':'style="--a:'+(m==="dark"?"#0d1117;--b:#4493f8":"#fff;--b:#1f883d")+'"')+'></i>'+c[1]+'</button>'}).join("")+'</div>'}).join("")+
      '<p>모든 페이지에 적용되고 이 기기에 저장돼요.</p>';
    function paint(){var m=mode();box.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.m===m&&b.dataset.c===(html.getAttribute("data-"+at(m))||"")))})}
    box.addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;var m=b.dataset.m,k=at(m);
      html.setAttribute("data-"+k,b.dataset.c);html.setAttribute("data-theme",m);barColor(m);
      try{localStorage.setItem("hama-"+k,b.dataset.c);localStorage.setItem("hama-theme",m)}catch(x){}
    });
    new MutationObserver(paint).observe(html,{attributes:true,attributeFilter:["data-theme","data-cd","data-cl"]});paint();
  })();

  // 햄버거 메뉴
  var drawer=$("hmDrawer"),btn=$("hmMenu");
  // 메뉴 항목 순서 번호(--i): nav.css가 이걸로 차례로 나타나는 지연 시간을 계산
  function idx(){[].forEach.call(drawer.querySelectorAll(".hm-list>*"),function(e,i){e.style.setProperty("--i",i)})}
  idx();
  // 메뉴 순서 바꾸기: 편집 중에는 항목 옆 ↑↓ 버튼으로 옮기고, 링크 이동은 막음
  var edit=$("hmEdit");
  edit.addEventListener("click",function(){var on=!drawer.classList.contains("hm-editing");drawer.classList.toggle("hm-editing",on);edit.setAttribute("aria-pressed",String(on));edit.textContent=on?"완료":"메뉴 순서 바꾸기"});
  drawer.addEventListener("click",function(e){
    var mv=e.target.closest("[data-mv]");
    if(!mv){if(drawer.classList.contains("hm-editing")&&e.target.closest(".hm-it a"))e.preventDefault();return}
    var it=mv.closest(".hm-it"),to=mv.dataset.mv<0?it.previousElementSibling:it.nextElementSibling;
    if(!to||!to.classList.contains("hm-it"))return;
    it.parentNode.insertBefore(it,mv.dataset.mv<0?to:to.nextSibling);mv.focus();idx();
    try{localStorage.setItem("hama-menu-order",JSON.stringify([].map.call(drawer.querySelectorAll(".hm-it"),function(x){return x.dataset.k})))}catch(x){}
  });
  function menu(open){
    if(!open&&drawer.classList.contains("hm-editing"))edit.click();
    body.classList.toggle("hm-menu",open);btn.setAttribute("aria-expanded",String(open));drawer.setAttribute("aria-hidden",String(!open));
    if(open)$("hmClose").focus();
  }
  btn.addEventListener("click",function(){menu(true)});
  $("hmClose").addEventListener("click",function(){menu(false);btn.focus()});
  $("hmDim").addEventListener("click",function(){menu(false)});
  drawer.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){if(!drawer.classList.contains("hm-editing"))menu(false)})}); // 같은 페이지 안 링크(#about 등)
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

// 탭 밑줄: [role=tablist]마다 밑줄 하나(.tab-ink)를 두고, 선택이 바뀌면 그 탭 위치·폭으로 미끄러져 이동.
// 위치와 폭은 transform(translateX·scaleX)으로만 바꾼다. 페이지 코드의 aria-selected 변경을 지켜보기만 함.
(function(){
  function setup(list){
    if(list.__ink)return;
    var ink=document.createElement("span");ink.className="tab-ink";ink.setAttribute("aria-hidden","true");
    list.appendChild(ink);list.classList.add("has-ink");list.__ink=ink;
    function place(anim){
      var t=list.querySelector('[role="tab"][aria-selected="true"]');
      if(!t||!t.offsetWidth){ink.style.opacity="0";return}
      if(!anim)ink.classList.add("no-anim");
      ink.style.opacity="1";
      ink.style.transform="translateX("+t.offsetLeft+"px) scaleX("+(t.offsetWidth/100)+")";
      if(!anim){void ink.offsetWidth;ink.classList.remove("no-anim")}
    }
    place(false);
    new MutationObserver(function(){place(true)}).observe(list,{subtree:true,attributes:true,attributeFilter:["aria-selected"]});
    window.addEventListener("resize",function(){place(false)});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){place(false)});
  }
  function init(){document.querySelectorAll('[role="tablist"]').forEach(setup)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

// 막대 차트 효과(.cfx): 마우스(휴대폰은 손가락)를 올린 달의 막대·배경·값·월 표시에 .hot을 붙이고, 툴팁을 따라 움직임.
// 차트 쪽은 [data-i]가 붙은 요소(달 칸 .band, 막대 .bar, 값 .val, 월 .mlab)와 .tip만 그리면 된다.
(function(){
  var last=null;
  function clear(c){
    c.classList.remove("hovering");c.removeAttribute("data-hot");
    c.querySelectorAll(".hot").forEach(function(x){x.classList.remove("hot")});
    var t=c.querySelector(".tip");if(t)t.classList.remove("on");
  }
  function move(e){
    var c=e.target.closest?e.target.closest(".cfx"):null;
    if(last&&last!==c){clear(last);last=null}
    if(!c)return;last=c;
    var b=e.target.closest("[data-i]");
    if(!b||!c.contains(b)){clear(c);return}
    var i=b.getAttribute("data-i");
    if(c.getAttribute("data-hot")!==i){
      c.querySelectorAll(".hot").forEach(function(x){x.classList.remove("hot")});
      c.querySelectorAll('[data-i="'+i+'"]').forEach(function(x){x.classList.add("hot")});
      c.setAttribute("data-hot",i);
    }
    c.classList.add("hovering");
    var t=c.querySelector(".tip"),tip=b.getAttribute("data-tip")||(c.querySelector('.band[data-i="'+i+'"]')||{getAttribute:function(){return ""}}).getAttribute("data-tip");
    if(t&&tip){
      var r=c.getBoundingClientRect(),x=Math.max(48,Math.min(r.width-48,e.clientX-r.left));
      t.textContent=tip;t.style.left=x+"px";t.style.top=(e.clientY-r.top-12)+"px";t.classList.add("on");
    }
  }
  document.addEventListener("pointermove",move,{passive:true});
  document.addEventListener("pointerdown",move,{passive:true});
  document.addEventListener("pointerleave",function(){if(last){clear(last);last=null}});
})();
