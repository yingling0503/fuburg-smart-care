'use strict';
// Presentation-only internationalization. Raw state, alert matching and storage keys remain unchanged.
const L10N=(()=>{
 const dictionary=window.FUBURG_DICTIONARY, langs=['zh','en','th'], locales={zh:'zh-TW',en:'en-US',th:'th-TH'}, han=/[\u3400-\u9fff]/;
 let stored=null;try{stored=localStorage.getItem('fuburg-language')}catch{}let lang=langs.includes(stored)?stored:'zh';
 const choose=(zh,en,th)=>[zh,en,th][langs.indexOf(lang)];
 const fragments=Object.keys(dictionary).filter(k=>han.test(k)&&!k.includes('${')&&k.trim().length>0).sort((a,b)=>b.length-a.length);
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const fragmentRE=new RegExp(fragments.map(escape).join('|'),'g');
 const rules=[
 [/^(\d+) 人 ｜ 監測中 (\d+) ｜ 待更換 (\d+) ｜ 未監測 (\d+) ｜ 低電量 (\d+)$/,(_,a,b,c,d,e)=>choose('',`${a} people · Monitoring ${b} · Change required ${c} · Not monitored ${d} · Low battery ${e}`,`${a} คน · เฝ้าติดตาม ${b} · รอเปลี่ยน ${c} · ไม่ได้เฝ้าติดตาม ${d} · แบตเตอรี่ต่ำ ${e}`)],
 [/^(\d+) \/ (\d+) 次・電量 (\d+|未知)%$/,(_,a,b,c)=>choose('',`${a} / ${b} events · Battery ${c==='未知'?'Unknown':c+'%'}`,`${a} / ${b} ครั้ง · แบตเตอรี่ ${c==='未知'?'ไม่ทราบ':c+'%'}`)],
 [/截至 (\d+):00：([\d.]+)，同時段基準 ([\d.]+)。請確認紀錄、設備與照護狀況。/g,(_,h,x,m)=>choose('',`By ${h}:00: ${x}; same-time baseline ${m}. Check records, device and care conditions.`,`ถึง ${h}:00: ${x} ฐานช่วงเวลาเดียวกัน ${m} โปรดตรวจบันทึก อุปกรณ์ และสภาพการดูแล`) ],
 [/前一完整小時 To−Ta ([\d.\-]+)°C，基準 ([\d.\-]+)°C。請檢查安裝及環境；發燒疑慮請用體溫計確認。/g,(_,x,m)=>choose('',`Previous full hour To−Ta ${x}°C; baseline ${m}°C. Check installation and environment. Use a thermometer if fever is suspected.`,`ชั่วโมงเต็มก่อนหน้า To−Ta ${x}°C ฐาน ${m}°C ตรวจการติดตั้งและสิ่งแวดล้อม หากสงสัยไข้ให้ใช้เทอร์โมมิเตอร์`) ],
 [/已偵測尿濕(\d+)次。/g,(_,n)=>choose('',`Detected ${n} wetness events.`,`ตรวจพบความเปียก ${n} ครั้ง`) ],
 [/搜尋結果（(\d+) 題）/g,(_,n)=>choose('',`Search results (${n})`,`ผลค้นหา (${n} คำถาม)`) ],
 [/目前設備回傳電量 (\d+)% 。/g,(_,n)=>choose('',`Current battery: ${n}%.`,`แบตเตอรี่ปัจจุบัน ${n}%`) ],
 [/^\s*目前設備回傳電量 (\d+)%。$/g,(_,n)=>choose('',`Current battery: ${n}%.`,`แบตเตอรี่ปัจจุบัน ${n}%`) ],
 [/目前監測中；尿濕計數 (\d+) 次，電量 (\d+|未知)% 。/g,(_,n,b)=>choose('',`Monitoring; wetness count ${n}, battery ${b}%.`,`กำลังเฝ้าติดตาม จำนวน ${n} ครั้ง แบตเตอรี่ ${b}%`) ],
 [/目前監測中；尿濕計數 (\d+) 次，電量 (\d+|未知)% 。?/g,(_,n,b)=>choose('',`Monitoring; wetness count ${n}, battery ${b==='未知'?'unknown':b+'%'}.`,`กำลังเฝ้าติดตาม จำนวน ${n} ครั้ง แบตเตอรี่ ${b==='未知'?'ไม่ทราบ':b+'%'}`) ],
 [/目前監測中；尿濕計數 (\d+) 次，電量 (\d+|未知)%。/g,(_,n,b)=>choose('',`Monitoring; wetness count ${n}, battery ${b==='未知'?'unknown':b+'%'}.`,`กำลังเฝ้าติดตาม จำนวน ${n} ครั้ง แบตเตอรี่ ${b==='未知'?'ไม่ทราบ':b+'%'}`) ],
 [/目前 APP 門檻：(\d+) 次。/g,(_,n)=>choose('',`Current app threshold: ${n} events.`,`เกณฑ์แอปปัจจุบัน ${n} ครั้ง`) ],
 [/今日已記錄 (\d+) 次（(研究|工程)紀錄，未知時間事件另列）。/g,(_,n,m)=>choose('',`Recorded today: ${n} events (${m==='研究'?'research':'engineering'}; unknown times listed separately).`,`วันนี้บันทึก ${n} ครั้ง (${m==='研究'?'วิจัย':'ทดสอบ'} แยกเหตุการณ์ไม่ทราบเวลา)`) ],
 [/今日已確認更換 (\d+) 片。/g,(_,n)=>choose('',`Confirmed changes today: ${n} diapers.`,`วันนี้ยืนยันเปลี่ยน ${n} ชิ้น`) ],
 [/已偵測第 (\d+) 次/g,(_,n)=>choose('',`Detected event #${n}`,`ตรวจพบครั้งที่ ${n}`)],
 [/床號 ([A-Z0-9_-]+)，/g,(_,n)=>choose('',`Bed ${n}. `,`เตียง ${n} `)],
 [/^(\d+) 次$/g,(_,n)=>choose('',`${n} ${n==='1'?'event':'events'}`,`${n} ครั้ง`)],
 ];
 function t(value){if(value==null||lang==='zh')return value;let s=String(value),i=lang==='en'?0:1;const exact=dictionary[s]||dictionary[s.trim()];if(exact)return exact[i];if(!han.test(s))return s;for(const [re,fn] of rules)s=s.replace(re,fn);if(!han.test(s))return s;return s.replace(fragmentRE,k=>dictionary[k][i]);}
 const saved=new WeakMap(),attrs=new WeakMap();
 function node(n){if(n.nodeType!==3||!n.parentElement||n.parentElement.closest('script,style,textarea,select#languageSelect,#languageDialog'))return;let old=saved.get(n),raw=old&&n.data===old.rendered?old.raw:n.data;let out=t(raw);saved.set(n,{raw,rendered:out});if(n.data!==out)n.data=out;}
 function attr(el){if(el.closest('script,style,#languageDialog'))return;let map=attrs.get(el)||{};for(const key of ['aria-label','placeholder','title','alt']){const v=el.getAttribute(key);if(v===null)continue;const prev=map[key],raw=prev&&prev.rendered===v?prev.raw:v,out=t(raw);map[key]={raw,rendered:out};if(v!==out)el.setAttribute(key,out);}attrs.set(el,map);}
 function walk(root){if(root.nodeType===3){node(root);return;}if(root.nodeType!==1&&root.nodeType!==9)return; if(root.nodeType===1)attr(root); const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);while(walker.nextNode()){const n=walker.currentNode;if(n.nodeType===3)node(n);else attr(n);}}
 function apply(){document.documentElement.lang=lang==='zh'?'zh-Hant':locales[lang];walk(document.documentElement);const s=document.getElementById('languageSelect');if(s)s.value=lang;}
 function set(l){if(!langs.includes(l))return;const old=lang;lang=l;try{localStorage.setItem('fuburg-language',l)}catch{}apply();if(old!==l)document.dispatchEvent(new CustomEvent('fuburg-language',{detail:l}));}
 document.addEventListener('DOMContentLoaded',()=>{apply();new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')node(r.target);else if(r.type==='attributes')attr(r.target);else for(const n of r.addedNodes)walk(n);}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title','alt']});const select=document.getElementById('languageSelect'),dlg=document.getElementById('languageDialog');select.onchange=()=>set(select.value);for(const b of dlg.querySelectorAll('[data-lang]'))b.onclick=()=>{set(b.dataset.lang);dlg.close();};dlg.addEventListener('cancel',e=>{e.preventDefault()});if(!langs.includes(stored))dlg.showModal();});
 return {t,choose,set,get lang(){return lang},get locale(){return locales[lang]},confirm:s=>window.confirm(t(s)),prompt:(s,v)=>window.prompt(t(s),v),alert:s=>window.alert(t(s))};
})();
