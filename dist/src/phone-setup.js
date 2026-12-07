import {PHONE_RELAY_SESSION,validatePhoneRelay,probePhoneRelay} from './phone-relay.js?v=6.5.2';
const form=document.getElementById('relay-form'),button=document.getElementById('test'),status=document.getElementById('status');
form.addEventListener('submit',async event=>{
 event.preventDefault();button.disabled=true;status.textContent='正在測試中繼連線…';
 try{
  const config=validatePhoneRelay({iceServers:[{urls:document.getElementById('urls').value.trim().split(/\s+/),username:document.getElementById('username').value.trim(),credential:document.getElementById('credential').value.trim()}]});
  await probePhoneRelay(config);sessionStorage.setItem(PHONE_RELAY_SESSION,JSON.stringify(config));status.textContent='中繼資料傳輸成功，已套用。請在這個分頁回到作品，再掃描新的 QR CODE。';
 }catch(error){status.textContent=error.message==='invalid-relay'?'請檢查 TURN 網址、連線帳號與憑證格式。':'尚未打通中繼連線。請確認服務憑證、免費額度與服務支援的連接埠，再重試。';}
 finally{button.disabled=false;}
});
