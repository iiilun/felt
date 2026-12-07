import {QuizDwell} from './chapter-quiz.js?v=6.5.2';
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>1-(1-clamp(t))**3;
const family=language=>language==='ar'?'"Noto Sans Arabic",Arial,sans-serif':'"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR",sans-serif';
export class ChapterQuizView{
 constructor(root,onSelect){
  const doc=root.ownerDocument;this.root=doc.createElement('div');this.root.className='chapter-quiz';this.root.hidden=true;this.dwell=new QuizDwell();this.onSelect=onSelect;
  this.question=doc.createElement('h2');this.question.className='quiz-question';this.question.id='quiz-question';this.options=doc.createElement('div');this.options.className='quiz-options';this.options.setAttribute('role','group');this.options.setAttribute('aria-labelledby','quiz-question');
  this.buttons=Array.from({length:3},(_,index)=>{const b=doc.createElement('button');b.type='button';b.className='quiz-option';b.innerHTML='<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="quiz-outline" cx="100" cy="100" r="97"/><circle class="quiz-progress" cx="100" cy="100" r="97"/></svg><span class="quiz-value" dir="ltr"></span><span class="quiz-unit"></span>';b.addEventListener('click',()=>this.select(index));this.options.append(b);return b;});
  this.hint=doc.createElement('p');this.hint.className='quiz-hint';this.no=doc.createElement('div');this.no.className='quiz-no';this.no.setAttribute('aria-hidden','true');
  this.truth=doc.createElement('div');this.truth.className='quiz-truth';this.truth.innerHTML='<p class="quiz-kicker"></p><strong class="quiz-answer" dir="ltr"></strong><p class="quiz-label"></p><p class="quiz-under"></p>';
  this.root.append(this.question,this.options,this.hint,this.no,this.truth);root.append(this.root);this.measure=doc.createElement('canvas').getContext('2d');this.key='';
 }
 reset(){this.key='';this.root.hidden=true;this.dwell.reset();}
 select(index){if(this.onSelect(index)){this.dwell.committed=true;this.buttons.forEach(b=>{b.disabled=true;});}}
 configure(snapshot,width,height){
  const q=snapshot.quiz;if(!q)return;const key=[q.fact.id,snapshot.language,width,height,q.truth].join('|');if(this.key===key)return;this.key=key;this.dwell.reset();
  this.root.lang=snapshot.language==='zh'?'zh-Hant':snapshot.language;this.question.textContent=q.question+(q.detail?' '+q.detail:'');this.hint.textContent=q.copy.hint;this.no.textContent=q.copy.no;
  this.buttons.forEach((b,i)=>{b.disabled=false;b.querySelector('.quiz-value').textContent=q.options[i].label;b.querySelector('.quiz-unit').textContent=q.unit;b.setAttribute('aria-label',q.copy.guess+' '+q.options[i].label+' '+q.unit);b.style.setProperty('--quiz-progress','0');delete b.dataset.hover;});
  this.truth.querySelector('.quiz-kicker').textContent=q.copy.real;this.truth.querySelector('.quiz-answer').textContent=snapshot.truthValue;this.truth.querySelector('.quiz-label').textContent=q.fact.label+(q.unit?' · '+q.unit:'');this.truth.querySelector('.quiz-under').textContent=q.copy.under;
  const fit=(text,preferred,maxWidth,weight=500)=>{this.measure.font=`${weight} ${preferred}px ${family(snapshot.language)}`;if('letterSpacing'in this.measure)this.measure.letterSpacing=snapshot.language==='ar'?'0px':`${preferred*-.04}px`;return Math.min(preferred,preferred*maxWidth/Math.max(1,this.measure.measureText(text).width));};
  const diameter=width<680?Math.min(width*.31,height*.38):Math.min(width*.28,height*.45),answer=fit(snapshot.truthValue,height*.29,width*.90,500),no=fit(q.copy.no,height*1.08,width*.94,700);
  this.root.style.setProperty('--quiz-diameter',diameter+'px');this.root.style.setProperty('--quiz-answer-size',answer+'px');this.no.style.fontSize=no+'px';
  this.buttons.forEach((b,i)=>b.querySelector('.quiz-value').style.fontSize=fit(q.options[i].label,diameter*.235,diameter*.83)+'px');
  let questionSize=Math.max(width<680?22:24,Math.min(width*(width<680?.053:.0315),54));this.question.style.fontSize=questionSize+'px';for(let i=0;i<8&&this.question.scrollHeight>height*.195;i++){questionSize*=.92;this.question.style.fontSize=questionSize+'px';}
 }
 hover(dt,hands){
  const targets=this.buttons.map(b=>{const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,radius:r.width/2};}),hover=this.dwell.update(dt,hands,targets);
  this.buttons.forEach((b,i)=>{b.dataset.hover=String(i===hover.index);b.style.setProperty('--quiz-progress',i===hover.index?hover.progress:0);});if(hover.selected!==null)this.select(hover.selected);return hover;
 }
 draw(snapshot,{width,height,reducedMotion=false}){
  const visible=snapshot.mode==='intro'&&!!snapshot.quiz&&snapshot.phase!=='story'&&snapshot.phase!=='done';this.root.hidden=!visible;if(!visible)return;
  const choosing=snapshot.phase==='quiz',reject=snapshot.phase==='reject',p=snapshot.phaseProgress||0;this.question.hidden=this.options.hidden=this.hint.hidden=!choosing;this.configure(snapshot,width,height);
  const impact=!reducedMotion&&reject&&snapshot.phaseElapsed>.18?Math.exp(-(snapshot.phaseElapsed-.18)*12)*Math.sin((snapshot.phaseElapsed-.18)*42)*7:0;this.root.style.translate=impact+'px '+(-impact*.35)+'px';
  this.root.dataset.phase=snapshot.phase;this.root.style.setProperty('--quiz-exit',snapshot.phase==='truth-exit'?1-ease(p):1);
  this.no.hidden=!reject;this.truth.hidden=choosing||reject;
  this.buttons.forEach(b=>b.disabled=!choosing);
  if(reject){const t=snapshot.phaseElapsed,entry=ease(t/.30),exit=ease((t-.95)/.25);this.no.style.opacity=String(Math.min(entry,1-exit));this.no.style.transform=reducedMotion?'translate(-50%,-50%)':`translate(-50%,-50%) scale(${.38+.62*entry+exit*.24})`;}
  if(!choosing&&!reject){const enter=snapshot.phase==='truth'?ease(p):1;this.truth.style.opacity=String(enter);this.truth.style.transform=reducedMotion?'none':`translateY(${(1-enter)*height*.085}px) scale(${1+.12*(1-enter)})`;}
 }
}
