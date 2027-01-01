import {TODAY,run,nR,cut,dA,dB,k} from "./topup.mjs";
const sum=(a,g)=>a.reduce((x,t)=>x+g(t),0);
const go=(nm,r)=>{for(const seq of [0,1]){const o=["A","B","C","D"].map(f=>[0,1].map(p=>{const t=run({...TODAY,mode:"site",...r,seq},f,p?cut:0,p?nR:cut),d=p?dB:dA,g=sum(t,x=>x.pnl);
 return k(g/d)+" "+Math.round(100*g/sum(t,x=>x.pred))+"% "+k(g/t.length)+"/o lost"+Math.round(100*t.filter(x=>x.pnl<0).length/t.length)+"%"}).join(" ; "));console.log(nm.padEnd(18),seq?"1off":"2off",o.join(" | "))}};
console.log("gp/day, share of full-fill forecast, per order, lost; first;last | A B C D");
for(const n of [1,2,3,4,5,6,7,8])go("n"+n+" 10M cap2M",{n});
for(const most of [3e6,5e6,1e7])for(const n of [1,2,3,4])go("n"+n+" 10M cap"+most/1e6+"M",{n,most});
for(const n of [2,8])go("n"+n+" 20M cap2M",{n,budget:2e7});
