export const PHONE_RELAY_SESSION='felt.phone-relay.v1';
// These are browser TURN credentials, never a provider API key or account login.
export function validatePhoneRelay(value){
 const servers=value?.iceServers;
 if(!Array.isArray(servers)||!servers.length||servers.length>8)throw Error('invalid-relay');
 const iceServers=servers.map(server=>{
  const urls=Array.isArray(server.urls)?server.urls:[server.urls];
  if(!urls.length||urls.length>8||urls.some(url=>typeof url!=='string'||!/^turns?:[a-z0-9.-]+(?::\d{1,5})?(?:\?transport=(?:udp|tcp))?$/i.test(url)))throw Error('invalid-relay');
  if(typeof server.username!=='string'||!server.username||typeof server.credential!=='string'||!server.credential)throw Error('invalid-relay');
  return {urls,username:server.username,credential:server.credential};
 });
 const result={iceServers};if(JSON.stringify(result).length>1600)throw Error('relay-too-large');return result;
}
export function encodePhoneRelay(value){const bytes=new TextEncoder().encode(JSON.stringify(validatePhoneRelay(value)));return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
export function decodePhoneRelay(value){if(!value)return null;try{if(value.length>2400)return null;return validatePhoneRelay(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))));}catch{return null;}}
export function sessionPhoneRelay(){try{return validatePhoneRelay(JSON.parse(sessionStorage.getItem(PHONE_RELAY_SESSION)));}catch{return null;}}
// Test actual data across two relay-only endpoints, not merely a successful
// signaling ID or a STUN address. Neither candidate addresses nor secrets leave UI.
export async function probePhoneRelay(config,{timeout=30000,PeerConnection=globalThis.RTCPeerConnection}={}){
 const {iceServers}=validatePhoneRelay(config),a=new PeerConnection({iceServers,iceTransportPolicy:'relay'}),b=new PeerConnection({iceServers,iceTransportPolicy:'relay'}),pendingA=[],pendingB=[];
 let timer,channel,remote;
 const relay=(target,pending)=>({candidate})=>{if(!candidate)return;if(target.remoteDescription)target.addIceCandidate(candidate).catch(()=>{});else pending.push(candidate);};
 a.onicecandidate=relay(b,pendingB);b.onicecandidate=relay(a,pendingA);
 try{
  const received=new Promise((resolve,reject)=>{timer=setTimeout(()=>reject(Error('relay-unavailable')),timeout);b.ondatachannel=event=>{remote=event.channel;remote.onmessage=event=>{if(event.data==='felt-relay-check')resolve(true);};};channel=a.createDataChannel('felt-relay-check');channel.onopen=()=>channel.send('felt-relay-check');channel.onerror=()=>reject(Error('relay-unavailable'));});
  // Start the rejection handler before negotiation so no timeout can go unhandled.
  const negotiate=async()=>{await a.setLocalDescription(await a.createOffer());await b.setRemoteDescription(a.localDescription);for(const c of pendingB.splice(0))await b.addIceCandidate(c);await b.setLocalDescription(await b.createAnswer());await a.setRemoteDescription(b.localDescription);for(const c of pendingA.splice(0))await a.addIceCandidate(c);};
  await Promise.all([negotiate(),received]);return true;
 }finally{clearTimeout(timer);try{channel?.close();remote?.close();}catch{}a.close();b.close();}
}
