'use strict';
(()=>{
 let installEvent=null,offlineReady=false,swFailed=false,registration=null,requestedUpdate=false;
 const $m=id=>document.getElementById(id);
 const tr=(zh,en,th)=>L10N.choose(zh,en,th);
 function render(){
  const el=$m('bleCapability');const supported=isSecureContext&&!!navigator.bluetooth;
  el.classList.toggle('capable',supported);
  el.textContent=supported?tr('此瀏覽器提供 BLE 介面；仍須實際連線 Kit 確認。','This browser exposes BLE; actual Kit connection must be tested.','เบราว์เซอร์รองรับ BLE แต่ต้องทดสอบการเชื่อมต่อ Kit จริง'):tr('此瀏覽器不支援 Web Bluetooth 或非安全連線。無法監測 Kit；請勿將本頁當作照護警報。可使用分析、設定與客服。Android 請改用 HTTPS Chrome；iPhone 需原生 BLE APP。','Web Bluetooth unavailable or insecure connection. Kit monitoring is not available; do not rely on this page for alerts. Analysis, settings and support remain available. Use HTTPS Chrome on Android; iPhone requires a native BLE app.','ไม่รองรับ Web Bluetooth หรือการเชื่อมต่อไม่ปลอดภัย ไม่สามารถติดตาม Kit ได้ ห้ามใช้หน้านี้แทนการแจ้งเตือน ยังใช้การวิเคราะห์ ตั้งค่า และช่วยเหลือได้ Android ใช้ Chrome ผ่าน HTTPS ส่วน iPhone ต้องใช้แอป BLE แบบเนทีฟ');
  const stand=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  $m('pwaInstall').hidden=!installEvent||stand;
  $m('pwaState').textContent=(stand?tr('已在獨立 APP 視窗開啟。','Opened in standalone app.','เปิดในหน้าต่างแอปแล้ว'):tr('手機網頁版，可依下方說明安裝。','Mobile web app; see installation instructions.','เว็บแอปมือถือ ดูวิธีติดตั้งด้านล่าง'))+' '+(offlineReady?tr('基本頁面已離線快取。','Basic pages cached for offline use.','บันทึกหน้าพื้นฐานเพื่อใช้แบบออฟไลน์แล้ว'):swFailed?tr('離線快取尚未建立，請保持網路連線。','Offline cache unavailable; stay online.','ยังไม่มีแคชออฟไลน์ โปรดเชื่อมต่ออินเทอร์เน็ต'):tr('離線快取準備中。','Preparing offline cache.','กำลังเตรียมแคชออฟไลน์'));
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;if($m('pwaInstall'))render()});
 window.addEventListener('appinstalled',()=>{installEvent=null;render()});
 document.addEventListener('DOMContentLoaded',async()=>{
  $m('pwaInstall').onclick=async()=>{if(!installEvent)return;const ev=installEvent;installEvent=null;try{await ev.prompt();await ev.userChoice;}finally{render()}};
  $m('pwaUpdate').onclick=async()=>{const msg=$m('pwaUpdateStatus');try{
    if(!registration)throw Error('此瀏覽器未啟用離線更新，請連網後重新開啟網頁。');
    if(registration.waiting){const response=await W.api('/api/state');const state=await response.json();
      if(!state.locked||!state.storage_ok||state.scan_busy||state.people.some(p=>p.desired||p.busy))throw Error('請先中斷所有 Kit 並關閉其他照護中心視窗，再更新。');
      requestedUpdate=true;registration.waiting.postMessage({type:'FUBURG_ACTIVATE_UPDATE'});msg.textContent='正在切換新版；照護資料不會清除。';return;}
    await registration.update();msg.textContent=registration.waiting?'新版已下載，請再按一次檢查更新。':registration.installing?'正在下載更新，完成後再按一次。':'目前沒有待安裝的更新。';
  }catch(e){msg.textContent=e.message;}};
  if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(requestedUpdate)location.reload();});
  $m('mobileSupport').onclick=()=>$m('supportOpen').click();
  document.addEventListener('fuburg-language',render);render();
  if('serviceWorker' in navigator&&isSecureContext){try{registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});await navigator.serviceWorker.ready;offlineReady=true;}catch{swFailed=true;}}else swFailed=true;
  render();
 });
})();
