# hAmA-pp.github.io

| 경로 | 내용 |
|---|---|
| `/` | 메인 대시보드 (오늘 날짜·미국 장 시간, TQQQ·연간 계획·일정 요약) |
| `/tqqq/` | TQQQ 무한매수 주문 계산기 · 토스 자동 주문 |
| `/plan/` | 연간 계획: 연도별 목표·월간점검·가계부·가계부 흐름, 목표 편집, 새 연도 만들기 · 데이터는 hAmA-data의 plan/YYYY.json |
| `/calendar/` | 일정: 구글 캘린더 내보내기(zip·ics)를 올려 약속 종류별 월별·연간 집계, 바쁜 정도 · 데이터는 hAmA-data의 calendar/ |
| `/tennis/` | 테니스 일지: 대회별 경기 기록(예선·본선 라운드, 최종 결과)·코멘트·분석, 서브 연습, 테니스 일정(일정 데이터 재사용) · 데이터는 hAmA-data의 tennis/log.json |
| `/health/` | 헬스: 하루 운동 기록(유산소·무산소, 내 운동 종목, 루틴 체크), 인바디, 목표, 그래프 대시보드 · 데이터는 hAmA-data의 health/log.json |
| `common/` | 공용 스타일(base.css: 색·글꼴 토큰, colors.css: 고를 수 있는 화면 색), 상단 메뉴(nav.css, nav.js), 계산 모듈(tqqq-calc.js, plan-calc.js, cal-calc.js, tennis-calc.js, health-calc.js: 각 페이지와 메인 대시보드가 같이 씀) |
| `icon/` | 사이트 아이콘 (favicon.svg, favicon-32·192.png, apple-touch-icon 180px, icon-512·icon-maskable-512.png) |
| `manifest.webmanifest` | 홈 화면 추가(앱 설치)용. 바로가기: TQQQ 오늘 주문, 연간 계획 |

이 저장소는 공개 저장소이므로 화면 코드만 둡니다. 이력·계획·가계부 데이터는 비공개 저장소 `hAmA-data`에 저장합니다.
