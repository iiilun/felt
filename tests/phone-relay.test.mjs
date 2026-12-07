import test from 'node:test';import assert from 'node:assert/strict';
import {validatePhoneRelay,encodePhoneRelay,decodePhoneRelay,probePhoneRelay} from '../dist/src/phone-relay.js';
import {phonePeerOptions,phoneIceConfig} from '../dist/src/phone-ice.js';
import {controllerUrl} from '../dist/src/phone-link.js';
const config={iceServers:[{urls:['turn:relay.example.test:3478','turn:relay.example.test:3478?transport=tcp'],username:'exhibition',credential:'client-only-credential'}]};
test('exhibition TURN settings travel only in the pairing fragment and preserve the provider configuration',()=>{
 const url=new URL(controllerUrl('peer','token','zh','https://example.test/felt/controller.html','hold',config));assert.deepEqual([...url.searchParams],[['v','6.5.3']]);assert.ok(!url.pathname.includes('credential'));assert.deepEqual(decodePhoneRelay(new URLSearchParams(url.hash.slice(1)).get('r')),config);assert.deepEqual(decodePhoneRelay(encodePhoneRelay(config)),config);
});
test('invalid relay payloads cannot become arbitrary fetch destinations or leak provider API keys',()=>{
 for(const value of [null,{},'invalid',{iceServers:[]},{iceServers:[{urls:'https://example.test?apiKey=secret',username:'a',credential:'b'}]},{iceServers:[{urls:'turn:example.test:3478',username:'a'}]}])assert.throws(()=>validatePhoneRelay(value));for(const encoded of ['broken','a'.repeat(2401),btoa('{"apiKey":"private"}')])assert.equal(decodePhoneRelay(encoded),null);
});
test('paired TURN credentials are used by both endpoints without fetching or storing the account secret',async()=>{
 const options=await phonePeerOptions(config);assert.deepEqual(options.relay,config);for(const server of config.iceServers)assert.ok(options.config.iceServers.includes(server));const defaults=await phoneIceConfig();assert.ok(defaults.iceServers.every(s=>(Array.isArray(s.urls)?s.urls:[s.urls]).every(u=>u.startsWith('stun:'))));
});
test('the setup check forces relay on both ends and waits for received application data',async()=>{
 const peers=[];class PC{constructor(options){assert.equal(options.iceTransportPolicy,'relay');peers.push(this);this.options=options;}createDataChannel(){return this.channel={send:value=>peers[1].remote.onmessage({data:value}),close(){}};}async createOffer(){return {type:'offer'};}async createAnswer(){return {type:'answer'};}async setLocalDescription(value){this.localDescription=value;}async setRemoteDescription(value){this.remoteDescription=value;if(value.type==='answer'){peers[1].remote={close(){}};peers[1].ondatachannel({channel:peers[1].remote});this.channel.onopen();}}close(){this.closed=true;}}
 assert.equal(await probePhoneRelay(config,{PeerConnection:PC}),true);assert.ok(peers.every(p=>p.closed));
});
test('failed relay negotiation closes both endpoints and never reports success',async()=>{
 const peers=[];class PC{constructor(){peers.push(this);}createDataChannel(){return {close(){}};}async createOffer(){throw Error('unavailable');}close(){this.closed=true;}}
 await assert.rejects(probePhoneRelay(config,{PeerConnection:PC}),/unavailable/);assert.ok(peers.every(p=>p.closed));
});
