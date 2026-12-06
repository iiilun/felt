export const CURSOR_LENGTH=276.46;
export function drawHandCursor(cursor,hand,progress=0,highlight=false,dragging=false){
 cursor.hidden=!hand;if(!hand)return;
 cursor.style.transform=`translate(${hand.x-56}px,${hand.y-56}px)`;cursor.dataset.dwelling=String(highlight);cursor.dataset.dragging=String(dragging);
 const amount=Number.isFinite(progress)?Math.max(0,Math.min(1,progress)):0;
 for(const circle of cursor.querySelectorAll('.cursor-ring'))circle.style.strokeDashoffset=CURSOR_LENGTH*(1-amount);
}
