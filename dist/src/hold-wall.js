const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const font='"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Noto Sans JP","Noto Sans KR","Noto Sans Arabic",sans-serif';
export const sceneFinished=(scene,elapsed,wallComplete=false)=>scene==='hold'?wallComplete===true:elapsed>=45;
export function packImprints(items,width,height,measure){
 const size=clamp(height*.14,58,150),line=size*.98,rows=Math.ceil(height/line),gap=size*.055,placed=[];let x=0,row=0,full=false;
 for(const item of items){const ink=Math.min(width,Math.max(1,measure(item.value,size)));if(x>0&&x+ink>width){row++;x=0;}if(row>=rows){full=true;break;}
  placed.push({...item,x,y:height-(row+1)*line,size,width:ink});x+=ink+gap;
  if(row===rows-1&&x>=width*.96)full=true;
 }
 return {placed,full,fill:full?1:Math.min(1,(row+x/Math.max(1,width))/rows)};
}
export class HoldWall{
 constructor(){this.reset();}
 reset(){this.key='';this.layout={placed:[],fill:0,full:false};this.fullAt=null;}
 get complete(){return this.fullAt!==null&&this.time-this.fullAt>1.35;}
 draw(ctx,{items,width,height,lang,time}){
  this.time=time;const key=[items.length,width,height,lang].join('|');
  if(key!==this.key){this.key=key;this.layout=packImprints(items,width,height,(text,size)=>{ctx.font=`500 ${size}px ${font}`;return ctx.measureText(text).width;});if(!this.layout.full)this.fullAt=null;}
  const {placed,fill,full}=this.layout;if(full&&this.fullAt===null&&placed.every(item=>time-item.at>=.65))this.fullAt=time;
  ctx.save();ctx.fillStyle='#111';ctx.textAlign='left';ctx.textBaseline='top';ctx.direction='ltr';
  for(const item of placed){const appear=ease((time-item.at)/.65);ctx.globalAlpha=(.14+fill*.075)*appear;ctx.font=`500 ${item.size}px ${font}`;ctx.fillText(item.value,item.x,item.y+(1-appear)*item.size*.22,item.width);}
  ctx.restore();return {fill,full,fade:full?ease((time-(this.fullAt??time))/.8):0};
 }
}
