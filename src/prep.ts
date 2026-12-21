const S="timing",SONG=process.env.SONG??"song.m4a";
import { LINES } from "./lyrics";
import { readdirSync, readFileSync, writeFileSync } from "fs";
const FF=process.env.FFMPEG??"ffmpeg";
const raw=Bun.spawnSync([FF,"-v","error","-i",SONG,"-ac","1","-ar","24000","-f","f32le","-"],{maxBuffer:1<<30}).stdout;
const x=new Float32Array(new Uint8Array(raw).buffer); const sr=24000, dur=x.length/sr;
// one-pole splits, 100 Hz frames
const H=240,N=Math.floor(x.length/H); const lo=new Float32Array(N),mid=new Float32Array(N),full=new Float32Array(N);
let l1=0,l2=0,m1=0,m2=0; const a=1-Math.exp(-2*Math.PI*110/sr), b=1-Math.exp(-2*Math.PI*3000/sr), c=1-Math.exp(-2*Math.PI*300/sr);
for(let i=0;i<N;i++){let A=0,B=0,F=0;for(let j=0;j<H;j++){const v=x[i*H+j];l1+=a*(v-l1);l2+=a*(l1-l2);m1+=b*(v-m1);m2+=c*(m1-m2);const m=m1-m2;A+=l2*l2;B+=m*m;F+=v*v;}lo[i]=Math.sqrt(A/H);mid[i]=Math.sqrt(B/H);full[i]=Math.sqrt(F/H);}
const on=new Float32Array(N);for(let i=2;i<N;i++)on[i]=Math.max(0,Math.log1p(60*lo[i])-Math.log1p(60*lo[i-2]))+.7*Math.max(0,Math.log1p(60*mid[i])-Math.log1p(60*mid[i-2]));
// DP beat tracker at 70.325 bpm*2
const P=6000/140.65; const sc=new Float32Array(N),bk=new Int32Array(N).fill(-1);
for(let i=0;i<N;i++){let best=-1e9,bi=-1;for(let j=Math.round(P*.85);j<=P*1.15;j++){const k=i-j;if(k<0)break;const p=sc[k]-60*Math.log(j/P)**2;if(p>best){best=p;bi=k}}sc[i]=on[i]*1.0+(bi>=0?best:0);bk[i]=bi}
let e=N-1;for(let i=N-60;i<N;i++)if(sc[i]>sc[e])e=i;const beats:number[]=[];while(e>=0){beats.push(e/100);e=bk[e]}beats.reverse();
const d=beats.slice(1).map((v,i)=>v-beats[i]);console.log("beats",beats.length,"median",d.slice().sort()[d.length>>1]);
// phase drift check vs fixed grid
for(let t=20;t<290;t+=30){const bs=beats.filter(b=>b>=t&&b<t+15);let s=0,cc=0;for(const q of bs){const ph=2*Math.PI*q/(60/140.65);s+=Math.sin(ph);cc+=Math.cos(ph)}console.log(t,(Math.atan2(s,cc)/6.283*60/140.65).toFixed(3),(Math.hypot(s,cc)/bs.length).toFixed(2))}
// low-energy accent for parity (which beats are kicks/snare) 
const norm=(v:Float32Array)=>{const q=Array.from(v).sort((a,b)=>a-b)[Math.floor(v.length*.97)];return Array.from(v,z=>+Math.min(1,z/q).toFixed(3))};
// intro fine envelope
let s="";for(let i=0;i<2000;i+=20){let m=0;for(let j=0;j<20;j++)m=Math.max(m,mid[i+j]);s+=(i%100==0?`\n${i/100}: `:"")+(m*100).toFixed(0)+" "}console.log(s);
s="";for(let i=28000;i<29840;i+=20){let m=0;for(let j=0;j<20&&i+j<N;j++)m=Math.max(m,full[i+j]);s+=(i%100==0?`\n${i/100}: `:"")+(m*100).toFixed(0)+" "}console.log(s);
// words
const asr:{t:number,e:number,w:string}[]=[];for(const f of readdirSync(S).filter(f=>/^seg_.*tsv$|^words/.test(f)))for(const l of readFileSync(S+"/"+f,"utf8").trim().split("\n")){const [t,e,w]=l.split("\t");if(w)asr.push({t:+t,e:+e,w})}
const cl=(w:string)=>w.toLowerCase().replace(/[^a-z0-9]/g,"");
const lev=(a:string,b:string)=>{const d=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]);for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return 1-d[a.length][b.length]/Math.max(a.length,b.length,1)};
let matched=0,total=0;
const lines=LINES.map(([s,e,text,style])=>{const ws=text.split(" ");const wt=ws.map(w=>Math.max(2,cl(w).length)+1);const tot=wt.reduce((a,b)=>a+b);let acc=0;const est=wt.map(w=>{const t=s+(e-s)*.92*acc/tot;acc+=w;return t});
 const st:(number|null)[]=ws.map((w,i)=>{let b=0,bt:null|number=null;for(const q of asr){if(q.t<s-.2||q.t>e)continue;const sm=lev(cl(w),cl(q.w))-Math.abs(q.t-est[i])*.35;if(sm>b&&lev(cl(w),cl(q.w))>=.6){b=sm;bt=q.t}}return bt});
 st[0]=st[0]!=null&&Math.abs(st[0]!-s)<.6?st[0]:s;let last=-1;for(let i=0;i<st.length;i++){if(st[i]!=null){if(st[i]!<=last)st[i]=null;else last=st[i]!}}
 total+=ws.length;matched+=st.filter(v=>v!=null).length;
 const out:number[]=[];for(let i=0;i<st.length;i++){if(st[i]!=null){out.push(st[i]!);continue}let j=i;while(j<st.length&&st[j]==null)j++;const t0=out[i-1],t1=j<st.length?st[j]!:Math.max(e-.1,t0+.2);const W=wt.slice(i-1,j).reduce((a,b)=>a+b);out.push(t0+(t1-t0)*wt[i-1]/W)}
 return{s:Math.min(s,out[0]),e,style:style||"v",words:ws.map((w,i)=>({w,t:+out[i].toFixed(2)}))}});
console.log("words",matched,"/",total);
const f30=(v:number[])=>{const n=Math.ceil(dur*30);return Array.from({length:n},(_,i)=>{const p=Math.floor(i/30*100);return Math.max(v[p]||0,v[p+1]||0,v[p+2]||0)})};
writeFileSync("src/data.json",JSON.stringify({dur,beats,lo:f30(norm(lo)),mid:f30(norm(mid)),lines}));
console.log(dur);
