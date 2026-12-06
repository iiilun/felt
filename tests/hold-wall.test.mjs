import test from 'node:test';
import assert from 'node:assert/strict';
import {HoldPlatform} from '../dist/src/hold-platform.js';
import {packImprints,HoldWall,sceneFinished} from '../dist/src/hold-wall.js';
import {pairCodePalette,drawPairCode} from '../dist/src/phone-link.js';
import {DataEarth} from '../dist/src/earth-model.js';
const items=Array.from({length:100},(_,id)=>({id,value:id%2?'708M':'2.5×',at:id*.1}));
const measure=(text,size)=>text.length*size*.6;
test('fallen data imprints fill rows from the bottom upwards and stay inside the width',()=>{
 const packed=packImprints(items,1440,900,measure);assert.ok(packed.full);assert.equal(packed.fill,1);assert.ok(packed.placed[0].y>750);assert.ok(packed.placed.at(-1).y<100);for(let i=0;i<packed.placed.length;i++){const p=packed.placed[i];assert.ok(p.x>=0&&p.x+p.width<=1440);if(i)assert.ok(p.y<=packed.placed[i-1].y);}
 assert.equal(packImprints([],1440,900,measure).full,false);assert.equal(packImprints(items.slice(0,5),1440,900,measure).full,false);
});
test('a spilled sculpture leaves exactly one permanent print after falling below the deck',()=>{
 const p=new HoldPlatform();p.bodies=[{id:1,value:'708M',label:'CARE',cardId:'care',x:1.5,z:0,y:.1,w:.5,h:.2,d:.05,mass:1,vx:0,vy:-1,vz:0,grounded:false,fallen:true}];for(let i=0;i<180;i++)p.update(1/60,{},[]);assert.equal(p.imprints.length,1);assert.equal(p.imprints[0].value,'708M');assert.equal(p.bodies.length,0);for(let i=0;i<100;i++)p.update(1/60,{},[]);assert.equal(p.imprints.length,1);
});
test('completion waits for the final imprint to appear and holds the filled wall before ending',()=>{
 const wall=new HoldWall(),ctx={font:'',measureText:text=>({width:measure(text,100)}),save(){},restore(){},fillText(){}};
 const draw=time=>wall.draw(ctx,{items:items.map(p=>({...p,at:10})),width:800,height:600,lang:'en',time});draw(10);assert.equal(wall.complete,false);draw(10.8);assert.equal(wall.complete,false);draw(12.3);assert.equal(wall.complete,true);wall.reset();assert.equal(wall.complete,false);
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
