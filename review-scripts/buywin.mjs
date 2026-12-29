import {table,TODAY,run,k} from "./topup.mjs";
for(const mode of ["paper","site"]){console.log("=== mode",mode);
table([["today",{...TODAY,mode}],["buy window 4h",{...TODAY,mode,buyH:4,giveUp:4}],["buy window 6h",{...TODAY,mode,buyH:6}],["buy window 8h",{...TODAY,mode,buyH:8}],["buy window 14h",{...TODAY,mode,buyH:14}],
 ["stall 2h",{...TODAY,mode,stall:2}],["stall 3h",{...TODAY,mode,stall:3}],["stall 4h",{...TODAY,mode,stall:4}],["stall 6h",{...TODAY,mode,stall:6}],
 ["sold out + price above bid, from 2h",{...TODAY,mode,ranH:2}],["same, from 4h",{...TODAY,mode,ranH:4}]],["b",{...TODAY,mode}]);}
const t=run({...TODAY,mode:"paper"},"B");const by={};for(const x of t){by[x.why]=by[x.why]||{n:0,p:0,f:0};by[x.why].n++;by[x.why].p+=x.pnl;by[x.why].f+=x.pred;}
console.log("B, paper mode, outcome mix:",Object.entries(by).map(([w,v])=>`${w} ${v.n} (${k(v.p)} of ${k(v.f)})`).join("; "));
