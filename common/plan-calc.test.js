// 오늘 기록 판정 점검: node common/plan-calc.test.js
const assert=require("assert");global.window={};require("./plan-calc.js");
const Y=new Date().getFullYear(),mk=(year,day,days,ED)=>{const g={a:"가",n:"목표",k:"chk",p:"M",day,days};return [window.PlanCalc({META:{year},NOW:1,AREAS:["가"],GOALS:[g],SUM:{},BUD:{},ED:ED||{},CHECKED:{}}),g]};
const s=(...a)=>{const [C,g]=mk(...a);return C.rec(g,1).s};
const ge={t:"n",dir:">=",goal:5},le={t:"n",dir:"<=",goal:3},b={t:"b",dir:">=",goal:2};
assert.equal(s(Y-1,ge,{"01-03":3,"01-09":2}),"o");
assert.equal(s(Y-1,ge,{"01-03":3,"02-09":2}),"x");               // 다른 달은 세지 않고, 지난달 모자람은 미달성
assert.equal(s(Y+1,ge,{"01-03":3}),undefined);                   // 아직 안 끝난 달은 판정 보류
assert.equal(s(Y-1,le,{"01-03":2}),undefined);                   // '이하'는 확인해야 달성
assert.equal(s(Y-1,le,{"01-03":2},{"0:1":{s:"o"}}),"o");
assert.equal(s(Y+1,le,{"01-03":4},{"0:1":{s:"o"}}),"x");         // 확인한 뒤 넘겨도 미달성
assert.equal(s(Y-1,b,{"01-01":1,"01-02":0,"01-03":1}),"o");
assert.equal(s(Y-1,b,{"01-01":0}),"x");
assert.equal(s(Y-1,ge,{},{"0:1":{s:"o"}}),"o");                  // 기록이 없는 달은 직접 고른 값
assert.equal(s(Y-1,ge,undefined),undefined);
assert.equal(s(Y-1,b,{}),"x");                                   // 달성·미달은 안 누르고 지나간 날이 미달
assert.equal(s(Y-1,{...b,from:"02-01"},{}),undefined);           // 켜기 전 달은 판정하지 않음
assert.equal(s(Y+1,b,{}),undefined);
{const [C,g]=mk(Y,b,{}),t=new Date();assert.equal(C.dayVal(g,t.getMonth()+1,t.getDate()),undefined)} // 오늘은 아직 미달이 아님
// 목표값이 없는 숫자 목표는 판정하지 않고, 연 저축(누적)은 가계부 순수지를 더한다
const bud=n=>({tx:[["+","급여",n,""]],fx:[]}),num={a:"가",n:"체지방률",k:"num",p:"M",dir:"<="},sv={a:"가",n:"저축",k:"sum",p:"Y",goal:1000,auto:"net"};
const C=window.PlanCalc({META:{year:Y-1,saveGoal:300},NOW:12,AREAS:["가"],GOALS:[num,sv],SUM:{},BUD:{1:bud(200),2:bud(300)},ED:{"0:1":{v:20}},CHECKED:{}});
assert.equal(C.rate(num),null);assert.equal(C.rate(sv),.5);assert.equal(C.summary().savOk,1);
// 인바디 연결: 그 달의 마지막 측정값, 그 항목을 안 잰 기록과 다른 해는 건너뜀
const fat={a:"가",n:"체지방률",k:"num",p:"M",dir:"<=",goal:18,auto:"pbf"};
const B=window.PlanCalc({META:{year:Y-1},NOW:12,AREAS:["가"],GOALS:[fat],SUM:{},BUD:{},ED:{"0:2":{v:21}},CHECKED:{}},{body:[{d:(Y-1)+"-01-20",pbf:17.5},{d:(Y-1)+"-01-03",pbf:19},{d:(Y-1)+"-01-25",w:66,pbf:null},{d:Y+"-03-01",pbf:10}]});
assert.equal(B.rec(fat,1).v,17.5);assert.equal(B.met(fat,B.rec(fat,1)),true);assert.equal(B.rec(fat,2).v,21);assert.equal(B.rec(fat,3).v,undefined);
console.log("ok");
