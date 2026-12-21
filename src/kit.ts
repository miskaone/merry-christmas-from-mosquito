import { createCanvas, GlobalFonts, type SKRSContext2D } from "@napi-rs/canvas";
import data from "./data.json";
export type C = SKRSContext2D;
export const W = 1920, H = 1080, FPS = 30;
export const K = { ink:"#0c0916", night:"#14112e", indigo:"#2a2460", plum:"#5a1f4f", red:"#e3242f", dred:"#9c1526", hot:"#ff5a3c", amber:"#ffb42e", gold:"#ffc93c", cream:"#fff0d4", green:"#1f8a5b", dgreen:"#0f5138", ice:"#a9e4ff", teal:"#5cc4b0", dteal:"#2f8278", wood:"#7a4326", dwood:"#4c2718", purple:"#6d5bd0", grey:"#8b8fae" };
export const F = { cap:"Futura Condensed ExtraBold", big:"Phosphate Solid", ui:"Avenir Next Condensed", mono:"Menlo", script:"Snell Roundhand" };
const has=(n:string)=>GlobalFonts.families.some((f:any)=>f.family===n);
export const fontList=()=>GlobalFonts.families.map((f:any)=>f.family);
F.cap = has("Futura") ? "Futura" : "Impact"; F.big = has("Phosphate") ? "Phosphate" : "Impact";
export const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a:number,b:number,u:number)=>a+(b-a)*u;
export const pr=(t:number,a:number,d:number)=>clamp((t-a)/d);
export const eo=(u:number)=>1-(1-u)**3;
export const eio=(u:number)=>u<.5?4*u*u*u:1-((-2*u+2)**3)/2;
export const back=(u:number)=>{const c=1.9;return u<=0?0:u>=1?1:1+(c+1)*(u-1)**3+c*(u-1)**2};
export const pop=(t:number,a:number,d=.28)=>back(pr(t,a,d));
export const hash=(n:number)=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const sin=Math.sin, cos=Math.cos, PI=Math.PI, TAU=PI*2;
const beats=data.beats as number[], lo=data.lo as number[], mid=data.mid as number[];
export function beat(t:number){let a=0,b=beats.length-1;while(a<b){const m=(a+b+1)>>1;beats[m]<=t?a=m:b=m-1}const s=beats[a]??0,e=beats[a+1]??s+.4265;const ph=clamp((t-s)/(e-s));return{n:a,ph,kick:Math.exp(-ph*4),nod:.5+.5*cos(ph*TAU),sway:sin((a+ph)*PI/2)}}
const at=(v:number[],t:number)=>v[Math.max(0,Math.min(v.length-1,Math.round(t*FPS)))]??0;
export const bass=(t:number)=>at(lo,t); export const vox=(t:number)=>at(mid,t);
export const lines=data.lines as {s:number,e:number,style:string,words:{w:string,t:number}[]}[];
export const singing=(t:number)=>lines.some(l=>t>=l.s-.03&&t<l.e+.05);
export const mouth=(t:number)=>singing(t)?clamp(.15+vox(t)*.9*(.55+.45*sin(t*31))):0;

