import test from 'node:test';
import assert from 'node:assert/strict';
import {HoldPlatform} from '../dist/src/hold-platform.js';
import {ImprintRain,imprintType,sceneFinished} from '../dist/src/hold-wall.js';
import {pairCodePalette,drawPairCode} from '../dist/src/phone-link.js';
import {backgroundType} from '../dist/src/spatial-type.js';
import {DataEarth} from '../dist/src/earth-model.js';
const items=Array.from({length:100},(_,id)=>({id,value:id%2?'708M':'2.5×',at:id*.1}));
const measure=(text,size)=>text.length*size*.6;
test('imprinted numerals use the other scenes’ background scale and fall from above with acceleration',()=>{
 assert.equal(imprintType(900).size,backgroundType(900).font);const rain=new ImprintRain();rain.configure(1440,900,measure);rain.update(1/60,items.slice(0,1));const first=rain.bodies[0],y=first.y,velocity=first.vy;assert.ok(y<0);for(let i=0;i<20;i++)rain.update(1/60,items.slice(0,1));assert.ok(first.y>y&&first.vy>velocity);assert.equal(rain.seen.size,1);assert.equal(rain.queue.length,22);assert.ok(rain.bodies.every(b=>b.tx>=0&&b.tx<=1440));
});
test('a spilled sculpture leaves exactly one permanent print after falling below the deck',()=>{
 const p=new HoldPlatform();p.bodies=[{id:1,value:'708M',label:'CARE',cardId:'care',x:1.5,z:0,y:.1,w:.5,h:.2,d:.05,mass:1,vx:0,vy:-1,vz:0,grounded:false,fallen:true}];for(let i=0;i<180;i++)p.update(1/60,{},[]);assert.equal(p.imprints.length,1);assert.equal(p.imprints[0].value,'708M');assert.equal(p.bodies.length,0);for(let i=0;i<100;i++)p.update(1/60,{},[]);assert.equal(p.imprints.length,1);
});
test('a dense settled heap reaches the top, stops moving and pauses before ending',()=>{
 const rain=new ImprintRain();rain.configure(800,600,measure);for(let i=0;i<60*60&&!rain.layout.full;i++)rain.update(1/60,items);assert.equal(rain.layout.full,true);assert.equal(rain.active.length,0);assert.ok(rain.landed.length>200);assert.ok(rain.landed.some(b=>b.y<60));assert.equal(rain.complete,false);const settled=rain.landed.map(b=>[b.x,b.y,b.angle]);for(let i=0;i<60;i++)rain.update(1/60,items);assert.equal(rain.complete,false);assert.deepEqual(rain.landed.map(b=>[b.x,b.y,b.angle]),settled);for(let i=0;i<30;i++)rain.update(1/60,items);assert.equal(rain.complete,true);rain.reset();assert.equal(rain.complete,false);
});
test('imprint rain does not advance while paused and stays consistent at thirty and sixty frames',()=>{
 const run=fps=>{const rain=new ImprintRain();rain.configure(1280,720,measure);for(let i=0;i<fps*5;i++)rain.update(1/fps,items.slice(0,8));return rain;},a=run(30),b=run(60);assert.equal(a.serial,b.serial);assert.equal(a.landed.length,b.landed.length);for(let i=0;i<a.bodies.length;i++)assert.ok(Math.hypot(a.bodies[i].x-b.bodies[i].x,a.bodies[i].y-b.bodies[i].y)<.001);const before=JSON.stringify(a.bodies);for(const dt of [0,-1,NaN,Infinity])a.update(dt,items.slice(0,8));assert.equal(JSON.stringify(a.bodies),before);
});
test('HOLD ends by a full background rather than the former 45-second clock',()=>{
 assert.equal(sceneFinished('hold',45,false),false);assert.equal(sceneFinished('hold',150,false),false);assert.equal(sceneFinished('hold',30,true),true);assert.equal(sceneFinished('breathe',44,true),false);assert.equal(sceneFinished('breathe',45,false),true);
});
test('white QR modules on black retain the same encoded matrix and four-module quiet margin',()=>{
 assert.deepEqual(pairCodePalette(true),{background:'#000',modules:'#fff'});const before=globalThis.qrcode;globalThis.qrcode=()=>({addData(){},make(){},getModuleCount:()=>21,isDark:(y,x)=>(x+y)%2===0});
 const paint=light=>{const rects=[],ctx={fillStyle:'',fillRect(...rect){rects.push({color:this.fillStyle,rect});}},canvas={getContext:()=>ctx};drawPairCode(canvas,'https://example.test/#pair',{light});return {canvas,rects};};
 try{const dark=paint(false),light=paint(true);assert.equal(light.canvas.width,(21+8)*6);assert.deepEqual(light.rects.map(p=>p.rect),dark.rects.map(p=>p.rect));assert.equal(light.rects[0].color,'#000');assert.equal(light.rects[1].color,'#fff');assert.ok(light.rects.slice(1).every(p=>p.rect[0]>=24&&p.rect[1]>=24));}finally{if(before)globalThis.qrcode=before;else delete globalThis.qrcode;}
});
test('breath strength drives substantially different rotation speeds and dense lift rates',()=>{
 const weak=new DataEarth(),strong=new DataEarth();for(let i=0;i<120;i++){weak.update(1/60,.25,'a');strong.update(1/60,.95,'a');}const weakLift=weak.particles.filter(p=>p.lift>.08).length,strongLift=strong.particles.filter(p=>p.lift>.08).length;assert.equal(strong.particles.length,14700);assert.ok(strong.speed>1.2);assert.ok(strong.speed>weak.speed*3);assert.ok(strongLift>900&&strongLift>weakLift*3);assert.ok(strongLift<strong.particles.length*.41);
});
