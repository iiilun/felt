import test from 'node:test';
import assert from 'node:assert/strict';
import {drawHandCursor,CURSOR_LENGTH} from '../dist/src/hand-cursor.js';
test('the visible progress stroke and its coincident contrast outline advance together',()=>{
 const strokes=[{style:{}},{style:{}}],cursor={style:{},dataset:{},querySelectorAll:()=>strokes};drawHandCursor(cursor,{x:400,y:300},.6,true);assert.equal(cursor.hidden,false);assert.equal(cursor.style.transform,'translate(344px,244px)');assert.equal(cursor.dataset.dwelling,'true');for(const stroke of strokes)assert.equal(stroke.style.strokeDashoffset,CURSOR_LENGTH*.4);drawHandCursor(cursor,{x:400,y:300},1,true);assert.ok(strokes.every(s=>s.style.strokeDashoffset===0));
});
test('no hand hides the cursor and invalid dwell progress cannot create an unreadable meter',()=>{
 const strokes=[{style:{}},{style:{}}],cursor={style:{},dataset:{},querySelectorAll:()=>strokes};drawHandCursor(cursor,null);assert.equal(cursor.hidden,true);drawHandCursor(cursor,{x:10,y:20},NaN,true,true);assert.equal(cursor.dataset.dragging,'true');assert.ok(strokes.every(s=>s.style.strokeDashoffset===CURSOR_LENGTH));drawHandCursor(cursor,{x:10,y:20},5,true);assert.ok(strokes.every(s=>s.style.strokeDashoffset===0));
});
