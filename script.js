const canvas=document.querySelector('#rose'),message=document.querySelector('#message');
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

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
let W,H,D,start=performance.now(),rotation=.3,drag=false,last=0,previous=start;
function resize(){D=Math.min(devicePixelRatio||1,1.75);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);if(gl)gl.viewport(0,0,canvas.width,canvas.height);}
addEventListener('resize',resize);resize();
canvas.addEventListener('pointerdown',e=>{drag=true;last=e.clientX;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(drag){rotation+=(e.clientX-last)*.009;last=e.clientX}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>drag=false);
document.querySelector('#replay').onclick=()=>{start=performance.now();message.classList.remove('visible')};
function rgb(h,s,l){h=((h%360)+360)%360/60;s/=100;l/=100;let c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h%2-1)),m=l-c/2;let a=h<1?[c,x,0]:h<2?[x,c,0]:h<3?[0,c,x]:h<4?[0,x,c]:h<5?[x,0,c]:[c,0,x];return a.map(v=>v+m);}
let draw;
if(gl){
const vs=`attribute vec3 pos;attribute vec3 scatter;attribute vec4 color;uniform vec2 screen;uniform float angle,ease,time,scale,dpr;varying vec4 shade;
void main(){float a=scatter.x+time*.2;vec3 p=mix(vec3(cos(a)*scatter.y,scatter.z,sin(a)*scatter.y),pos,ease);float c=cos(angle),s=sin(angle);float x=p.x*c-p.z*s,z=p.x*s+p.z*c,y=p.y*.94-z*.34,depth=p.y*.34+z*.94,f=7.0/(7.0-depth);gl_Position=vec4(x*scale*f*2.0/screen.x,.14+y*scale*f*2.0/screen.y,-depth/20.0,1.0);gl_PointSize=max(1.0,color.a*f*dpr);shade=vec4(clamp(color.rgb+depth*.035,0.0,1.0),.38+.40*ease);}`;
const fs=`precision mediump float;varying vec4 shade;void main(){gl_FragColor=shade;}`;
function shader(type,code){let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
try{const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const data=new Float32Array(points.length*10);points.forEach((q,i)=>data.set([q.x,q.y,q.z,q.a,q.r,q.sy,...rgb(q.h,q.s,q.l),q.size],i*10));
const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
for(const [name,size,offset] of [['pos',3,0],['scatter',3,12],['color',4,24]]){let a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,40,offset);}
const u={};for(const name of ['screen','angle','ease','time','scale','dpr'])u[name]=gl.getUniformLocation(program,name);
gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
draw=(t,e)=>{gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(u.screen,W,H);gl.uniform1f(u.angle,rotation);gl.uniform1f(u.ease,e);gl.uniform1f(u.time,t);gl.uniform1f(u.scale,Math.min(W*.29,H*.145));gl.uniform1f(u.dpr,D);gl.drawArrays(gl.POINTS,0,points.length);};
}catch(err){console.warn(err);}}
if(!draw){let target=canvas;if(gl){target=canvas.cloneNode();canvas.parentNode.insertBefore(target,canvas);target.style.position='absolute';target.style.inset='0';target.style.pointerEvents='none';canvas.style.opacity='0';}const ctx=target.getContext('2d');if(ctx){const sample=points.filter((_,i)=>i%5===0);sample.forEach(q=>q.paint='hsl('+q.h+','+q.s+'%,'+q.l+'%)');draw=(t,e)=>{if(target.width!==canvas.width||target.height!==canvas.height){target.width=canvas.width;target.height=canvas.height;}ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);let c=Math.cos(rotation),s=Math.sin(rotation),scale=Math.min(W*.29,H*.145);ctx.globalAlpha=.38+.4*e;for(const q of sample){let a=q.a+t*.2,x=q.x*e+Math.cos(a)*q.r*(1-e),z=q.z*e+Math.sin(a)*q.r*(1-e),y=q.y*e+q.sy*(1-e),xx=x*c-z*s,zz=x*s+z*c,yy=y*.94-zz*.34,f=7/(7-y*.34-zz*.94);ctx.fillStyle=q.paint;ctx.fillRect(W/2+xx*scale*f,H*.43-yy*scale*f,q.size*f,q.size*f);}};}else draw=()=>{};}
function frame(now){let dt=Math.min(.05,(now-previous)/1000);previous=now;if(!document.hidden){let t=(now-start)/1000,p=reduced?1:Math.min(1,t/4.5),e=1-Math.pow(1-p,3);if(!drag&&!reduced)rotation+=dt*.24;draw(t,e);if(p===1&&!message.classList.contains('visible'))message.classList.add('visible');}requestAnimationFrame(frame);}
requestAnimationFrame(frame);
