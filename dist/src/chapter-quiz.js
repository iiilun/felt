import {locales} from './i18n.js?v=5.18.1';
export const QUIZ_TIMING=Object.freeze({reject:1.2,reveal:.9,read:6.5,exit:.7});
export const QUIZ_DURATION=Object.values(QUIZ_TIMING).reduce((a,b)=>a+b,0);
export const quizCopy={
 en:{no:'NO',hint:'HOLD AN OPEN HAND OVER A CIRCLE · 3 SEC',under:'ALL THREE WERE BELOW THE REAL FIGURE.',real:'THE REAL FIGURE',guess:'YOUR ESTIMATE',generic:'How large do you think this figure is?',shelter:'Between 2000 and 2019, how many people died from heat worldwide each year, on average?',hold:'In 2023, how many women worldwide were outside the labour force because of care responsibilities?',space:'According to UN-Habitat’s 2026 report, up to how many people lack adequate housing worldwide?',thirst:'In 2019, how many diarrhoeal deaths worldwide were attributable to unsafe drinking water?',breathe:'In 2019, how many premature deaths worldwide were attributable to air pollution?'},
 zh:{no:'不',hint:'張開手掌，停留在圓內 3 秒選擇',under:'三個選項，都低於真實數據。',real:'真實數據',guess:'你的估計',generic:'你認為，這個數字有多大？',shelter:'2000–2019 年間，全球平均每年有多少人因高溫死亡？',hold:'2023 年，全球有多少女性因照顧責任未參與勞動市場？',space:'依聯合國人居署 2026 年報告，全球缺乏適足住房的人口最高估計達多少？',thirst:'2019 年，全球有多少腹瀉死亡歸因於不安全飲水？',breathe:'2019 年，全球有多少人因空氣污染而過早死亡？'},
 es:{no:'NO',hint:'MANTÉN UNA MANO ABIERTA SOBRE UN CÍRCULO · 3 S',under:'LAS TRES OPCIONES QUEDABAN POR DEBAJO DE LA CIFRA REAL.',real:'LA CIFRA REAL',guess:'TU ESTIMACIÓN',generic:'¿Qué magnitud crees que tiene esta cifra?',shelter:'Entre 2000 y 2019, ¿cuántas personas murieron por calor cada año en el mundo, en promedio?',hold:'En 2023, ¿cuántas mujeres estaban fuera de la fuerza laboral por responsabilidades de cuidado en el mundo?',space:'Según el informe de ONU-Hábitat de 2026, ¿hasta cuántas personas carecen de vivienda adecuada en el mundo?',thirst:'En 2019, ¿cuántas muertes por diarrea fueron atribuibles al agua potable no segura en el mundo?',breathe:'En 2019, ¿cuántas muertes prematuras fueron atribuibles a la contaminación del aire en el mundo?'},
 fr:{no:'NON',hint:'GARDEZ UNE MAIN OUVERTE SUR UN CERCLE · 3 S',under:'LES TROIS CHOIX SOUS-ESTIMAIENT LA RÉALITÉ.',real:'LE CHIFFRE RÉEL',guess:'VOTRE ESTIMATION',generic:'Quelle est, selon vous, l’ampleur de ce chiffre ?',shelter:'Entre 2000 et 2019, combien de personnes mouraient de la chaleur chaque année dans le monde, en moyenne ?',hold:'En 2023, combien de femmes étaient hors du marché du travail en raison de leurs responsabilités de soin dans le monde ?',space:'Selon le rapport 2026 d’ONU-Habitat, jusqu’à combien de personnes sont privées d’un logement adéquat dans le monde ?',thirst:'En 2019, combien de décès diarrhéiques étaient attribuables à une eau de boisson non sûre dans le monde ?',breathe:'En 2019, combien de décès prématurés étaient attribuables à la pollution de l’air dans le monde ?'},
 ja:{no:'違う',hint:'円の上で手を開き、3秒間止めて選択',under:'3つの選択肢は、すべて実際の数字を下回っています。',real:'実際の数字',guess:'あなたの予想',generic:'この数字は、どれほど大きいと思いますか？',shelter:'2000〜2019年、世界で暑熱により亡くなった人は、年間平均で何人でしょうか？',hold:'2023年、ケア責任を理由に労働力人口に含まれなかった女性は世界で何人でしょうか？',space:'国連ハビタットの2026年報告によると、適切な住宅を持たない人は世界で最大何人でしょうか？',thirst:'2019年、安全でない飲料水に起因する下痢性疾患の死者は世界で何人でしょうか？',breathe:'2019年、大気汚染に起因する早期死亡者は世界で何人でしょうか？'},
 ko:{no:'아니요',hint:'원을 향해 손을 펴고 3초간 머무르세요',under:'세 선택지 모두 실제 수치보다 낮았습니다.',real:'실제 수치',guess:'당신의 추정',generic:'이 수치는 얼마나 클까요?',shelter:'2000~2019년, 전 세계에서 열로 사망한 사람은 연평균 몇 명일까요?',hold:'2023년, 돌봄 책임 때문에 노동시장에 참여하지 않은 여성은 전 세계 몇 명일까요?',space:'UN-Habitat의 2026년 보고서에 따르면, 적정 주거가 없는 인구는 전 세계 최대 몇 명일까요?',thirst:'2019년, 안전하지 않은 식수로 인한 설사 사망자는 전 세계 몇 명일까요?',breathe:'2019년, 대기오염으로 인한 조기 사망자는 전 세계 몇 명일까요?'},
 ar:{no:'لا',hint:'ثبّت يداً مفتوحة فوق دائرة لمدة ٣ ثوانٍ',under:'الخيارات الثلاثة جميعها أقل من الرقم الحقيقي.',real:'الرقم الحقيقي',guess:'تقديرك',generic:'ما حجم هذا الرقم في رأيك؟',shelter:'بين عامي 2000 و2019، كم شخصاً توفي بسبب الحر سنوياً في العالم في المتوسط؟',hold:'في عام 2023، كم امرأة في العالم كانت خارج القوى العاملة بسبب مسؤوليات الرعاية؟',space:'وفق تقرير موئل الأمم المتحدة لعام 2026، ما الحد الأعلى لعدد الأشخاص الذين يفتقرون إلى سكن ملائم عالمياً؟',thirst:'في عام 2019، كم وفاة بالإسهال في العالم نُسبت إلى مياه الشرب غير المأمونة؟',breathe:'في عام 2019، كم وفاة مبكرة في العالم نُسبت إلى تلوث الهواء؟'}
};
const specifications={
 shelter:{id:'shelter-world-heat-mortality-2000-2019',values:[5000,20000,80000]},
 hold:{id:'hold-world-women-excluded-2023',values:[10000000,50000000,100000000]},
 space:{id:'space-world-inadequate-housing-2026-report',values:[100000000,300000000,700000000]},
 thirst:{id:'thirst-world-drinking-water-deaths-2019',values:[5000,30000,90000]},
 breathe:{id:'breathe-world-air-deaths-2019',values:[100000,500000,1000000]}
};
// Keep the magnitude selected by the answer for every estimate and reveal.
// Formatting each number compactly on its own silently changes K/M/B or 萬/億.
export function quizNumberScale(truth,language='en'){
 const locale=locales[language]||locales.en,compact=new Intl.NumberFormat(locale,{notation:'compact',maximumFractionDigits:8}),parts=compact.formatToParts(truth),token=parts.find(p=>p.type==='compact')?.value;
 let divisor=1;
 if(token)for(let exponent=1;exponent<=15;exponent++)if(compact.formatToParts(10**exponent).some(p=>p.type==='compact'&&p.value===token)){divisor=10**exponent;break;}
 const first=parts.findIndex(p=>p.type==='integer'),last=parts.findLastIndex(p=>['integer','group','decimal','fraction'].includes(p.type)),prefix=parts.slice(0,first).map(p=>p.value).join(''),suffix=parts.slice(last+1).map(p=>p.value).join('');
 const number=new Intl.NumberFormat(locale,{maximumFractionDigits:8});
 return {divisor,prefix,suffix,format:value=>prefix+number.format(value/divisor)+suffix};
}
export function createChapterQuiz(fact,scene,language='en'){
 const spec=specifications[scene],truth=fact?.rawValue??fact?.value;if(!spec||!Number.isFinite(truth)||truth<=0)return null;
 const copy=quizCopy[language]||quizCopy.en,values=spec.id===fact.id&&spec.values.every(v=>v<truth*.25)?spec.values:[.02,.07,.18].map(f=>truth*f);
 const format=quizNumberScale(truth,language);
 const unit=typeof fact.unit==='object'?fact.unit[language]||fact.unit.en:fact.unit||'';
 return {question:spec.id===fact.id?copy[scene]:copy.generic,detail:spec.id===fact.id?'':fact.label,unit,truth,answerLabel:format.format(truth),scale:{divisor:format.divisor,prefix:format.prefix,suffix:format.suffix},fact,copy,options:values.map((value,index)=>({id:'quiz:'+index,value,label:format.format(value)}))};
}
export function quizPhase(elapsed){const t=QUIZ_TIMING;if(elapsed<t.reject)return {phase:'reject',phaseElapsed:elapsed,phaseProgress:elapsed/t.reject};if(elapsed<t.reject+t.reveal)return {phase:'truth',phaseElapsed:elapsed-t.reject,phaseProgress:(elapsed-t.reject)/t.reveal};if(elapsed<QUIZ_DURATION-t.exit)return {phase:'truth-hold',phaseElapsed:elapsed-t.reject-t.reveal,phaseProgress:(elapsed-t.reject-t.reveal)/t.read};return {phase:'truth-exit',phaseElapsed:Math.max(0,elapsed-QUIZ_DURATION+t.exit),phaseProgress:Math.min(1,(elapsed-QUIZ_DURATION+t.exit)/t.exit)};}
// Only one palm owns a dwell. Brief gesture noise/loss pauses progress instead
// of restarting it; another hand cannot finish the original hand's selection.
export class QuizDwell{
 constructor(){this.reset();}
 reset(){this.active=null;this.committed=false;}
 update(dt,hands,targets){
  const step=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),inside=(h,t,pad=0)=>h&&Number.isFinite(h.x)&&Number.isFinite(h.y)&&Math.hypot(h.x-t.x,h.y-t.y)<=t.radius+pad,eligible=h=>h&&h.id!=null&&h.present!==false&&h.observed!==false&&!h.fist&&!h.pinch&&(h.open??0)>.55;
  if(this.committed)return {selected:null,hand:null,progress:1,index:null};
  if(this.active){const hand=hands.find(h=>h.id===this.active.id),target=targets[this.active.index];
   if(target&&eligible(hand)&&inside(hand,target,16)){this.active.lost=0;this.active.elapsed+=step;}
   else{this.active.lost+=step;if(this.active.lost>.24||hand&&target&&!inside(hand,target,28))this.active=null;}
  }
  if(!this.active)for(let index=0;index<targets.length;index++){const hand=hands.find(h=>eligible(h)&&inside(h,targets[index]));if(hand){this.active={id:hand.id,index,elapsed:0,lost:0};break;}}
  if(!this.active)return {selected:null,hand:hands[0]||null,progress:0,index:null};
  const progress=Math.min(1,this.active.elapsed/3),index=this.active.index,hand=hands.find(h=>h.id===this.active.id)||null;let selected=null;
  if(progress>=1){this.committed=true;selected=index;}
  return {selected,hand,progress,index};
 }
}
