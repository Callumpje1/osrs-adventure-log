import {TODAY,WEEK,run,nR,cut,dA,dB,k} from "./topup.mjs";
const sum=(a,g)=>a.reduce((x,t)=>x+g(t),0);
const row=(nm,r)=>{const o=["B","C","D"].map(f=>[0,1].map(p=>{const t=run({...TODAY,mode:"site",seq:1,...r},f,p?cut:0,p?nR:cut),d=p?dB:dA,g=sum(t,x=>x.pnl);return Math.round(100*g/sum(t,x=>x.pred))+"% ("+k(g/d)+"/d)"}).join(" ")).join(" | ");console.log(nm.padEnd(28),o)};
console.log("share of full-fill, one offer per item: quarter | tenth | harsh (first last)");
for(const budget of [1e6,2e6,5e6,1e7,1.9e7,1e8]){for(let n=1;n<=8;n++)row(budget/1e6+"M n"+n,{budget,n});}
console.log("-- how the old numbers arose: no 2M limit, old ask");for(let n=1;n<=8;n++)row("10M n"+n,{...WEEK,adj:null,mode:"old",n});
console.log("-- no limit, old ask, no week rule");for(let n=1;n<=8;n++)row("10M n"+n,{keep:null,adj:null,mode:"old",n});
console.log("-- F2P today");for(const budget of [2e6,1e7])for(let n=1;n<=3;n++)row(budget/1e6+"M f2p n"+n,{budget,n,f2p:1});
/* per order full-fill figure for n=2 on 10M */
for(const n of [2,8]){const t=run({...TODAY,mode:"site",seq:1,n},"B");console.log("n",n,"orders",t.length,"avg forecast",k(sum(t,x=>x.pred)/t.length),"avg earned",k(sum(t,x=>x.pnl)/t.length),"avg coins",k(sum(t,x=>x.res)/t.length))}
