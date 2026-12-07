import {sessionPhoneRelay,validatePhoneRelay} from './phone-relay.js?v=6.5.2';
// The old PeerJS TURN hosts have been retired. Public STUN alone cannot relay
// across restricted mobile NATs; use an exhibition's free TURN account instead.
export async function phoneIceConfig(overrides={}){
 const iceServers=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
 if(overrides.iceServers?.length)iceServers.push(...overrides.iceServers);
 return {iceServers,iceTransportPolicy:overrides.iceTransportPolicy==='relay'?'relay':'all'};
}
export async function phonePeerOptions(pairedRelay=null){
 let config=pairedRelay||sessionPhoneRelay()||{};
 if(!config.iceServers?.length)try{const response=await fetch(new URL('../assets/phone-ice.json',import.meta.url),{cache:'no-store',signal:AbortSignal.timeout(4000)});if(response.ok)config=await response.json();}catch{}
 let relay=null;try{relay=validatePhoneRelay({iceServers:config.iceServers?.filter(server=>(Array.isArray(server.urls)?server.urls:[server.urls]).some(url=>/^turns?:/.test(url)))});}catch{}
 return {config:await phoneIceConfig(config),relay};
}
