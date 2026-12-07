import test from 'node:test';import assert from 'node:assert/strict';
import {PhoneClient} from '../dist/src/phone-client.js';
class Events{constructor(){this.handlers={};}on(n,f){(this.handlers[n]??=[]).push(f);return this;}emit(n,v){for(const f of this.handlers[n]||[])f(v);}}
class Connection extends Events{constructor(){super();this.messages=[];this.bufferSize=0;}send(m){this.messages.push(m);}close(){this.open=false;this.closed=true;this.emit('close');}}
class Peer extends Events{constructor(){super();this.connections=[];}connect(host,options){this.request={host,options};const c=new Connection();this.connections.push(c);return c;}destroy(){this.destroyed=true;}}
test('data connection gets its own deadline after signaling and can retry a failed channel without sensor restart',t=>{
 t.mock.timers.enable({apis:['setTimeout']});const states=[],errors=[],client=new PhoneClient({onStatus:s=>states.push(s),onError:e=>errors.push(e.type)});client.start(Peer,{},'host',{protocol:'felt-tilt-v1',token:'test'});const peer=client.peer;
 t.mock.timers.tick(19000);peer.emit('open');assert.equal(peer.request.options.serialization,'json');t.mock.timers.tick(34000);assert.deepEqual(errors,[]);t.mock.timers.tick(1000);assert.equal(states.at(-1),'retrying');peer.emit('error',{type:'webrtc'});assert.deepEqual(errors,[]);assert.equal(peer.connections[0].closed,true);t.mock.timers.tick(1200);assert.equal(peer.connections.length,2);peer.connections[0].emit('error',{type:'stale'});assert.deepEqual(errors,[]);t.mock.timers.tick(35000);assert.deepEqual(errors,['data-timeout']);assert.equal(peer.destroyed,true);client.stop();
});
test('only the current connection sends and receives; stopped session callbacks cannot reclaim control',()=>{
 const packets=[],errors=[],client=new PhoneClient({onData:m=>packets.push(m),onError:e=>errors.push(e.type)});client.start(Peer,{},'host',{token:'test'});const peer=client.peer;peer.emit('open');const conn=client.connection;conn.open=true;conn.emit('open');peer.emit('error',{type:'network'});assert.deepEqual(errors,[]);assert.equal(client.send({seq:1}),true);conn.bufferSize=3;assert.equal(client.send({seq:2}),false);conn.emit('data','live');client.stop();conn.emit('data','late');conn.emit('error',{type:'late'});peer.emit('open');assert.deepEqual(packets,['live']);assert.deepEqual(errors,[]);assert.equal(peer.connections.length,1);
});
test('expired QR and signaling failures terminate clearly instead of waiting on a stale data connection',()=>{
 const errors=[],client=new PhoneClient({onError:e=>errors.push(e.type)});client.start(Peer,{},'old-host',{});const peer=client.peer;peer.emit('open');peer.emit('error',{type:'peer-unavailable'});assert.deepEqual(errors,['peer-unavailable']);assert.equal(peer.destroyed,true);
});
