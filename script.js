const canvas=document.querySelector('#rose'),ctx=canvas.getContext('2d'),message=document.querySelector('#message');
const points=[],TAU=Math.PI*2; let seed=812;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function add(x,y,z,h,s,l){points.push({x,y,z,h,s,l,a:rand()*TAU,r:2+rand()*4,sy:(rand()-.5)*7,size:.55+rand()*.9});}
for(let ring=0;ring<6;ring++){
 const count=5+ring, radius=.28+ring*.235;
 for(let petal=0;petal<count;petal++){
 const angle=TAU*petal/count+ring*1.87;
 for(let i=0;i<850;i++){
 const u=rand(),v=rand()*2-1;
 const width=Math.sin(Math.PI*u*.88)*(.48+ring*.035);
 const theta=angle+v*width;
 const r=.045+radius*Math.pow(u,.83)*(1-.16*v*v);
 const y=.28+1.12*u-ring*.105+.19*Math.pow(Math.abs(v),2)*u-.20*Math.pow(u,7)*(ring/5)+.035*Math.sin(v*9)*u*u;
 add(r*Math.cos(theta),y,r*Math.sin(theta),350+rand()*12,80+rand()*18,24+rand()*25+u*13);
 }
 }
}
for(let i=0;i<3300;i++){let t=rand(),a=rand()*TAU;add(.10*Math.sin(t*4)+.065*Math.cos(a),.42-2.85*t,.065*Math.sin(a),125,65,22+rand()*24);}
for(let k=0;k<5;k++)for(let i=0;i<330;i++){let t=rand(),v=rand()*2-1,a=k*TAU/5+v*.28*Math.sin(t*Math.PI);add(.64*t*Math.cos(a),.22+.28*t,.64*t*Math.sin(a),118,65,25+rand()*20);}
for(let k=0;k<2;k++)for(let i=0;i<2400;i++){let t=rand(),v=rand()*2-1,a=k*2.9+.35,w=Math.sin(Math.PI*t)*.33*v;let r=t*(k? .82:1.12);add(r*Math.cos(a)-w*Math.sin(a),-1.05-k*.65+.42*t+.13*(1-v*v)*Math.sin(t*Math.PI),r*Math.sin(a)+w*Math.cos(a),120+rand()*18,65,20+rand()*30);}
let W,H,D,start=performance.now(),rotation=.3,drag=false,last=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){D=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*D;canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0);}addEventListener('resize',resize);resize();
canvas.addEventListener('pointerdown',e=>{drag=true;last=e.clientX;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(drag){rotation+=(e.clientX-last)*.009;last=e.clientX}});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>drag=false);
document.querySelector('#replay').onclick=()=>{start=performance.now();message.classList.remove('visible')};
function frame(now){let t=(now-start)/1000,p=reduced?1:Math.min(1,t/4.5),ease=1-Math.pow(1-p,3);if(!drag&&!reduced)rotation+=.004;let c=Math.cos(rotation),s=Math.sin(rotation),scale=Math.min(W*.29,H*.145);ctx.clearRect(0,0,W,H);let projected=[];
for(const q of points){let x=q.x*ease+Math.cos(q.a+t*.2)*q.r*(1-ease),z=q.z*ease+Math.sin(q.a+t*.2)*q.r*(1-ease),y=q.y*ease+q.sy*(1-ease);let xx=x*c-z*s,zz=x*s+z*c,yy=y*.94-zz*.34,depth=y*.34+zz*.94,f=7/(7-depth);projected.push([W/2+xx*scale*f,H*.43-yy*scale*f,depth,q,f]);}
projected.sort((a,b)=>a[2]-b[2]);for(const [x,y,z,q,f] of projected){ctx.fillStyle='hsla('+q.h+','+q.s+'%,'+(q.l+z*5)+'%,'+(.38+.40*ease)+')';let r=q.size*f;ctx.fillRect(x,y,r,r);}if(p===1)message.classList.add('visible');requestAnimationFrame(frame);}requestAnimationFrame(frame);
