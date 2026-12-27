// 실행: node common/health-calc.test.js
require("./health-calc.js");
const a=require("assert"),H=globalThis.HealthCalc;
a.equal(H.weekStart("2026-12-27"),"2026-12-21");a.equal(H.weekStart("2026-12-28"),"2026-12-28");a.equal(H.weekStart("2027-01-01"),"2026-12-28");
const days=[{d:"2026-12-21",cardio:[{km:5,min:30},{km:null,min:10}],lift:[{n:"벤치",kg:60,reps:10,sets:3},{n:"벤치",kg:70,reps:5,sets:2}]},
  {d:"2026-12-27",cardio:[],lift:[{n:"풀업",kg:null,reps:8,sets:3}]},{d:"2026-12-20",cardio:[{km:3,min:20}],lift:[]}];
a.deepEqual(H.weekly(days,"2026-12-27",2),[{w:"2026-12-14",days:1,km:3,min:20,sets:0},{w:"2026-12-21",days:2,km:5,min:40,sets:8}]);
a.deepEqual(H.exStats(days)[0],{n:"벤치",days:1,sets:5,kg:70,last:"2026-12-21"});
a.deepEqual(H.exSeries(days,"벤치"),{unit:"kg",pts:[{d:"2026-12-21",v:70}]});
a.deepEqual(H.exSeries(days,"풀업"),{unit:"회",pts:[{d:"2026-12-27",v:8}]});
const log={days,body:[{d:"2026-12-20",w:76},{d:"2026-12-01",w:80}]},T="2026-12-27";
a.equal(H.goalProgress("w",{t:72,start:80},log,T).p,.5);
a.equal(H.goalProgress("w",{t:77,start:80},log,T).done,true);
a.equal(H.goalProgress("w",{t:82,start:80},log,T).p,0);
a.equal(H.goalProgress("smm",{t:35,start:null,d:T},log,T).cur,null);
a.equal(H.goalProgress("days",{t:4},log,T).p,.5);
const add={d:"2026-12-21",cardio:[{km:1,min:5}],lift:[],note:"저녁"};
a.equal(H.putDay(days,add,null).length,3);a.equal(H.putDay(days,add,null)[0].cardio.length,3);a.equal(H.putDay(days,add,null)[0].lift.length,2);
a.equal(H.putDay(days,add,"2026-12-21").find(x=>x.d==="2026-12-21").cardio.length,1);
a.equal(H.putDay(days,add,"2026-12-20").length,2);
const it={r:"a",n:"벤치",kg:60,reps:10,sets:3},on=H.checkItem(days,"2026-12-26","lift",it,true);
a.equal(on.length,4);a.ok(H.hasItem(on,"2026-12-26","a"));a.equal(H.checkItem(on,"2026-12-26","lift",it,true),on);
a.deepEqual(H.checkItem(on,"2026-12-26","lift",it,false),days);
const same=H.checkItem(days,"2026-12-21","lift",it,true);a.equal(same.length,3);a.equal(H.checkItem(same,"2026-12-21","lift",it,false).find(x=>x.d==="2026-12-21").lift.length,2);
console.log("ok");
