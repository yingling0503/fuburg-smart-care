'use strict';
(()=>{
const $=id=>document.getElementById(id), node=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
let state=null,target=null,archiveKey='',kitKey='',pending=null,working=false,lastKitMessage='';
const canUse=()=>state?.locked&&state?.storage_ok&&!state.scan_busy&&!working;
const canManage=()=>canUse()&&!!state.selected&&!state.desired&&!state.busy&&!state.device_id&&!state.pending;
function btn(text,fn,disabled=false,style='secondary'){const b=node('button',text,style);b.type='button';b.disabled=disabled;b.onclick=fn;return b;}
async function action(a,extra={},msg='manageMessage'){if(!canUse())return false;working=true;const el=$(msg);try{render(state);const r=await W.api('/api/action',{body:JSON.stringify({action:a,...extra})});if(!r.ok)throw Error((await r.json()).error);el.textContent='設定已更新';return true;}catch(e){el.textContent=e.message;return false;}finally{working=false;if(state)render(state);}}
function ask(title,text,fn){if(!canUse())return;pending=fn;$('manageConfirmTitle').textContent=title;$('manageConfirmText').textContent=text;$('manageConfirm').showModal();}
function render(s){state=s;if(!$('residentManage'))return;const selected=s.people.find(p=>p.person_id===s.selected);
$('residentManage').hidden=!selected;
if(target!==s.selected){target=s.selected;$('renameCode').value=s.selected||'';}
$('renameCode').disabled=!canManage();$('renameSave').disabled=!canManage();$('archivePerson').disabled=!canManage();$('deletePerson').disabled=!canManage()||!!selected?.has_research;
$('identifyStandalone').disabled=!canUse()||!isSecureContext||!navigator.bluetooth||s.people.some(p=>p.desired||p.busy);
if(s.kit_message&&s.kit_message!==lastKitMessage){lastKitMessage=s.kit_message;$('kitMessage').textContent=s.kit_message;}
const arch=JSON.stringify([s.archived,!!canUse()]);if(arch!==archiveKey){archiveKey=arch;const list=$('archiveList');list.replaceChildren();if(!s.archived?.length)list.append(node('p','目前沒有封存對象','tiny'));for(const p of s.archived||[]){const item=node('div',undefined,'manager-item'),info=node('div',undefined,'manager-info');info.append(node('strong',p.id+(p.bed?'｜'+p.bed:'')),node('small','歷史資料已保留','tiny'));const label=node('label','恢復後床號'),input=node('input');input.maxLength=24;input.value=p.bed||'';label.append(input);info.append(label);const buttons=node('div',undefined,'actions');buttons.append(btn('恢復照護對象',()=>{const bed=input.value.trim();ask('恢復照護對象',p.id+'｜'+bed,()=>action('person_restore',{id:p.id,bed,confirm:true}));},!canUse()||!!p.kit||p.pending),btn('刪除測試對象',()=>ask('永久刪除測試資料','將永久刪除 '+p.id+' 的本機測試資料。其他照護對象不受影響。',()=>action('person_delete_archived',{id:p.id,confirm:true})),!canUse()||p.has_research||!!p.kit||p.pending,'secondary danger-action'));item.append(info,buttons);list.append(item);}}
const key=JSON.stringify([s.kits,s.selected,s.device_id,s.desired,s.busy,!!canUse()]);if(key!==kitKey){kitKey=key;const list=$('knownKits');list.replaceChildren();if(!s.kits?.length)list.append(node('p','尚未辨識任何 Kit','tiny'));for(const k of [...(s.kits||[])].sort((a,b)=>a.id.localeCompare(b.id))){const serial=k.id.slice(-10),item=node('div',undefined,'manager-item'),info=node('div',undefined,'manager-info');info.append(node('strong','FUBURG Kit '+serial),node('small',k.owner?'已綁定：'+k.owner:'尚未綁定','tiny'),node('small',k.quick?'可嘗試快速連線':'需使用藍牙搜尋','tiny'));const buttons=node('div',undefined,'actions'),usable=canUse()&&!!s.selected&&!s.desired&&!s.busy&&(!k.owner||k.owner===s.selected)&&(!s.device_id||s.device_id===k.id);
buttons.append(btn('選用此 Kit',()=>{const id=s.selected;if(state.selected!==id)return;$('bindSerial').value=serial;$('manageMessage').textContent='已填入序號，請按搜尋 Kit 並核對實體設備。';document.getElementById('scan').scrollIntoView({block:'center',behavior:'smooth'});},!usable),btn('快速連線',()=>action('scan',{person_id:s.selected,serial,quick:true}),!usable||!k.quick),btn('移除記憶',()=>ask('移除 Kit 記憶','移除 '+serial+' 的本機辨識紀錄。不會清除硬體資料或照護歷史。',()=>action('kit_forget',{id:k.id,confirm:true})),!canUse()||!!k.owner,'secondary danger-action'));item.append(info,buttons);list.append(item);}}
}
document.addEventListener('DOMContentLoaded',()=>{
$('renameForm').onsubmit=e=>{e.preventDefault();if(!canManage())return;const id=state.selected,next=$('renameCode').value.trim().toUpperCase();if(id===next)return;ask('修改照護代碼',id+' → '+next,()=>action('person_rename',{person_id:id,id:next,confirm:true}));};
$('archivePerson').onclick=()=>{if(!canManage())return;const id=state.selected;ask('封存照護對象','封存 '+id+'，保留歷史資料並釋出床號。',()=>action('person_archive',{person_id:id,confirm:true}));};
$('deletePerson').onclick=()=>{if(!canManage())return;const id=state.selected;ask('永久刪除測試資料','將永久刪除 '+id+' 的本機測試資料。其他照護對象不受影響。',()=>action('person_delete',{person_id:id,confirm:true}));};
$('identifyStandalone').onclick=()=>action('kit_identify',{},'kitMessage');
$('manageCancel').onclick=()=>{$('manageConfirm').close();pending=null;};$('manageConfirm').addEventListener('cancel',()=>{pending=null});$('manageProceed').onclick=()=>{const fn=pending;pending=null;$('manageConfirm').close();fn?.();};
});
window.FuburgManagement={render};
})();
