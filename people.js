'use strict';
const FuburgPeople=(()=>{
 const C=typeof FuburgCore!=='undefined'?FuburgCore:require('./core.js');
 const now=()=>new Date().toISOString(), blank=()=>({rows:{},last_change:null,events:[]});
 const init=()=>({schema:2,people:{},voice:{engine:'browser',enabled:false,volume:40,interval:30},view:'home'});
 const code=v=>{v=String(v||'').trim().toUpperCase();if(!/^[A-Z0-9_-]{1,24}$/.test(v)||['__PROTO__','CONSTRUCTOR','PROTOTYPE'].includes(v))throw Error('請使用 1–24 位英數、底線或連字號匿名代碼');return v;};
 const serial=v=>{v=String(v||'').trim().toUpperCase();if(!/^(?:[0-9A-F]{10}|[0-9A-F]{12})$/.test(v))throw Error('請輸入 Kit 標籤的 10 位序號或 12 位完整 ID');return v;};
 const match=(a,b)=>a===b||(a.length!==b.length&&a.slice(-10)===b.slice(-10));
 function person(d,id){if(!Object.hasOwn(d.people,id))throw Error('找不到照護對象');return d.people[id];}
 function create(d,id,bed=''){id=code(id);bed=String(bed||'').trim();if(bed)bed=code(bed);if(Object.hasOwn(d.people,id))throw Error('匿名代碼已存在');if(bed&&Object.values(d.people).some(p=>p.bed===bed&&!p.archived))throw Error('床號已使用');const p={id,bed,threshold:3,mode:'engineering',kit:null,bindings:[],device:{previous:null,pending:false,due_since:null},engineering:blank(),research:blank(),baseline_from:null,archived:false};d.people[id]=p;return p;}
 function bind(d,id,raw,expected){const p=person(d,id);raw=serial(raw);expected=serial(expected);if(raw.length!==12||!match(raw,expected))throw Error('設備 ID 與輸入標籤不符');if(p.archived)throw Error('已封存');if(p.kit&&p.kit!==raw)throw Error('此人已綁定其他 Kit，須先解綁');if(Object.values(d.people).some(q=>q.id!==id&&q.kit&&q.kit.slice(-10)===raw.slice(-10)))throw Error('此 Kit 已綁定其他人');if(!p.kit){p.kit=raw;p.device={previous:null,pending:false,due_since:null};p.bindings.push({kit:raw,from:now(),to:null});p.baseline_from=C.day(Date.now()+86400000);}return p;}
 function unbind(d,id,manualReplacement=false){const p=person(d,id);if(!p.kit)throw Error('未綁定');if(p.device.pending||p.device.previous!==0){if(manualReplacement!==true)throw Error('有待處理警報或尚未確認歸零；請先處理原 Kit');event(p,'kit_replacement_manual',{kit:p.kit,previous:p.device.previous,pending:p.device.pending,due_since:p.device.due_since,manual_care_checked:true,hardware_zero_verified:false});C.add(bucket(p).rows,Date.now(),{uncertain:1});}else if(manualReplacement===true)event(p,'kit_replacement_manual',{kit:p.kit,previous:0,pending:false,manual_care_checked:true,hardware_zero_verified:false});p.bindings.at(-1).to=now();p.kit=null;p.device={previous:null,pending:false,due_since:null};p.mode='engineering';return p;}
 function bucket(p){return p[p.mode];}
 function event(p,kind,details={}){const b=bucket(p);b.events.unshift({time:now(),kind,details});b.events=b.events.slice(0,1000);}
 function report(p,t){const b=bucket(p),all=C.analyze(b.rows,t,p.mode,b.last_change);if(p.mode!=='research'||!p.baseline_from)return all;const rows=Object.fromEntries(Object.entries(b.rows).filter(([k])=>k.slice(0,10)>=p.baseline_from));const a=C.analyze(rows,t,p.mode,b.last_change);return {...all,learning:a.learning,baseline_days:a.baseline_days,alerts:a.alerts,refs:a.refs,comparison_ready:a.comparison_ready};}
 function updateBed(d,id,bed){const p=person(d,id);bed=String(bed||'').trim();bed=bed?code(bed):'';if(bed&&Object.values(d.people).some(q=>q.id!==id&&!q.archived&&q.bed===bed))throw Error('床號已使用');p.bed=bed;}
 return {init,code,serial,match,person,create,bind,unbind,bucket,event,report,updateBed};})();
if(typeof module!=='undefined')module.exports=FuburgPeople;
