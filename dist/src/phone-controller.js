import {BreathPhoneView} from './breath-phone-view.js?v=6.5.4';
import {decodePhoneRelay} from './phone-relay.js?v=6.5.2';
import {PhoneClient} from './phone-client.js?v=6.5.2';
import {phonePeerOptions} from './phone-ice.js?v=6.5.2';
import {createFeltMark} from './felt-brand.js?v=6.0.0';
import {loadLibrary} from './phone-link.js?v=6.5.4';
import {MicrophoneBlow} from './blow-meter.js?v=6.4.2';
import {PhoneTilt} from './tilt-controller.js?v=6.4.2';
import {PlatformPhoneView} from './platform-phone-view.js?v=6.5.4';
import {phoneCopy} from './phone-copy.js?v=6.5.4';
import {holdPhoneCopy} from './hold-phone-copy.js?v=6.4.2';
const params=new URLSearchParams(location.hash.slice(1)),lang=Object.hasOwn(phoneCopy,params.get('l'))?params.get('l'):'en',isHold=params.get('s')==='hold',scene=isHold?'HOLD':'BREATHE',words={...phoneCopy[lang],...(isHold?holdPhoneCopy[lang]:{})},host=params.get('h'),token=params.get('k');
const button=document.getElementById('phone-connect'),status=document.getElementById('phone-status'),title=document.getElementById('phone-title'),canvas=document.getElementById('phone-platform'),wave=document.querySelector('.blow-ring');
const platform=isHold?new PlatformPhoneView(canvas):null,breath=isHold?null:new BreathPhoneView(wave);document.body.dataset.mode=isHold?'hold':'breathe';document.title='felt · '+scene;document.querySelector('meta[name=theme-color]').content=isHold?'#fafaf8':'#000000';document.documentElement.lang=lang==='zh'?'zh-Hant':lang;document.body.dir=lang==='ar'?'rtl':'ltr';document.getElementById('phone-brand').append(createFeltMark('compact'));title.textContent=words.ended;button.textContent=words.connect;status.textContent=host&&token?'':words.missing;button.disabled=!host||!token;document.body.dataset.screen=host&&token?'idle':'missing';
let client,sensor,timer,wakeLock,generation=0,seq=0;
function screen(state,message=''){document.body.dataset.screen=state;button.hidden=!['idle','error'].includes(state);title.hidden=state!=='ended';canvas.hidden=!isHold||!['connecting','live'].includes(state);wave.hidden=isHold||state!=='live';if(status.textContent!==message)status.textContent=message;}
function stop(){generation++;clearInterval(timer);sensor?.stop();sensor=null;try{client?.stop();wakeLock?.release();}catch{}client=null;wakeLock=null;breath?.reset();document.body.dataset.running='false';document.body.dataset.ready='false';document.body.style.setProperty('--blow','0');button.disabled=!host||!token;}
function fail(error){document.body.dataset.linkError=error?.type||error?.message||'connection-timeout';document.body.dataset.linkStage='error';stop();screen('error',error?.name==='NotAllowedError'?words.micDenied:error?.message==='orientation-unavailable'?words.unavailable:error?.type==='peer-unavailable'?words.expired:words.error);button.textContent=words.retry;}
screen(host&&token?'idle':'missing',host&&token?'':words.missing);
button.addEventListener('click',async()=>{
 stop();const run=generation;button.disabled=true;screen('connecting',words.connecting);document.body.dataset.linkError='';document.body.dataset.linkStage='sensor';
 const device=isHold?new PhoneTilt():new MicrophoneBlow();sensor=device;
 try{
  // Sensor permission is requested synchronously from this tap on iOS.
  const start=device.start();const [,Peer,options]=await Promise.all([start,loadLibrary('peerjs.min.js','Peer'),phonePeerOptions(decodePhoneRelay(params.get('r')))]);if(run!==generation){device.stop();return;}
  client=new PhoneClient({
   onStatus:stage=>{document.body.dataset.linkStage=stage;},
   onOpen:()=>{if(run!==generation)return;screen('live',words.calibrate);navigator.wakeLock?.request('screen').then(lock=>{if(run===generation)wakeLock=lock;else lock.release();}).catch(()=>{});
    timer=setInterval(()=>{if(run!==generation)return;try{const sample=device.sample();document.body.dataset.ready=String(sample.ready);const message=sample.ready?'':words.calibrate;if(status.textContent!==message)status.textContent=message;breath?.setPower(sample.power||0);client?.send(isHold?{type:'tilt',seq:++seq,x:sample.x,z:sample.z,ready:sample.ready}:{type:'breath',seq:++seq,power:sample.power,ready:sample.ready});}catch(e){fail(e);}},isHold?33:50);
   },
   onData:data=>{if(run!==generation)return;if(isHold&&data?.type==='platform')platform.receive(data);if(data?.type==='phase'){document.body.dataset.running=String(data.value==='running');if(['ended','result'].includes(data.value)){stop();title.textContent=words.ended;screen('ended');}}},
   onError:error=>{if(run===generation)fail(error);}
  });
  client.start(Peer,options,host,{protocol:isHold?'felt-tilt-v1':'felt-blow-v1',token});
 }catch(error){if(run===generation)fail(error);}
});
function paint(now){if(!document.hidden&&['connecting','live'].includes(document.body.dataset.screen)){platform?.draw(now);breath?.draw(now);}requestAnimationFrame(paint);}requestAnimationFrame(paint);
window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden&&sensor){stop();screen('idle',words.reconnect);button.textContent=words.connect;}});
