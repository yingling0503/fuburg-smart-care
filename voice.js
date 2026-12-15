'use strict';
// UI alert state machine: duplicate frames do not re-announce; pending is latched by receiver.
function advanceVoice(previous,s,now,interval){
 const p=previous||{}, live=!!(s&&s.live&&s.latest), session=s?.session||s?.device_id||null;
 if(!live){
  if(s&&s.desired===false)return {next:{...p,live:false,offlineAt:null,manual:true},message:null,level:0};
  const active=!!(p.live||s?.desired||p.offlineAt!=null), due=!!(s?.pending||p.due), first=active&&p.offlineAt==null, repeat=active&&!first&&now-p.offlineAt>=60000;
  return {next:{...p,live:false,offlineAt:first||repeat?now:p.offlineAt,manual:false,due},message:first||repeat?'監測中斷，請檢查設備連線。'+(due&&s?.desired?'先前仍有待更換警報。':'' ):null,level:repeat?2:0};
 }
 const count=s.latest.count,due=!!s.pending||count>=s.threshold,same=p.session===session;
 let step=same&&p.due&&due?(p.step||0):0, at=same&&p.due&&due?p.at:now, message=null;
 if(due){
  if(!same||!p.due||!p.live||count>p.count){message='要換尿布了，請幫我換尿布。';at=now;}
  else if(now-at>=interval){step=Math.min(4,step+1);message='要換尿布了，請幫我換尿布。';at=now;}
 }else if(count>0&&(!same||!p.live||count>p.count)){
  message=count===1?'尿濕第一次。':count===2?'尿濕第二次。':`已偵測尿濕${count}次。`;
 }
 if(s.desired&&p.offlineAt!=null&&!p.manual)message='設備已重新連線，恢復監測。'+(message||'');
 if(!message&&s.low_battery&&!p.lowBattery)message='設備電量偏低，請檢查設備。';
 const codes=(s.analytics?.alerts||[]).map(a=>a.code); const fresh=(s.analytics?.alerts||[]).find(a=>!(p.codes||[]).includes(a.code));
 if(fresh&&!message)message=fresh.title+'，請查看智慧異常提醒。';
 return {next:{session,live:true,count,due,step,at,offlineAt:null,lowBattery:!!s.low_battery,codes:fresh&&message&&!message.includes(fresh.title)?(p.codes||[]):codes},message,level:step};
}
function localAnswer(q,s){
 const t=q.toLowerCase().replace(/\s/g,''); const p=s?.live?s.latest:null;
 if(/發燒|發熱|體溫|生病|診斷|疾病/.test(t))return 'Kit 的 Ta／To 是感測溫度，不是人體體溫，不能判定發燒或診斷疾病。如有疑慮請用合適的體溫計確認並向醫護人員諮詢。';
 if(/reset|歸零|重置|更換|換尿/.test(t)&&!/門檻|幾次|設定/.test(t))return '工程測試時，確認是桌上測試設備，再點「完成更換・Reset 測試」並確認。等待畫面顯示 Reset 成功與計數歸零；若未確認，不要反覆送出命令。實際照護須先更換紙尿褲，本版尚未通過照護驗收。';
 if(/門檻|幾次|設定|靈敏/.test(t))return `在設備設定選擇 APP 更換提醒 1、2 或 3 次。目前 APP 門檻 ${s?.threshold??3} 次；這不改寫 Kit 的硬體門檻或靈敏度。`;
 if(/電量|電池|充電/.test(t))return p?`目前設備回傳電量 ${p.battery??'未知'}%。充電方式請依產品指南；此版尚未驗證充電功能。`:'目前沒有新鮮的設備資料，請先連線再查看電量。';
 if(/紅燈|警報|誤觸|一直響/.test(t))return 'Kit 紅燈可能自行熄滅，但不能代表已更換。APP 達門檻後保留警示，直到確認 Reset。裸露感應視窗可能受外部熱源影響；工程測試可朝下靜置觀察，不應自行忽略警報。';
 if(/連線|藍牙|找不到|搜尋|配對|斷線/.test(t))return '保持電腦接收服務開啟，喚醒 Kit 並放在一公尺內，先中斷其他手機與 Kit 的連線。首頁點搜尋 Kit，再選擇設備連線；不用在 Windows 手動配對。意外斷線時接收服務會自動嘗試原設備重連；若長時間失敗，請檢查 Kit、藍牙與距離。主動中斷則不自動重連。';
 if(/溫度|感應|尿濕|尿溼|測試/.test(t))return '工程測試可用手覆蓋感應視窗，利用溫度變化觸發。不要雙按 Kit；兩次至少相隔 120 秒且溫度回穩。這不是實際紙尿褲驗收。';
 if(/狀態|目前|序號|設備/.test(t))return p?`目前監測中，尿濕計數 ${p.count} 次，APP 門檻 ${s.threshold} 次，電量 ${p.battery??'未知'}%，${s.pending?'有待處理警示。':'未達更換門檻。'}`:'目前未取得即時資料；不能判定尿濕狀態，請確認連線。';
 if(/聲音|語音|音量|喇叭/.test(t))return '設備設定中點啟用語音提醒，再試聽；可調整起始音量與逾時提醒間隔。本版僅用本機中文語音，網頁關閉或休眠可能中斷播報。';
 if(/ai|學習|七天|7天/.test(t))return '至少累積七天有效照護資料後才啟用初步個人化分析。工程測試不計入學習，可查看獨立模擬分析；研究模式以同時段有效監測資料演算，完整生成式 AI 尚未接入。';
 return '目前本機知識庫沒有足夠資訊回答這個問題。請換個方式詢問連線、Reset、尿濕提醒、電量或溫度，或聯繫富堡客服。';
}
if(typeof module!=='undefined')module.exports={advanceVoice,localAnswer};
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
 const v=id=>document.getElementById(id), synth=window.speechSynthesis;
 let cfg=null,activated=false,prev=null,lastState=null,recognizer=null,alertSpeaking=false,voiceGeneration=0,saving=false,localError='',ready=false;
 const perPerson=new Map(),queue=new Map();let currentAlert=null;
 const clearMulti=()=>{perPerson.clear();queue.clear();currentAlert=null;};
 const localVoice=()=>{const vs=synth?.getVoices()||[],l=L10N.lang,rx=l==='zh'?/^zh[-_](TW|Hant)(?:[-_]|$)/i:l==='th'?/^th(?:[-_]|$)/i:/^en(?:[-_]|$)/i;return vs.find(x=>x.localService&&x.lang.toLowerCase()===L10N.locale.toLowerCase())||vs.find(x=>x.localService&&rx.test(x.lang));};
 let audio=null,nativeStatus='idle',nativeCheck=null,nativeController=null,nativeSource=null;
 const onLocalWindows=()=>location.protocol==='http:'&&location.hostname==='127.0.0.1'&&location.port==='8766';
 function unlockTone(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio??=new A();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
 function tone(volume){if(!audio||audio.state!=='running')return false;try{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=740;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(Math.min(.15,volume*.15),t+.025);g.gain.setValueAtTime(Math.min(.15,volume*.15),t+.20);g.gain.linearRampToValueAtTime(0,t+.26);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.28);return true;}catch{return false;}}
 const tr=(zh,en,th)=>L10N.choose(zh,en,th);
 const noVoice=()=>tr('所選語言無可用語音；泰文可匯入離線音檔，請試聽。','No voice for this language; Thai can use an imported offline voice pack. Test playback.','ไม่มีเสียงสำหรับภาษานี้ สามารถนำเข้าชุดเสียงไทยออฟไลน์และทดสอบได้');
 const nativeRequest=(path,data,signal)=>fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',signal});
 function checkNative(){if(L10N.lang!=='th'||!onLocalWindows()||nativeCheck)return;nativeStatus='checking';voiceAvailability();nativeCheck=nativeRequest('/__native_voice',{check:true},AbortSignal.timeout(22000)).then(r=>{nativeStatus=r.status===204?'ready':r.status===422?'missing':'error';}).catch(()=>{nativeStatus='error';}).finally(()=>{nativeCheck=null;voiceAvailability();});}
 function voiceAvailability(){const voice=localVoice(),thai=L10N.lang==='th',native=thai&&onLocalWindows()&&nativeStatus==='ready',pc=ThaiVoicePack.counts(),packed=thai&&pc.alerts===10,portable=PortableVoice.count(L10N.lang)===130;const text=portable?tr('三語隨附音檔可用；固定警報及客服無須語音套件。','Included offline alerts and FAQ audio are ready. No voice installation needed.','ไฟล์เสียงออฟไลน์พร้อมใช้ ไม่ต้องติดตั้งชุดเสียง'):packed?tr('泰文離線警報音檔已齊備；客服音檔 '+pc.faq+'/120','Thai offline alert audio ready; FAQ '+pc.faq+'/120','ไฟล์แจ้งเตือนไทยพร้อม คำตอบ '+pc.faq+'/120'):native?tr('Windows 本機泰文語音可用','Windows local Thai voice available','มีเสียงภาษาไทยใน Windows'):voice?tr('本機語音可用：','Local voice available: ','มีเสียงในเครื่อง: ')+voice.name:thai&&nativeStatus==='checking'?tr('正在檢查 Windows 泰文語音…','Checking Windows Thai voice…','กำลังตรวจสอบเสียงภาษาไทยใน Windows…'):noVoice();for(const id of ['languageVoiceStatus','languageVoiceStatusHome']){const el=v(id);if(el){if(el.textContent!==text)el.textContent=text;el.classList.toggle('voice-error',!portable&&!packed&&!native&&!voice&&nativeStatus!=='checking');}}for(const id of ['thaiVoiceSetup','thaiVoiceSetupHome']){const el=v(id);if(el)el.hidden=!thai||!onLocalWindows()||portable;}}
 synth?.addEventListener?.('voiceschanged',voiceAvailability);ThaiVoicePack.onChange(voiceAvailability);PortableVoice.onChange(voiceAvailability);voiceAvailability();checkNative();
 function status(){if(!cfg)return;voiceAvailability();const err=localError||(cfg.engine==='windows'?cfg.error:'');const text=err?tr('語音異常：','Voice warning: ','ปัญหาเสียง: ')+err:!cfg.enabled?'語音已關閉':cfg.engine==='windows'?'Windows 背景語音已設定｜'+cfg.status:activated?'瀏覽器語音已啟用，請確認聲音':'已記憶開啟偏好；請點擊啟用本頁語音';for(const id of ['voiceHomeStatus','voiceStatus']){v(id).textContent=text;v(id).classList.toggle('voice-error',!!err)}const label=cfg.enabled&&(cfg.engine==='windows'||activated)?'關閉語音提醒':'啟用語音提醒';for(const id of ['voiceHomeToggle','voiceEnable']){v(id).textContent=label;v(id).disabled=saving;} }
 function stop(){++voiceGeneration;synth?.cancel();nativeController?.abort();nativeController=null;if(nativeSource){try{nativeSource.stop()}catch{}nativeSource=null;}alertSpeaking=false;currentAlert=null;}
 function finish(gen,error='',urgent=false,volume=.4){if(gen!==voiceGeneration)return;alertSpeaking=false;currentAlert=null;localError=error;if(error){if(urgent)tone(volume);if(v('micStatus'))v('micStatus').textContent=error;}status();}
 function browserSpeech(voice,text,volume,urgent,gen,allowNative){if(!voice||!window.SpeechSynthesisUtterance){finish(gen,noVoice(),urgent,volume);return false;}const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.volume=Math.min(.8,volume);u.rate=.95;alertSpeaking=urgent;u.onend=()=>finish(gen);u.onerror=e=>{if(gen!==voiceGeneration||e.error==='canceled'||e.error==='interrupted')return;if(allowNative){nativeSpeech(text,volume,urgent,gen,null);return;}finish(gen,tr('語音播放失敗，請檢查本機語音與音量。','Voice playback failed. Check the installed voice and volume.','เล่นเสียงไม่สำเร็จ โปรดตรวจสอบเสียงที่ติดตั้งและระดับเสียง'),urgent,volume);};try{synth.speak(u);return true}catch{if(allowNative){nativeSpeech(text,volume,urgent,gen,null);return true;}finish(gen,noVoice(),urgent,volume);return false;}}
 async function nativeSpeech(text,volume,urgent,gen,fallback){const controller=new AbortController();nativeController=controller;const timer=setTimeout(()=>controller.abort(),22000);alertSpeaking=urgent;try{const r=await nativeRequest('/__native_voice',{text},controller.signal);if(gen!==voiceGeneration)return;if(!r.ok){nativeStatus=r.status===422?'missing':'error';throw Error('native');}nativeStatus='ready';if(!audio||audio.state!=='running')throw Error('audio not unlocked');const bytes=await r.arrayBuffer();const buffer=await audio.decodeAudioData(bytes);if(gen!==voiceGeneration)return;const src=audio.createBufferSource(),gain=audio.createGain();src.buffer=buffer;gain.gain.value=Math.min(.8,volume);src.connect(gain);gain.connect(audio.destination);nativeSource=src;src.onended=()=>{if(gen===voiceGeneration){nativeSource=null;finish(gen);}};src.start();voiceAvailability();}catch{if(gen!==voiceGeneration)return;if(fallback){browserSpeech(fallback,text,volume,urgent,gen,false);return;}finish(gen,nativeStatus==='missing'?noVoice():tr('Windows 泰文語音未能播放，請新增語音或試聽；警報保留。','Windows Thai voice could not play. Add the voice or test it; alerts are retained.','เล่นเสียงภาษาไทยใน Windows ไม่สำเร็จ โปรดเพิ่มเสียงหรือทดสอบ ระบบยังคงการแจ้งเตือน'),urgent,volume);}finally{clearTimeout(timer);if(nativeController===controller)nativeController=null;}}
 async function playPack(ids,volume,urgent,gen,fallback,provider=null){
 alertSpeaking=urgent;try{if(!audio)throw Error('audio');if(audio.state!=='running')await audio.resume();if(gen!==voiceGeneration)return;
 for(const id of ids){const clip=provider?await provider(id):ThaiVoicePack.get(id);if(gen!==voiceGeneration)return;if(!clip)throw Error('missing clip');const buffer=await audio.decodeAudioData(await clip.arrayBuffer());if(gen!==voiceGeneration)return;await new Promise((resolve,reject)=>{try{const src=audio.createBufferSource(),gain=audio.createGain();src.buffer=buffer;gain.gain.value=Math.min(.8,volume);src.connect(gain);gain.connect(audio.destination);nativeSource=src;src.onended=()=>{if(nativeSource===src)nativeSource=null;resolve()};src.start();}catch(e){reject(e)}});if(gen!==voiceGeneration)return;}
 finish(gen); }catch{if(gen!==voiceGeneration)return;if(fallback){fallback();return;}finish(gen,tr('離線音檔無法播放，請試聽確認。','Offline audio failed. Please test playback.','เล่นไฟล์เสียงออฟไลน์ไม่สำเร็จ โปรดทดสอบ'),urgent,volume);}}
 function speak(message,volume,urgent=false,meta={}){if((alertSpeaking||cfg?.engine==='windows'&&cfg.status==='播放中')&&!urgent){v('micStatus').textContent='警報播報中，請稍後再朗讀。';return false;}if(urgent&&recognizer){try{recognizer.abort()}catch{}recognizer=null;}const voice=localVoice(),useNative=L10N.lang==='th'&&onLocalWindows();stop();const gen=voiceGeneration,text=L10N.t(message),thai=L10N.lang==='th';
 const target=urgent?String(message).match(/^(?:床號 )?([A-Z0-9_-]{1,24})，/):null;
 if(target&&v('recordedAlertTarget'))v('recordedAlertTarget').textContent=tr('最新警報對象：','Latest alert target: ','ผู้รับการแจ้งเตือนล่าสุด: ')+target[1];
 const lang=L10N.lang, ids=meta.faq?['faq-'+meta.faq]:ThaiVoicePack.alertIds(message);
 const fallback=()=>{if(useNative&&(nativeStatus==='ready'||(!voice&&nativeStatus!=='missing'))){nativeSpeech(text,volume,urgent,gen,voice);return true;}if(voice)return browserSpeech(voice,text,volume,urgent,gen,useNative);finish(gen,noVoice(),urgent,volume);return urgent&&!!audio;};
 if(PortableVoice.available(lang,ids)&&!voice){if(meta.faq&&v('micStatus'))v('micStatus').textContent=tr('離線錄音為固定答案，最新數值請看畫面。','Offline recording is the standard answer; see the screen for current values.','เสียงออฟไลน์เป็นคำตอบมาตรฐาน ดูค่าปัจจุบันบนหน้าจอ');playPack(ids,volume,urgent,gen,fallback,id=>PortableVoice.get(lang,id));return true;}
 if(thai&&ThaiVoicePack.available(ids)){if(meta.faq&&v('micStatus'))v('micStatus').textContent=tr('離線錄音為固定答案，最新數值請看畫面。','Offline recording is the standard answer; see the screen for current values.','เสียงออฟไลน์เป็นคำตอบมาตรฐาน ดูค่าปัจจุบันบนหน้าจอ');playPack(ids,volume,urgent,gen,fallback);return true;}
 if(thai&&urgent&&!voice&&useNative&&nativeStatus!=='ready'&&nativeStatus!=='missing'){tone(volume);}return fallback();}
 function openSpeechSettings(){nativeRequest('/__speech_settings',{},AbortSignal.timeout(3000)).then(r=>{if(!r.ok)throw Error();}).catch(()=>{localError=tr('請開啟 Windows 設定 → 時間與語言 → 語音 → 新增語音 → 泰文。','Open Windows Settings → Time & language → Speech → Add voices → Thai.','เปิดการตั้งค่า Windows → เวลาและภาษา → เสียงพูด → เพิ่มเสียง → ภาษาไทย');status();});}
 for(const id of ['thaiVoiceSetup','thaiVoiceSetupHome'])if(v(id))v(id).onclick=openSpeechSettings;
 window.addEventListener('focus',()=>{if(L10N.lang==='th')checkNative();});
 function reflect(){if(!cfg)return;v('voiceEngine').value=cfg.engine;v('voiceVolume').value=cfg.volume;v('volumeLabel').textContent=cfg.volume+'%';v('repeatTime').value=cfg.interval;status();}
 async function save(patch){if(!cfg||saving||!lastState?.token)return false;saving=true;status();try{let {engine,enabled,volume,interval}=cfg;const r=await W.api('/api/voice',{method:'POST',headers:{'Content-Type':'application/json','X-Local-Token':lastState.token},body:JSON.stringify({engine,enabled,volume,interval,...patch})});if(!r.ok)throw Error();cfg=await r.json();localError='';return true}catch{localError='設定未儲存，請確認接收服務';return false}finally{saving=false;reflect()}}
 function observe(s){lastState=s;if(!s){if(cfg?.engine==='browser'&&activated){const out=advanceVoice(prev,null,Date.now(),cfg.interval*1000);prev=out.next;if(out.message)speak(out.message,cfg.volume/100,true);}localError='網頁監測中斷，無法確認語音狀態';status();return;}
  if(localError==='網頁監測中斷，無法確認語音狀態')localError='';if(s.voice&&!saving){const old=cfg;cfg=s.voice;if(old&&old.engine!==cfg.engine){stop();clearMulti();activated=false;prev=null;localError='';}if(!cfg.enabled&&activated){stop();clearMulti();activated=false;prev=null;}if(!ready||old?.engine!==cfg.engine||old?.enabled!==cfg.enabled||old?.volume!==cfg.volume||old?.interval!==cfg.interval){reflect();ready=true;}else status();}
  window.FuburgFAQ?.observe(s);
  if(!cfg||cfg.engine!=='browser'||!cfg.enabled||!activated){if(cfg?.engine==='windows'&&cfg.status==='播放中'&&!alertSpeaking&&synth?.speaking)stop();return;}
  if(Array.isArray(s.people)){
    const active=new Map(s.people.map(p=>[p.person_id,p]));
    for(const id of perPerson.keys())if(!active.has(id)){perPerson.delete(id);queue.delete(id);}
    for(const p of s.people){const id=p.person_id,old=perPerson.get(id);const out=advanceVoice(old,p,Date.now(),cfg.interval*1000);perPerson.set(id,out.next);const due=!!p.pending;const valid=q=>q.kind==='due'?due&&p.desired:q.kind==='offline'?p.desired&&!p.live:q.kind==='wet'?p.live&&p.latest.count>0:p.desired&&p.live;
      if(queue.has(id)&&!valid(queue.get(id)))queue.delete(id);
      if(currentAlert?.id===id&&!valid(currentAlert))stop();
      if(out.message){const kind=out.message.includes('要換尿布')?'due':out.message.includes('監測中斷')?'offline':out.message.includes('尿濕')?'wet':'other';const q={id,kind,message:(p.bed?'床號 '+p.bed+'，':id+'，')+out.message,level:out.level,priority:kind==='due'?3:kind==='offline'?2:1};const existing=queue.get(id);if(!existing||q.priority>=existing.priority)queue.set(id,q);}
    }
    if(!alertSpeaking&&queue.size){const q=[...queue.values()].sort((a,b)=>b.priority-a.priority)[0];queue.delete(q.id);if(speak(q.message,Math.min(.8,cfg.volume/100+.1*q.level),true))currentAlert=q;}
    return;
  }
  const out=advanceVoice(prev,s,Date.now(),cfg.interval*1000);prev=out.next;if(!prev.due&&s.live&&s.latest.count===0&&alertSpeaking)stop();if(out.message)speak(out.message,Math.min(.8,cfg.volume/100+.1*out.level),true);
 }
 document.addEventListener('fuburg-language',()=>{if(recognizer){try{recognizer.abort()}catch{}recognizer=null;}const interrupted=currentAlert;if(interrupted)queue.set(interrupted.id,interrupted);stop();localError='';voiceAvailability();checkNative();status();});
 window.FuburgVoice={observe,state:()=>lastState,read:(a,meta)=>{unlockTone();return speak(a,(cfg?.volume||40)/100,false,meta)}};
 async function toggle(){if(!cfg)return;unlockTone();if(cfg.engine==='browser'&&!activated){speak('富堡語音提醒已啟用。',cfg.volume/100,true);{activated=true;prev=null;clearMulti();if(!cfg.enabled&&!(await save({enabled:true}))){activated=false;stop()};status();}return;}const next=!cfg.enabled;if(await save({enabled:next})){if(!next){activated=false;stop();clearMulti();prev=null;}status();}}
 v('voiceEnable').onclick=toggle;v('voiceHomeToggle').onclick=toggle;
 v('voiceEngine').onchange=async()=>{const engine=v('voiceEngine').value;stop();clearMulti();activated=false;prev=null;await save({engine});};
 v('voiceVolume').oninput=()=>v('volumeLabel').textContent=v('voiceVolume').value+'%';v('voiceVolume').onchange=()=>save({volume:Number(v('voiceVolume').value)});v('repeatTime').onchange=()=>save({interval:Number(v('repeatTime').value)});
 const testVoice=async()=>{if(!cfg)return;unlockTone();if(cfg.engine==='browser'){if(L10N.lang==='th'&&!nativeCheck)checkNative();speak('要換尿布了，請幫我換尿布。',cfg.volume/100);return;}try{const r=await W.api('/api/voice',{method:'POST',headers:{'Content-Type':'application/json','X-Local-Token':lastState.token},body:JSON.stringify({test:true})});if(!r.ok)throw Error();}catch{localError='試聽指令未送出';status();}};
 v('voiceTest').onclick=testVoice;if(v('voiceTestQuick'))v('voiceTestQuick').onclick=testVoice;
 const show=()=>{v('support').hidden=false;v('chatInput').focus()};v('supportOpen').onclick=show;v('supportNav').onclick=e=>{e.preventDefault();show()};v('supportClose').onclick=()=>{if(recognizer)try{recognizer.abort()}catch{}v('support').hidden=true;};
 try{v('readReply').checked=localStorage.getItem('fuburgReadReply')==='true';v('readReply').onchange=()=>{try{localStorage.setItem('fuburgReadReply',String(v('readReply').checked))}catch{}}}catch{}
 v('mic').onclick=async()=>{if(recognizer){try{recognizer.abort()}catch{}return;}const C=window.SpeechRecognition||window.webkitSpeechRecognition;if(!C){v('micStatus').textContent='此瀏覽器沒有語音辨識，請選題或打字。';return;}try{const r=new C();if(!('processLocally' in r)||typeof C.available!=='function'){v('micStatus').textContent='此瀏覽器無法保證本機辨識，請選題或打字。';return;}const requestedLocale=L10N.locale;r.processLocally=true;r.lang=requestedLocale;r.interimResults=false;r.continuous=false;const a=await C.available({langs:[requestedLocale],processLocally:true});if(requestedLocale!==L10N.locale)return;if(a!=='available'){v('micStatus').textContent=tr('所選語言的本機語音辨識尚未就緒，請選題或打字；未切換雲端。','Local recognition for this language is not ready. Select a question or type; cloud recognition is not used.','ระบบรู้จำเสียงในเครื่องของภาษานี้ยังไม่พร้อม โปรดเลือกคำถามหรือพิมพ์ ไม่ใช้การรู้จำเสียงบนคลาวด์');return;}if(alertSpeaking||cfg?.engine==='windows'&&cfg.status==='播放中'){v('micStatus').textContent='警報播報中，請稍後再試。';return;}recognizer=r;r.onresult=e=>{if(requestedLocale!==L10N.locale)return;window.FuburgFAQ?.search(e.results[0][0].transcript);v('micStatus').textContent='辨識完成，請選擇符合的題目。';};r.onerror=e=>{v('micStatus').textContent='語音辨識未完成：'+e.error+'，可改用文字。';};r.onend=()=>{recognizer=null;v('mic').textContent='🎙 語音搜尋';};r.start();v('mic').textContent='停止錄音';v('micStatus').textContent='正在聆聽（本機辨識）…';}catch{recognizer=null;v('micStatus').textContent='本機語音辨識不可用，請選題或打字。';}};
});
