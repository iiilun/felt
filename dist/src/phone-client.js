// Own one PeerJS session and discard late callbacks from previous attempts.
// Sensor permission/startup stays in the original button handler on iOS.
export class PhoneClient{
 constructor({onStatus=()=>{},onOpen=()=>{},onData=()=>{},onError=()=>{}}={}){Object.assign(this,{onStatus,onOpen,onData,onError});this.generation=0;}
 start(Peer,options,host,metadata){
  this.stop();const run=this.generation;this.host=host;this.metadata=metadata;this.attempts=0;this.connected=false;this.onStatus('peer');
  const active=()=>run===this.generation;
  try{this.peer=new Peer({config:options.config});}catch(error){this.fail(error);return;}
  this.timeout=setTimeout(()=>{if(active())this.fail({type:'signaling-timeout'});},20000);
  this.peer.on('open',()=>{if(!active()||this.connection||this.retryTimer)return;clearTimeout(this.timeout);this.connect(run);});
  this.peer.on('error',error=>{if(!active()||error.type==='network'&&this.connection?.open)return;if(error.type==='webrtc'&&(this.connection||this.retryTimer)){if(this.connection)this.retry(run,error);}else this.fail(error);});
  this.peer.on('disconnected',()=>{if(!active()||this.connection?.open)return;this.fail({type:'network'});});
 }
 connect(run){
  if(run!==this.generation)return;this.attempts++;this.onStatus('data');
  let conn;try{conn=this.peer.connect(this.host,{serialization:'json',metadata:this.metadata});}catch(error){this.fail(error);return;}
  this.connection=conn;const active=()=>run===this.generation&&this.connection===conn;
  this.timeout=setTimeout(()=>{if(active())this.retry(run,{type:'data-timeout'});},35000);
  conn.on('open',()=>{if(!active())return;clearTimeout(this.timeout);this.connected=true;this.onStatus('connected');this.onOpen();});
  conn.on('data',data=>{if(active())this.onData(data);});
  conn.on('error',error=>{if(active())this.retry(run,error);});
  conn.on('close',()=>{if(active())this.retry(run,{type:'connection-closed'});});
 }
 retry(run,error){
  if(run!==this.generation)return;
  const wasOpen=this.connected;clearTimeout(this.timeout);const old=this.connection;this.connection=null;try{old?.close();}catch{}
  // Give a failed ICE negotiation one fresh channel. Never restart microphone
  // permission from a timer, and never keep sending on a closed data channel.
  if(!wasOpen&&this.attempts<2&&!this.peer?.disconnected&&!this.peer?.destroyed){this.onStatus('retrying');this.retryTimer=setTimeout(()=>{this.retryTimer=null;this.connect(run);},1200);}
  else this.fail(error);
 }
 send(message){const conn=this.connection;if(!conn?.open||conn.bufferSize>=3)return false;conn.send(message);return true;}
 fail(error){this.stop();this.onError(error);}
 stop(){this.generation++;clearTimeout(this.timeout);clearTimeout(this.retryTimer);this.retryTimer=null;const conn=this.connection,peer=this.peer;this.connection=null;this.peer=null;try{conn?.close();}catch{}try{peer?.destroy();}catch{}}
}
