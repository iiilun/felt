import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createChapterQuiz,quizCopy,QuizDwell,QUIZ_DURATION,QUIZ_TIMING} from '../dist/src/chapter-quiz.js';
import {ChapterSequence} from '../dist/src/chapter-view.js';
import {Catalogue} from '../dist/src/catalogue.js';
import {resolveChapterFacts} from '../dist/src/chapter-copy.js';
const cat=new Catalogue();cat.global=JSON.parse(await readFile(new URL('../dist/assets/global-facts.json',import.meta.url))).cards;
const scenes=['shelter','hold','space','thirst','breathe'];
const advance=(s,time)=>{for(let t=0;t<time;t+=.05)s.update(Math.min(.05,time-t));return s.snapshot();};
test('all five questions and all three estimates preserve the same sourced observation in seven languages',()=>{
 for(const lang of Object.keys(quizCopy))for(const scene of scenes){const fact=resolveChapterFacts(cat.cards(scene,lang),scene)[0],q=createChapterQuiz(fact,scene,lang);assert.equal(q.fact,fact);assert.equal(q.options.length,3);assert.equal(new Set(q.options.map(o=>o.value)).size,3);assert.ok(q.options.every(o=>o.value>0&&o.value<q.truth*.25));assert.ok(q.options.every(o=>o.label));assert.equal(q.question,quizCopy[lang][scene]);assert.ok(q.unit&&q.copy.no&&q.copy.hint&&q.copy.under);}
 const shelter=createChapterQuiz(resolveChapterFacts(cat.cards('shelter','zh'),'shelter')[0],'shelter','zh');assert.match(shelter.question,/2000–2019.*平均每年/);
 const space=createChapterQuiz(resolveChapterFacts(cat.cards('space','zh'),'space')[0],'space','zh');assert.match(space.question,/最高估計/);assert.equal(space.truth,3400000000);
});
test('every choice reveals the identical full answer only after selection and an explicit rejection beat',()=>{
 for(const scene of scenes)for(const index of [0,1,2]){const fact=resolveChapterFacts(cat.cards(scene,'en'),scene)[0],s=new ChapterSequence();s.startIntro({scene,facts:[fact]});assert.equal(s.answerQuiz(index),false);s.skipStory();const initial=s.snapshot();assert.equal(initial.phase,'quiz');assert.equal(initial.done,false);assert.equal(advance(s,100).elapsed,initial.elapsed);assert.equal(s.answerQuiz(index),true);assert.equal(s.answerQuiz((index+1)%3),false);assert.equal(s.snapshot().phase,'reject');assert.equal(s.snapshot().selectedIndex,index);assert.equal(advance(s,QUIZ_TIMING.reject+.02).phase,'truth');assert.equal(s.snapshot().truthValue,createChapterQuiz(fact,scene,'en').answerLabel);assert.equal(advance(s,QUIZ_TIMING.reveal+.02).phase,'truth-hold');assert.equal(advance(s,QUIZ_DURATION).done,true);}
});
test('skip, reduced motion and zero/invalid clocks cannot bypass waiting for an actual answer',()=>{
 const s=new ChapterSequence({reducedMotion:true}),fact=resolveChapterFacts(cat.cards('hold','zh'),'hold')[0];s.startIntro({scene:'hold',language:'zh',text:'完整的說明',facts:[fact]});s.skipStory();for(const dt of [0,-1,NaN,Infinity,999])assert.equal(s.update(dt).phase,'quiz');for(const i of [-1,3,1.5,null,NaN])assert.equal(s.answerQuiz(i),false);assert.equal(s.answerQuiz(2),true);s.reset();assert.equal(s.quiz,null);assert.equal(s.quizSelection,null);
});
test('changed or sparse source cards never reuse a stale question or estimates above the answer',()=>{
 const q=createChapterQuiz({id:'updated',value:30,label:'NEW PERIOD',unit:'people'},'hold','en');assert.equal(q.question,quizCopy.en.generic);assert.equal(q.detail,'NEW PERIOD');assert.ok(q.options.every(o=>o.value<30));assert.equal(createChapterQuiz({rawValue:NaN},'hold'),null);assert.equal(createChapterQuiz({rawValue:0},'hold'),null);assert.equal(createChapterQuiz({rawValue:10},'about'),null);
});
const targets=[{x:100,y:100,radius:80},{x:300,y:100,radius:80},{x:500,y:100,radius:80}],palm={id:'right',x:100,y:100,open:1,observed:true};
test('circular selection tolerates brief gesture noise, uses one palm and commits exactly once after three valid seconds',()=>{
 const d=new QuizDwell();let r=d.update(0,[palm],targets);for(let i=0;i<30;i++)r=d.update(.05,[palm],targets);const before=r.progress;
 for(let i=0;i<3;i++)r=d.update(.05,[{...palm,fist:true}],targets);assert.equal(r.progress,before);
 d.update(0,[palm],targets);for(let i=0;i<3;i++)r=d.update(.05,[{...palm,observed:false}],targets);assert.equal(r.progress,before);
 d.update(0,[palm],targets);assert.equal(d.update(.05,[{...palm,id:'left'}],targets).progress,before);
 for(let i=0;i<34&&r.selected===null;i++)r=d.update(.05,[palm],targets);assert.equal(r.selected,0);assert.equal(d.update(.05,[palm],targets).selected,null);
});
test('circle corners, leaving the target and sustained tracking loss cannot select accidentally',()=>{
 const d=new QuizDwell();assert.equal(d.update(.1,[{...palm,x:175,y:175}],targets).index,null);d.update(0,[palm],targets);for(let i=0;i<20;i++)d.update(.05,[palm],targets);assert.equal(d.update(.05,[{...palm,x:300}],targets).index,1);assert.equal(d.active.elapsed,0);for(let i=0;i<6;i++)d.update(.05,[],targets);assert.equal(d.active,null);
});

test('each question retains one magnitude across estimates and the real answer',()=>{
 const quiz=(scene,lang)=>createChapterQuiz(resolveChapterFacts(cat.cards(scene,lang),scene)[0],scene,lang);
 assert.deepEqual(quiz('hold','zh').options.map(o=>o.label),['0.1億','0.5億','1億']);assert.equal(quiz('hold','zh').answerLabel,'7.08億');
 assert.deepEqual(quiz('space','zh').options.map(o=>o.label),['1億','3億','7億']);assert.equal(quiz('space','zh').answerLabel,'34億');
 assert.deepEqual(quiz('space','en').options.map(o=>o.label),['0.1B','0.3B','0.7B']);assert.equal(quiz('space','en').answerLabel,'3.4B');
 for(const lang of Object.keys(quizCopy))for(const scene of scenes){const q=quiz(scene,lang);for(const text of [...q.options.map(o=>o.label),q.answerLabel]){assert.ok(text.startsWith(q.scale.prefix));assert.ok(text.endsWith(q.scale.suffix));}assert.equal(q.truth,q.fact.rawValue);}
});
