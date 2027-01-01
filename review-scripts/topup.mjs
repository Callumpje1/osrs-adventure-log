import {load,BASE,picksOf,perDay} from "./test.mjs";
import fs from "node:fs";
/* re-use walk by importing the module text (walk is not exported) */
const src=fs.readFileSync(new URL("./test.mjs",import.meta.url),"utf8");
const walkSrc=src.slice(src.indexOf("function walk("),src.indexOf("export function picksOf"));
const taxOf=(o,p)=>o.free||p<50?0:Math.min(5e6,Math.floor(p*.02)),tick=p=>Math.max(1,Math.round(p*.001));
let ws=walkSrc.replace("let b = 0, s = 0,","let lastB = -1, b = 0, s = 0,")
 .replace("if (x && first < 0) first = k;","if (x) lastB = k; if (x && first < 0) first = k;")
 .replace("if (buying && k >= P.buyH) buying = false;","if (buying && k >= P.buyH) buying = false; if (buying && P.stall && b > 0 && k - lastB >= P.stall) buying = false; if (buying && P.ranH && b > 0 && k >= P.ranH && s >= b && L && L > buy) buying = false;");
if(!ws.includes("lastB = k")||!ws.includes("P.stall"))throw new Error("inject failed");
const walk=new Function("taxOf","tick",ws+"\nreturn walk;")(taxOf,tick);
const FILLS={A:{sh:1,thr:0,eq:1},B:{sh:.25,thr:0},C:{sh:.1,thr:0},D:{sh:.1,thr:.005}};
export const D=load(new URL("./candidates.json.gz",import.meta.url).pathname);
const MOST=2e6;
/* mode: "paper" = share min(cash/free,2M), no top-up; "site" = share cash/free capped 2M, top-up unlimited when cash/free<=2M (as index.html does), capped at 2M when above;
   "cap" = top-up but never above 2M per item; "old" = no 2M at all */
export function run(rule={},fk="B",from=0,to=1e9){
  const P={...BASE,mode:"paper",...rule},F=FILLS[fk],trades=[];let open=[],cash=P.budget;
  D.rounds.forEach((R,ri)=>{if(ri<from||ri>=to)return;
    for(const p of open)if(p.t+(p.done+1)*3600<=R.t)p.x=1;open=open.filter(p=>!p.x);
    cash=P.budget-open.reduce((a,p)=>a+p.res,0);
    const free=P.n-open.length;if(free<=0||cash<1e5)return;
    const raw=cash/free,M=P.most||MOST,big=raw>M;let share=P.mode==="old"?raw:Math.min(raw,M);
    const ps=picksOf(R,P,share,free,new Set(open.map(p=>p.id)));let left=cash;
    ps.forEach(o=>{left-=o.q*o.buy;});
    if(P.mode!=="paper")ps.forEach(o=>{const lim=P.mode==="old"||(P.mode==="site"&&!big)?Infinity:Math.floor(M/o.buy)-o.q;const x=Math.min(o.cap-o.q,Math.floor(left/o.buy),lim);if(x>0){o.q+=x;left-=x*o.buy;}});
    for(const o of ps){const w=walk(o,o.q,P,F),res=o.q*o.buy;cash-=res;const p={id:o.id,n:o.n,t:R.t,ri,res,pred:o.q*o.net,o,...w};open.push(p);trades.push(p);}});
  return trades;}
export const nR=D.rounds.length,cut=Math.round(nR*2/3),dA=cut*D.step/24,dB=(nR-cut)*D.step/24;
const ask=f=>o=>{const sell=Math.round(o.sell*f),net=sell-taxOf(o,sell)-o.buy;return net>0&&net/o.buy>=.004?{...o,sell}:null;};
export const WEEK={keep:o=>o.w7<.1};
export const TODAY={...WEEK,adj:ask(.994/.997)};
export const k=x=>Math.round(x/1000)+"k";
export function table(rows,base){
  const cells=(r,seq)=>Object.keys(FILLS).map(f=>[0,1].map(p=>perDay(run({...r,seq},f,p?cut:0,p?nR:cut),p?dB:dA)));
  for(const seq of [0,1]){const b=cells(base[1],seq);console.log(seq?"-- one offer per item":"-- two offers per item");
    for(const [nm,r] of rows){const c=cells(r,seq);let w=0;const s=c.map((pp,i)=>pp.map((x,j)=>{if(i>0&&x>b[i][j])w++;return k(x)+(x>b[i][j]?"+":"");}).join(" / ")).join(" | ");console.log(nm.padEnd(34),s,"| wins",w+"/6");}}}
if(process.argv[1].endsWith("topup.mjs")){
  console.log("check vs 28 Dec notes (week rule, 2M, old ask): B 250k/232k C 114k/124k D 66k/62k; new ask B 251/270 C 127/143 D 82/79");
  table([["week+2M paper, old ask",{...WEEK,mode:"paper"}],["week+2M site, old ask",{...WEEK,mode:"site"}],["week+2M cap, old ask",{...WEEK,mode:"cap"}],["today paper",{...TODAY,mode:"paper"}],["today site",{...TODAY,mode:"site"}],["today cap",{...TODAY,mode:"cap"}],["today no limit",{...TODAY,mode:"old"}]],["b",{...TODAY,mode:"site"}]);
  /* how often and how big */
  for(const m of ["site","cap","paper"]){const t=run({...TODAY,mode:m},"B");const big=t.filter(x=>x.res>2.02e6);console.log(m,"orders",t.length,"over 2M:",big.length,"avg size of those",k(big.reduce((a,x)=>a+x.res,0)/(big.length||1)),"their pnl",k(big.reduce((a,x)=>a+x.pnl,0)),"pred",k(big.reduce((a,x)=>a+x.pred,0)),"| mean reserved per order",k(t.reduce((a,x)=>a+x.res,0)/t.length));}
}
