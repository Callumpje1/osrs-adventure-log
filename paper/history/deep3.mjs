import {load,run,perDay,boot} from "./test.mjs";
const D=load("paper/history/data/candidates.json.gz"),nR=D.rounds.length,cut=205,dA=cut*7/24,dB=(nR-cut)*7/24,k=x=>(x/1000).toFixed(0)+"k";
const base={};const row=(nm,r,b=base)=>{const c=["A","B","C","D"].map(f=>{const x=[run(D,r,f,0,cut),run(D,r,f,cut)],y=[run(D,b,f,0,cut),run(D,b,f,cut)];return k(perDay(x[0],dA))+(perDay(x[0],dA)>perDay(y[0],dA)?"+":"")+"/"+k(perDay(x[1],dB))+(perDay(x[1],dB)>perDay(y[1],dB)?"+":"")+" ("+Math.round(100*boot(x.flat(),y.flat(),nR))+"%)";});console.log(nm.padEnd(34),c.join(" | "));};
const n=x=>Math.round(x).toLocaleString("en-GB"),W={keep:o=>o.d7<.1};
for(const b of [1e7,1.5e7,2e7,2.5e7,5e7,1e8]){console.log("== budget",n(b));for(const c of [1.25e6,1.5e6,2e6,2.5e6,3e6,4e6,99e6]){if(c*8<b*.12)continue;const r={...W,budget:b,...(c<9e7?{maxShare:c/b}:{})};
 console.log("  max per item",n(c),["A","B","C","D"].map(f=>{const t=run(D,r,f);return k(perDay(t.filter(x=>x.ri<cut),dA))+"/"+k(perDay(t.filter(x=>x.ri>=cut),dB));}).join(" | "));}}
console.log("forecast share, one offer, rule, 10M: first/last part");for(let m=1;m<=8;m++)console.log(m,["A","B","C"].map(f=>[0,1].map(p=>{const t=run(D,{...W,seq:1,n:m},f,p?cut:0,p?nR:cut);return (100*t.reduce((a,x)=>a+x.pnl,0)/t.reduce((a,x)=>a+x.pred,0)).toFixed(0);}).join("/")).join(" | "));
console.log("forecast share, two offers, 8:",["A","B","C"].map(f=>[0,1].map(p=>{const t=run(D,W,f,p?cut:0,p?nR:cut);return (100*t.reduce((a,x)=>a+x.pnl,0)/t.reduce((a,x)=>a+x.pred,0)).toFixed(0);}).join("/")).join(" | "));
console.log("avg reserved and picks per start");{const t=run(D,W,"B");console.log(t.length/nR, n(t.reduce((a,x)=>a+x.res,0)/t.length), "avg per filled trade B",n(t.filter(x=>x.b).reduce((a,x)=>a+x.pnl,0)/t.filter(x=>x.b).length));}
// overlap check: this week's paper trades that the rule would have skipped: use nearest start
import fs from "node:fs";const S=JSON.parse(fs.readFileSync(process.argv[2]));let hit=0,sk=[];for(const t of S.history){const T=Date.parse(t.placed.replace("Z",":00Z"))/1e3;const R=D.rounds.map(r=>[Math.abs(r.t-T),r]).sort((a,b)=>a[0]-b[0])[0];if(R[0]>4*3600)continue;const o=R[1].c.find(o=>o.id===t.id);if(!o)continue;hit++;if(o.d7>=.1)sk.push([t.n,t.placed,o.d7,t.pnl,t.predicted]);}
console.log("paper trades matched",hit,"skipped by rule",sk.length,JSON.stringify(sk));