export function g(c:C,fn:()=>void,x=0,y=0,s=1,r=0,sy=s){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||sy!==1)c.scale(s,sy);fn();c.restore()}
export function P(c:C,fn:()=>void,fill?:any,lw=7,stroke:any=K.ink){c.beginPath();fn();if(fill){c.fillStyle=fill;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=stroke;c.lineJoin="round";c.lineCap="round";c.stroke()}}
export const R=(c:C,x:number,y:number,w:number,h:number,r:number,fill?:any,lw=7,st:any=K.ink)=>P(c,()=>c.roundRect(x,y,Math.max(0,w),Math.max(0,h),r),fill,lw,st);
export const O=(c:C,x:number,y:number,rx:number,ry=rx,fill?:any,lw=7,rot=0,st:any=K.ink)=>P(c,()=>c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,TAU),fill,lw,st);
export const poly=(c:C,p:number[],fill?:any,lw=7,st:any=K.ink)=>P(c,()=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()},fill,lw,st);
export const line=(c:C,p:number[],col:any,lw:number)=>P(c,()=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])},undefined,lw,col);
export function glow(c:C,x:number,y:number,r:number,col:string,a=1){if(a<=0||r<=0)return;const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col+"00");c.save();c.globalCompositeOperation="lighter";c.globalAlpha=clamp(a);c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
export function lg(c:C,y0:number,y1:number,...s:string[]){const q=c.createLinearGradient(0,y0,0,y1);s.forEach((k,i)=>q.addColorStop(i/(s.length-1),k));return q}
export type TO={f?:string,w?:string,al?:"left"|"center"|"right",st?:string|null,lw?:number,rot?:number,a?:number,max?:number};
export function T(c:C,s:string,x:number,y:number,sz:number,fill:any=K.cream,o:TO={}){c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.globalAlpha*=o.a??1;let z=sz;c.font=`${o.w??"800"} ${z}px "${o.f??F.ui}"`;if(o.max){const m=c.measureText(s).width;if(m>o.max){z=sz*o.max/m;c.font=`${o.w??"800"} ${z}px "${o.f??F.ui}"`}}c.textAlign=o.al??"center";c.textBaseline="middle";if(o.st){c.strokeStyle=o.st;c.lineWidth=o.lw??z*.2;c.lineJoin="round";c.strokeText(s,0,0)}c.fillStyle=fill;c.fillText(s,0,0);c.restore()}
export function limb(c:C,x0:number,y0:number,x1:number,y1:number,L:number,bend:number,w:number,col:string,ow=7){let dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1;const h=Math.sqrt(Math.max(0,L*L-(d/2)**2))*bend;const ex=(x0+x1)/2-dy/d*h,ey=(y0+y1)/2+dx/d*h;const p=()=>{c.moveTo(x0,y0);c.quadraticCurveTo(lerp((x0+x1)/2,ex,1.5),lerp((y0+y1)/2,ey,1.5),x1,y1)};P(c,p,undefined,w+ow*2);P(c,p,undefined,w,col)}

