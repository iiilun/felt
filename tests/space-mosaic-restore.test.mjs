import test from 'node:test';
import assert from 'node:assert/strict';
import {Renderer} from '../dist/src/renderer.js';
import {compressToRoom,artworkGeometry} from '../dist/src/visual-system.js';

test('SPACE paints flowing text first and the original-colour mosaic last, using the same body and hand obstacles',()=>{
 const calls=[],cells=[{x:320,y:280,color:'rgb(80,130,180)'}],hands=[{x:.2,y:.3}],items=[{char:'HOUSING',width:90,drawX:200,drawY:40}];
 const c={width:1280,height:720,dt:1/60,demo:false,progress:.5,cards:[],hands,g:{block:24}},view={ctx:{measureText:()=>({width:90}),fillText:(text,x,y)=>calls.push(['text',text,x,y])},placed:cells,type(){},project:()=>({x:500,y:240}),field:{items,build(){calls.push(['build']);},update(dt,body,block,width,projected,progress){assert.equal(body,cells);assert.equal(block,24);assert.equal(width,1280);assert.deepEqual(projected,[{x:500,y:240}]);assert.equal(progress,.5);}},body(arg){assert.equal(arg,c);calls.push(['mosaic']);}};
 Renderer.prototype.space.call(view,c);assert.equal(calls[0][0],'build');assert.deepEqual(calls.slice(1),[['text','HOUSING',200,40],['mosaic']]);
});
test('restored room compression narrows the body continuously without shrinking its height',()=>{
 let previous=Infinity;for(let step=0;step<=100;step++){const t=step/100,a=compressToRoom({x:300,y:180},600,1280,t),b=compressToRoom({x:900,y:650},600,1280,t);assert.ok(b.x-a.x<=previous+1e-8);assert.equal(a.y,180);assert.equal(b.y,650);previous=b.x-a.x;}assert.ok(Math.abs(previous-600*.43)<1e-7);
 assert.equal(artworkGeometry(1440,900).block,30);
});
