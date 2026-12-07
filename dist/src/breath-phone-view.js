const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// A continuous waveform rather than an on/off pulse: breath controls amplitude,
// onset and release are damped, and phase never resets between sensor packets.
export class BreathPhoneView{
 constructor(root){this.root=root;this.wave=root.querySelector('.breath-wave');this.echo=root.querySelector('.breath-echo');this.target=0;this.power=0;this.phase=0;this.last=0;this.reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;}
 setPower(value){this.target=Number.isFinite(value)?clamp(value,0,1):0;}
 reset(){this.target=0;this.power=0;}
 draw(now){
  const dt=this.last?clamp((now-this.last)/1000,0,.05):0;this.last=now;this.power+=(this.target-this.power)*(1-Math.exp(-dt/(this.target>this.power?.10:.30)));this.phase+=dt*(1.8+this.power*4.6);
  const path=(offset,scale)=>{const points=[],amplitude=this.reduced?this.power*13:2+this.power*48;for(let i=0;i<=96;i++){const u=i/96,x=16+u*288,envelope=Math.sin(u*Math.PI)**1.5,y=160+Math.sin(u*Math.PI*6-this.phase+offset)*amplitude*envelope*scale;points.push((i?'L':'M')+x.toFixed(2)+','+y.toFixed(2));}return points.join(' ');};
  this.wave.setAttribute('d',path(0,1));this.echo.setAttribute('d',path(.9,.6));this.root.style.setProperty('--breath-energy',this.power.toFixed(3));
 }
}
