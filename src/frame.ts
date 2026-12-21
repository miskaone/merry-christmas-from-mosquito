import {createCanvas,K,F,W,H,T,g,beat,lines,clamp,lerp,back,pr,eo,hash,glow,data,type C} from "./kit";import {SHOTS} from "./scenes";
export const DUR=data.dur as number;const cv=createCanvas(W,H),c=cv.getContext("2d");
const tile=(()=>{const n=createCanvas(512,512),q=n.getContext("2d"),d=q.createImageData(512,512);let s=7;for(let i=0;i<d.data.length;i+=4){s=(s*1103515245+12345)&0x7fffffff;const v=(s>>16)&255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=11}q.putImageData(d,0,0);return n})();
const vig=(()=>{const n=createCanvas(W,H),q=n.getContext("2d"),r=q.createRadialGradient(960,500,560,960,540,1180);r.addColorStop(0,"#05030c00");r.addColorStop(1,"#05030caa");q.fillStyle=r;q.fillRect(0,0,W,H);return n})();
const TITLE=new Set(["slam","credits","finalCard"]);
function caption(t:number,shot:string){if(TITLE.has(shot))return;let li=-1;for(let i=0;i<lines.length;i++){const l=lines[i],n=lines[i+1];if(t>=l.s-.12&&t<Math.min(l.e+.35,n?n.s-.12:1e9))li=i}if(li<0)return;const l=lines[li];if(l.style=="big")return;
 const br=l.style=="br",ch=l.style=="ch";let z=br?120:ch?96:84;const fam=br?F.script:F.ui,wt=br?"700":"900";c.save();const cas=(w:string)=>br?w:w.toUpperCase();
 c.font=`${wt} ${z}px "${fam}"`;const sp=z*.36;let ws=l.words.map(w=>c.measureText(cas(w.w)).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(ws.length-1);if(tot>1740){const k=1740/tot;z*=k;ws=ws.map(w=>w*k);tot=1740}
 const sp2=z*.36;let x=960-(ws.reduce((a,b)=>a+b,0)+sp2*(ws.length-1))/2;const y=1000,b=beat(t);
 const gr=c.createLinearGradient(0,860,0,1080);gr.addColorStop(0,"#05030c00");gr.addColorStop(1,"#05030ccc");c.fillStyle=gr;c.fillRect(0,860,W,220);
 l.words.forEach((w,i)=>{const nx=l.words[i+1]?.t??l.e,on=t>=w.t-.03,cur=on&&t<nx-.03;const u=back(pr(t,w.t-.05,.16));const col=br?(on?"#ffe6a8":"#ffe6a855"):cur?(ch?K.gold:K.hot):on?K.cream:"#b9aecb";g(c,()=>{T(c,cas(w.w),0,0,z,col,{f:fam,w:wt,st:K.ink,lw:z*(br?.12:.24)})},x+ws[i]/2,y-(cur&&!br?10*u+4*b.kick:0),br?1:cur?lerp(1,1.05,clamp(u)):1);x+=ws[i]+sp2});c.restore()}
export function frame(t:number){let i=0;while(i+1<SHOTS.length&&SHOTS[i+1][0]<=t+1e-6)i++;const [s0,name,fn]=SHOTS[i],e=SHOTS[i+1]?.[0]??DUR,lt=t-s0,d=e-s0,b=beat(t);
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation="source-over";c.fillStyle="#000";c.fillRect(0,0,W,H);
 const calm=t<18.7||(t>170.65&&t<184.1)||(t>247&&t<284)||t>293;const z=1.012+(calm?0:.014*b.kick)+.07*(1-eo(pr(lt,0,.2)))*(calm?.3:1);
 c.save();c.translate(960,500);c.scale(z,z);c.rotate(Math.sin(t*.9)*.0025);c.translate(-960,-500);fn(c,t,{lt,d,u:clamp(lt/d)});c.restore();
 if(lt<.1&&!calm){c.fillStyle=`rgba(255,240,212,${.35*(1-lt/.1)})`;c.fillRect(0,0,W,H)}
 c.drawImage(vig,0,0);caption(t,name);const f=Math.round(t*30);const ox=-Math.floor(hash(f)*512),oy=-Math.floor(hash(f+9)*512);for(let y=oy;y<H;y+=512)for(let x=ox;x<W;x+=512)c.drawImage(tile,x,y);
 return cv}
