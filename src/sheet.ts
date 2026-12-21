import {createCanvas} from "@napi-rs/canvas";import {writeFileSync} from "fs";import {frame,DUR} from "./frame";import {SHOTS} from "./scenes";
const seen=new Set<string>(),ts:[number,string][]=[];const a=Bun.argv[2];
if(a&&a!="all")a.split(",").forEach(x=>ts.push([+x,x]));else SHOTS.forEach(([s,n],i)=>{const e=SHOTS[i+1]?.[0]??DUR;if(a!="all"&&seen.has(n))return;seen.add(n);const d=e-s;ts.push([s+d*(d>2.2?.4:.55),n]);if(d>2.2)ts.push([s+d*.88,n+"'"])});
const CW=+(Bun.argv[3]??3),w=Math.floor(1920/CW),h=Math.round(w*9/16),per=CW*Math.floor(1300/h);let p=0;const t0=performance.now();
for(let o=0;o<ts.length;o+=per){const q=ts.slice(o,o+per),cv=createCanvas(1920,Math.ceil(q.length/CW)*h),c=cv.getContext("2d");q.forEach(([t,n],i)=>{const f=frame(t);const x=i%CW*w,y=Math.floor(i/CW)*h;c.drawImage(f,x,y,w,h);c.fillStyle="#000a";c.fillRect(x,y,190,24);c.fillStyle="#fff";c.font="18px Menlo";c.fillText(`${t.toFixed(1)} ${n}`,x+4,y+18)});writeFileSync(`sheet${p++}.png`,cv.toBuffer("image/png"))}
console.log(ts.length,"frames",((performance.now()-t0)/ts.length).toFixed(0),"ms each",p,"sheets");
