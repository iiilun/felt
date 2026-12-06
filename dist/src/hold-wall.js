import {backgroundType,BACKGROUND_TRACKING} from './spatial-type.js?v=5.18.1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const hash=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n);};
const font='"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR","Noto Sans Arabic",sans-serif';
export const sceneFinished=(scene,elapsed,wallComplete=false)=>scene==='hold'?wallComplete===true:elapsed>=45;
export const imprintType=height=>({size:backgroundType(height).font,tracking:BACKGROUND_TRACKING});
// A compact skyline reserves ink-sized contacts. Only airborne numerals move;
// landed ink is stamped once, keeping a dense heap stable without a large solver.
export class ImprintRain{
 constructor(){this.reset();}
 reset(){this.time=0;this.accumulator=0;this.width=0;this.height=0;this.bodies=[];this.active=[];this.landed=[];this.queue=[];this.head=0;this.seen=new Set();this.nextPour=0;this.serial=0;this.epoch=0;this.layout={fill:0,full:false};this.reservedFull=false;this.fullAt=null;}
 get complete(){return this.fullAt!==null&&this.time-this.fullAt>1.35;}
 configure(width,height,measure){
  if(width===this.width&&height===this.height)return;const oldWidth=this.width||width,oldHeight=this.height||height;this.width=width;this.height=height;this.measure=measure;this.type=imprintType(height);this.bin=6;this.levels=new Float32Array(Math.ceil(width/this.bin));this.reservedFull=false;this.fullAt=null;this.layout={fill:0,full:false};this.epoch++;
  for(const b of this.bodies){this.place(b);if(b.settled){b.x=b.tx;b.y=b.ty;b.angle=b.targetAngle;}else{b.x*=width/oldWidth;b.y*=height/oldHeight;}}
 }
 place(b){
  const size=this.type.size,m=this.measure(b.value,size),rawWidth=typeof m==='number'?m:m.width,rawHeight=typeof m==='number'?size*.76:m.height||size*.76,fit=Math.min(1,this.width*.45/Math.max(1,rawWidth));b.size=size*fit;b.drawWidth=Math.max(1,rawWidth*fit);b.drawHeight=Math.max(1,rawHeight*fit);b.targetAngle=(hash(b.id+8)-.5)*.28;
  const ca=Math.abs(Math.cos(b.targetAngle)),sa=Math.abs(Math.sin(b.targetAngle)),bw=b.drawWidth*.93*ca+b.drawHeight*.84*sa,bh=(b.drawWidth*sa+b.drawHeight*ca)*.82,span=Math.min(this.levels.length,Math.max(1,Math.ceil(bw/this.bin))),limit=this.levels.length-span;
  let best=Infinity,start=0;
  for(let attempt=0;attempt<14;attempt++){const offset=attempt===0?0:attempt===1?limit:Math.floor(hash(b.id*17+attempt*61+2)*(limit+1));let top=0;for(let i=offset;i<offset+span;i++)top=Math.max(top,this.levels[i]);const cost=top+hash(b.id+attempt)*size*.035;if(cost<best){best=cost;start=offset;}}
  let floor=0;for(let i=start;i<start+span;i++)floor=Math.max(floor,this.levels[i]);b.tx=clamp((start+span*.5)*this.bin,bw*.5,this.width-bw*.5);b.ty=this.height-floor-bh*.5;
  for(let i=start;i<start+span;i++)this.levels[i]=floor+bh;
  const sorted=Array.from(this.levels).sort((a,b)=>a-b),filled=sorted[Math.floor(sorted.length*.08)]>=this.height*.96;this.reservedFull=this.reservedFull||filled;this.layout.fill=filled?1:Math.min(.99,sorted.reduce((a,b)=>a+b,0)/sorted.length/this.height);
 }
 ingest(items){
  for(const item of items){if(this.seen.has(item.id))continue;this.seen.add(item.id);if(this.reservedFull)continue;const copies=clamp(Math.round(18+(item.mass||1)*4),20,34);for(let i=0;i<copies;i++)this.queue.push({sourceId:item.id,value:item.value,cardId:item.cardId});}
 }
 launch(){
  if(this.reservedFull||this.head>=this.queue.length)return;const b={...this.queue[this.head++],id:this.serial++,settled:false,contact:null};this.place(b);b.x=b.tx+(hash(b.id+35)-.5)*this.type.size;b.y=-b.drawHeight-10-hash(b.id+23)*this.type.size;b.vy=this.height*.06;b.angle=b.targetAngle+(hash(b.id+27)-.5)*.4;this.bodies.push(b);this.active.push(b);
 }
 update(dt,items=[]){
  this.ingest(items);if(!Number.isFinite(dt)||dt<=0)return;this.accumulator+=Math.min(.1,dt);
  while(this.accumulator+1e-10>=1/120){this.step(1/120);this.accumulator-=1/120;}
 }
 step(dt){
  this.time+=dt;
  if(!this.reservedFull&&this.head<this.queue.length&&this.time>=this.nextPour){this.launch();this.nextPour=this.time+.020;}
  for(const b of this.active){b.x+=(b.tx-b.x)*(1-Math.exp(-dt*5));b.angle+=(b.targetAngle-b.angle)*(1-Math.exp(-dt*6));
   if(b.contact===null){b.vy+=this.height*1.9*dt;b.y+=b.vy*dt;if(b.y>=b.ty){b.y=b.ty;b.contact=this.time;}}
   else{const t=(this.time-b.contact)/.16;b.y=b.ty-Math.sin(Math.PI*clamp(t,0,1))*this.type.size*.04*(1-clamp(t,0,1));if(t>=1){b.x=b.tx;b.y=b.ty;b.angle=b.targetAngle;b.settled=true;this.landed.push(b);}}
  }
  this.active=this.active.filter(b=>!b.settled);
  if(this.reservedFull&&this.active.length===0){this.layout.full=true;this.layout.fill=1;if(this.fullAt===null)this.fullAt=this.time;}
 }
}
export class HoldWall{
 constructor(){this.rain=new ImprintRain();this.sprites=new Map();}
 reset(){this.rain.reset();this.lastTime=null;this.stamped=0;this.layerEpoch=-1;}
 fontsChanged(){this.sprites.clear();this.rain.width=0;}
 get layout(){return this.rain.layout;}
 get complete(){return this.rain.complete;}
 measure(ctx,value,size,lang){ctx.font=`300 ${size}px ${font}`;if('letterSpacing'in ctx)ctx.letterSpacing=lang==='ar'?'0px':`${size*BACKGROUND_TRACKING}px`;const m=ctx.measureText(value);return {width:m.width,height:(m.actualBoundingBoxAscent||size*.74)+(m.actualBoundingBoxDescent||size*.06)};}
 sprite(b,lang){
  const key=[b.value,b.size,lang].join('|');if(this.sprites.has(key))return this.sprites.get(key);const ratio=2,canvas=document.createElement('canvas');canvas.width=Math.ceil(b.drawWidth+6)*ratio;canvas.height=Math.ceil(b.drawHeight+6)*ratio;const p=canvas.getContext('2d');p.scale(ratio,ratio);p.font=`300 ${b.size}px ${font}`;if('letterSpacing'in p)p.letterSpacing=lang==='ar'?'0px':`${b.size*BACKGROUND_TRACKING}px`;const m=p.measureText(b.value);p.fillStyle='#111';p.textAlign='left';p.textBaseline='alphabetic';p.fillText(b.value,3,3+(m.actualBoundingBoxAscent||b.size*.74));const sprite={canvas,w:canvas.width/ratio,h:canvas.height/ratio};this.sprites.set(key,sprite);return sprite;
 }
 ink(ctx,b,lang){const s=this.sprite(b,lang);ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.angle);ctx.drawImage(s.canvas,-s.w*.5,-s.h*.5,s.w,s.h);ctx.restore();}
 draw(ctx,{items,width,height,lang,time}){
  ctx.save();const dt=this.lastTime===null||this.lastTime===undefined?0:Math.max(0,time-this.lastTime);this.lastTime=time;this.rain.configure(width,height,(value,size)=>this.measure(ctx,value,size,lang));this.rain.update(dt,items);
  if(this.layerEpoch!==this.rain.epoch){this.layerEpoch=this.rain.epoch;this.stamped=0;this.layer=document.createElement('canvas');this.layer.width=Math.ceil(width*2);this.layer.height=Math.ceil(height*2);this.paint=this.layer.getContext('2d');this.paint.scale(2,2);}
  while(this.stamped<this.rain.landed.length)this.ink(this.paint,this.rain.landed[this.stamped++],lang);
  const {fill,full}=this.layout;ctx.globalAlpha=.14+fill*.075;ctx.drawImage(this.layer,0,0,width,height);for(const b of this.rain.active)this.ink(ctx,b,lang);ctx.restore();return {fill,full,fade:full?ease((this.rain.time-this.rain.fullAt)/.8):0};
 }
}