export type MO={x:number,y:number,s?:number,t:number,m?:number,hl?:number[],hr?:number[],shades?:boolean,flip?:boolean,lean?:number,hoodie?:string,dk?:string,hat?:"santa"|"none"|"halo"|"cowboy"|"bow",hood?:boolean,chain?:boolean,look?:[number,number],lid?:number,legs?:boolean,skin?:string,robe?:boolean,cape?:boolean,dance?:number,ang?:number,sit?:boolean,holdL?:()=>void,holdR?:()=>void,sad?:boolean,letter?:string};
export function mosq(c:C,o:MO){
 const {t}=o,b=beat(t),dn=o.dance??1,sk=o.skin??K.teal,hd=o.hoodie??K.red,dk=o.dk??K.dred,dsk=K.dteal;
 const bob=(1-b.nod)*14*dn, sw=b.sway*.05*dn;
 c.save();c.translate(o.x,o.y);const s=o.s??1;c.scale(o.flip?-s:s,s);c.rotate(o.lean??0);
 const tx=sw*140;
 // wings
 for(const d of [-1,1]){const fl=sin(t*57+d)*.12;g(c,()=>{c.globalAlpha*=.62;O(c,0,-135,52,150,"#d9efff",5);c.globalAlpha*=.6;line(c,[0,-5,0,-250],"#7fa6c9",4);line(c,[0,-90,28,-190],"#7fa6c9",3);line(c,[0,-90,-28,-190],"#7fa6c9",3)},tx+d*46,-300+bob,1,d*(.95+fl))}
 // abdomen
 if(!o.sit&&!o.robe)g(c,()=>{for(let i=5;i>=0;i--)O(c,34+i*24,i*22,40-i*4.5,36-i*4,i%2?K.ink:sk,6)},tx,-205+bob,1,-.25+b.sway*.06);
 if(o.cape)P(c,()=>{c.moveTo(tx-70,-365+bob);c.quadraticCurveTo(-230-20*sin(t*6),-220,-260+26*sin(t*7),-40);c.quadraticCurveTo(-60,-70+14*sin(t*8),150+20*sin(t*7+1),-50);c.quadraticCurveTo(140,-240,tx+70,-365+bob)},K.green);
 if(o.legs!==false&&!o.robe){for(const d of [-1,1]){const lift=dn*Math.max(0,sin((b.n+b.ph)*PI/2+(d>0?PI:0)))*16;limb(c,tx*.6+d*40,-180+bob,d*62,-44-lift,78,-d*.35,50,"#27305e");P(c,()=>{c.moveTo(d*62-34,-8-lift);c.lineTo(d*62-30,-40-lift);c.lineTo(d*62+24,-42-lift);c.quadraticCurveTo(d*62+(d>0?66:44),-30-lift,d*62+(d>0?66:44),-8-lift);c.closePath()},K.cream);line(c,[d*62-30,-10-lift,d*62+56*(d>0?1:.7),-10-lift],K.red,8)}}
 // torso
 if(o.robe){P(c,()=>{c.moveTo(tx-80,-372+bob);c.quadraticCurveTo(-130,-180,-150,0);c.lineTo(150,0);c.quadraticCurveTo(130,-180,tx+80,-372+bob);c.closePath()},hd);P(c,()=>{c.moveTo(tx-60,-375+bob);c.lineTo(tx,-270+bob);c.lineTo(tx+60,-375+bob);c.closePath()},K.cream)}
 else{P(c,()=>{c.moveTo(tx-78,-378+bob);c.quadraticCurveTo(tx-118,-280+bob,tx*.7-100,-168+bob);c.quadraticCurveTo(tx*.7,-140+bob,tx*.7+100,-168+bob);c.quadraticCurveTo(tx+118,-280+bob,tx+78,-378+bob);c.closePath()},hd);
 P(c,()=>{c.moveTo(tx-56,-178+bob);c.lineTo(tx-38,-236+bob);c.lineTo(tx+38,-236+bob);c.lineTo(tx+56,-178+bob)},dk,5)}
 const hx=tx*1.35,hy=-468+bob*1.5+(o.sad?16:0);
 const arm=(d:number,h:number[],hold?:()=>void)=>{limb(c,tx+d*82,-338+bob,tx+h[0],h[1]+bob,96,d*(h[1]<-330?-1:1)*.8,40,hd);g(c,()=>{hold?.();O(c,0,0,25,25,sk,6);line(c,[-8,-10,-8,8],dsk,4);line(c,[4,-10,4,8],dsk,4)},tx+h[0],h[1]+bob)};
 const L=o.hl??[-128,-196+10*b.kick*dn],Rr=o.hr??[128,-196+10*b.kick*dn];
 if(o.chain!==false&&!o.robe){P(c,()=>{c.moveTo(tx-52,-372+bob);c.quadraticCurveTo(tx,-200+bob,tx+52,-372+bob)},undefined,17);P(c,()=>{c.moveTo(tx-52,-372+bob);c.quadraticCurveTo(tx,-200+bob,tx+52,-372+bob)},undefined,9,K.gold);g(c,()=>{O(c,0,0,37,37,K.gold,6);O(c,0,0,27,27,"#ffe28a",0);T(c,o.letter??"M",0,-3,42,K.ink,{f:F.big});const gl=(t*0.8)%1;if(gl<.3)g(c,()=>poly(c,[0,-22,4,-4,22,0,4,4,0,22,-4,4,-22,0,-4,-4],"#fff",0),18,-18,sin(gl/.3*PI)*1.3)},tx,-262+bob,1,-b.sway*.18*dn)}
 // hood + head
 if(o.hood!==false&&!o.robe){O(c,hx,hy+4,138,130,hd);O(c,hx,hy+10,117,110,dk,5)}
 g(c,()=>{
  if(o.hat!=="cowboy")for(const d of [-1,1]){P(c,()=>{c.moveTo(d*36,-70);c.quadraticCurveTo(d*70,-170,d*128,-168+sin(t*9+d)*8)},undefined,8);for(let i=0;i<4;i++)line(c,[d*(70+i*15),-140-i*7,d*(74+i*18),-164-i*5],K.ink,4)}
  O(c,0,0,106,97,sk);c.save();c.beginPath();c.ellipse(0,0,103,94,0,0,TAU);c.clip();O(c,-26,-22,118,104,undefined,34,0,dsk+"66");c.restore();
  const m=o.m??0;
  // mouth
  P(c,()=>{c.ellipse(8,60,30+m*6,4+m*22,0,0,TAU)},"#3a0d1c",6);if(m>.18){R(c,-10,56-m*18,36,9+m*4,3,K.gold,2)}
  // eyes
  const [lx,ly]=o.look??[0,0],bl=(t*.37)%1<.022?1:0;const lid=Math.max(o.lid??.34,bl);
  if(o.shades){P(c,()=>{c.moveTo(-96,-34);c.lineTo(96,-34);c.quadraticCurveTo(94,30,48,30);c.quadraticCurveTo(12,28,0,-6);c.quadraticCurveTo(-12,28,-48,30);c.quadraticCurveTo(-94,30,-96,-34)},"#17142b",7);c.save();c.globalAlpha*=.8;line(c,[-74,-18,-52,12],"#ff6a5a",8);line(c,[30,-18,52,12],"#ff6a5a",8);c.restore()}
  else for(const d of [-1,1]){const ex=d*45,ey=-8;c.save();c.beginPath();c.ellipse(ex,ey,40,44,0,0,TAU);c.clip();c.fillStyle="#fffaf0";c.fillRect(ex-50,ey-50,100,100);O(c,ex+lx*16,ey+ly*16+6,17,19,K.ink,0);O(c,ex+lx*16-6,ey+ly*16-2,6,6,"#fff",0);
    const yy=ey-46+lid*88,a=o.sad?-d*14:d*(o.ang??10);poly(c,[ex-56,ey-70,ex+56,ey-70,ex+56,yy-a,ex-56,yy+a],sk,6);c.restore();O(c,ex,ey,40,44,undefined,6)}
  // proboscis
  g(c,()=>{P(c,()=>{c.moveTo(-15,0);c.quadraticCurveTo(-12,70,-2,172);c.lineTo(3,172);c.quadraticCurveTo(14,70,15,0);c.closePath()},dsk,6);O(c,0,4,21,17,sk,6)},-2,28,1,.42+m*.18+b.sway*.03);
  const h=o.hat??"santa";
  if(h==="santa"){const sg=b.sway*16*dn;P(c,()=>{c.moveTo(-94,-60);c.quadraticCurveTo(-70,-190,24,-204);c.quadraticCurveTo(120,-206,142+sg,-108);c.quadraticCurveTo(108,-138,84,-128);c.quadraticCurveTo(96,-90,94,-58);c.closePath()},K.red);P(c,()=>{c.moveTo(84,-128);c.quadraticCurveTo(60,-150,20,-146)},undefined,5,K.dred);R(c,-112,-88,224,44,22,K.cream);O(c,146+sg,-94,29,29,K.cream)}
  if(h==="halo"){c.save();c.globalAlpha*=.95;O(c,0,-134+sin(t*3)*4,70,17,undefined,17);O(c,0,-134+sin(t*3)*4,70,17,undefined,9,0,K.gold);c.restore()}
  if(h==="cowboy"){P(c,()=>{c.moveTo(-180,-62);c.quadraticCurveTo(-120,-44,0,-54);c.quadraticCurveTo(120,-44,180,-62);c.quadraticCurveTo(150,-100,90,-86);c.lineTo(70,-172);c.quadraticCurveTo(0,-140,-70,-172);c.lineTo(-90,-86);c.quadraticCurveTo(-150,-100,-180,-62)},K.wood);line(c,[-86,-92,86,-92],K.gold,10)}
  if(h==="bow"){poly(c,[0,-100,-62,-136,-62,-66],K.red);poly(c,[0,-100,62,-136,62,-66],K.red);O(c,0,-100,18,18,K.hot)}
 },hx,hy,1,sw*.9+(b.nod-.5)*.05*dn);
 arm(-1,L,o.holdL);arm(1,Rr,o.holdR);
 c.restore();
}
export type PO={x:number,y:number,s?:number,t:number,body?:string,skin?:string,hat?:string|null,beard?:boolean,hair?:string,glasses?:boolean,ears?:boolean,hl?:number[],hr?:number[],m?:number,flip?:boolean,fat?:number,holdL?:()=>void,holdR?:()=>void,mad?:boolean,happy?:boolean,dance?:number,belt?:boolean,bun?:boolean};
export function person(c:C,o:PO){const b=beat(o.t),dn=o.dance??.6,bob=(1-b.nod)*10*dn,sk=o.skin??"#f2b48c",bd=o.body??K.red,f=o.fat??1;
 c.save();c.translate(o.x,o.y);const s=o.s??1;c.scale(o.flip?-s:s,s);
 for(const d of[-1,1]){R(c,d*44*f-26,-90,52,80,10,bd==K.red?K.dred:"#27305e");R(c,d*44*f-(d>0?26:42),-34,68,34,14,K.ink,4)}
 P(c,()=>{c.moveTo(-62*f,-330+bob);c.quadraticCurveTo(-130*f,-190,-96*f,-70);c.lineTo(96*f,-70);c.quadraticCurveTo(130*f,-190,62*f,-330+bob);c.closePath()},bd);
 if(o.belt){R(c,-112*f,-172,224*f,36,4,K.ink,3);R(c,-26,-180,52,52,6,undefined,10,K.gold);line(c,[0,-320+bob,0,-180],K.cream,26)}
 const hy=-400+bob;
 if(o.ears)for(const d of[-1,1])poly(c,[d*66,hy-10,d*138,hy-44,d*70,hy+30],sk);
 if(o.hair){O(c,0,hy-14,94,92,o.hair);if(o.bun)O(c,0,hy-110,44,38,o.hair)}
 O(c,0,hy,82,82,sk);
 if(o.beard)P(c,()=>{c.moveTo(-84,hy+2);c.quadraticCurveTo(-110,hy+130,0,hy+168);c.quadraticCurveTo(110,hy+130,84,hy+2);c.quadraticCurveTo(50,hy+34,0,hy+26);c.quadraticCurveTo(-50,hy+34,-84,hy+2)},K.cream);
 for(const d of[-1,1]){O(c,d*30,hy-10,9,(o.t*.31+(o.x%7)/9)%1<.03?2:12,K.ink,0);if(o.mad)line(c,[d*50,hy-44,d*14,hy-28],K.ink,9);else line(c,[d*48,hy-36,d*18,hy-40],o.beard?K.cream:K.ink,o.beard?11:7);if(o.glasses)O(c,d*31,hy-9,25,25,undefined,6)}
 if(o.glasses)line(c,[-8,hy-9,8,hy-9],K.ink,6);
 O(c,0,hy+14,15,12,"#e58a70",5);
 const m=o.m??0;if(o.mad)P(c,()=>{c.arc(0,hy+66,20,PI*1.15,PI*1.85)},undefined,7);else if(m>.05)O(c,0,hy+48,18,6+m*16,"#5a1220",5);else P(c,()=>{c.arc(0,hy+30,24,.35,PI-.35)},undefined,6);
 if(o.hat){P(c,()=>{c.moveTo(-84,hy-44);c.quadraticCurveTo(-60,hy-170,30,hy-172);c.quadraticCurveTo(110,hy-168,120+b.sway*10,hy-84);c.quadraticCurveTo(86,hy-104,72,hy-96);c.lineTo(84,hy-44);c.closePath()},o.hat);R(c,-98,hy-74,196,38,18,K.cream);O(c,122+b.sway*10,hy-74,23,23,K.cream)}
 const arm=(d:number,h:number[],hold?:()=>void)=>{limb(c,d*66*f,-296+bob,h[0],h[1]+bob,84,d*(h[1]<-290?-1:1)*.8,42,bd);g(c,()=>{hold?.();O(c,0,0,26,26,o.beard?K.cream:sk,6)},h[0],h[1]+bob)};
 arm(-1,o.hl??[-120*f,-160],o.holdL);arm(1,o.hr??[120*f,-160],o.holdR);c.restore()}
export {createCanvas,data};
