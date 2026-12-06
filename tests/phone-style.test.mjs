import test from 'node:test';
import assert from 'node:assert/strict';
import {pairCodePalette,drawPairCode} from '../dist/src/phone-link.js';
import {DataEarth} from '../dist/src/earth-model.js';
test('white QR modules on black retain the same encoded matrix and four-module quiet margin',()=>{
 assert.deepEqual(pairCodePalette(true),{background:'#000',modules:'#fff'});const before=globalThis.qrcode;globalThis.qrcode=()=>({addData(){},make(){},getModuleCount:()=>21,isDark:(y,x)=>(x+y)%2===0});
 const paint=light=>{const rects=[],ctx={fillStyle:'',fillRect(...rect){rects.push({color:this.fillStyle,rect});}},canvas={getContext:()=>ctx};drawPairCode(canvas,'https://example.test/#pair',{light});return {canvas,rects};};
 try{const dark=paint(false),light=paint(true);assert.equal(light.canvas.width,(21+8)*6);assert.deepEqual(light.rects.map(p=>p.rect),dark.rects.map(p=>p.rect));assert.equal(light.rects[0].color,'#000');assert.equal(light.rects[1].color,'#fff');assert.ok(light.rects.slice(1).every(p=>p.rect[0]>=24&&p.rect[1]>=24));}finally{if(before)globalThis.qrcode=before;else delete globalThis.qrcode;}
});
test('breath strength drives substantially different rotation speeds and dense lift rates',()=>{
 const weak=new DataEarth(),strong=new DataEarth();for(let i=0;i<120;i++){weak.update(1/60,.25,'a');strong.update(1/60,.95,'a');}const weakLift=weak.particles.filter(p=>p.lift>.08).length,strongLift=strong.particles.filter(p=>p.lift>.08).length;assert.equal(strong.particles.length,14700);assert.ok(strong.speed>1.2);assert.ok(strong.speed>weak.speed*3);assert.ok(strongLift>900&&strongLift>weakLift*3);assert.ok(strongLift<strong.particles.length*.41);
});
