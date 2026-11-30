import {STORAGE_KEY,PALETTE,DEFAULTS,uid,makeGame,initialState,scoreChange,lastUndoable,undoLast,remaining,newTimer,validSettings,validateState,allPlayers,addPlayers,removePlayers,editPlayer} from './model.js';
import {beginDial,moveDial,dialPosition,dialTrail,DIAL_RADIUS} from './dial.js';
import {startAppUpdates} from './updates.js';
const APP_VERSION='0.0.7';
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',
 monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 history:'<path d="M3 11a9 9 0 1 1 2.5 7M3 4v7h7"/><path d="M12 7v5l3 2"/>',
 games:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 10v4m-2-2h4m7-2h.01M18 14h.01"/>',
 template:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 3v18m0-12h11"/>',
 settings:'<path d="m9.5 3-.7 2.2-2 .9-2.1-.5L2.5 9.4 4 11v2l-1.5 1.6 2.2 3.8 2.2-.5 1.8 1 .8 2.1h5l.8-2.2 1.8-.9 2.2.5 2.2-3.8L20 13v-2l1.5-1.6-2.2-3.8-2.1.5-2-.9-.7-2.2z"/><circle cx="12" cy="12" r="3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
 check:'<path d="m5 12 4 4L19 6"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
 chevron:'<path d="m7 10 5 5 5-5"/>', undo:'<path d="M3 10h10a7 7 0 0 1 0 14M3 10l5-5M3 10l5 5" transform="translate(0 -2)"/>',
 timer:'<circle cx="12" cy="14" r="8"/><path d="M12 10v4l2 1M9 2h6M12 2v4m6-1 2 2"/>',
 reset:'<path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/>', play:'<path d="m9 5 11 7-11 7z" fill="currentColor" stroke="none"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 edit:'<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14z"/>',
 more:'<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/>',
 round:'<path d="M20 8a9 9 0 0 0-15-3L3 8m0-5v5h5M4 16a9 9 0 0 0 15 3l2-3m0 5v-5h-5"/>',
 shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="m8 12 3 3 5-6"/>',
 spark:'<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z"/>',
 keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M7 15h10"/>',
 download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>', upload:'<path d="M12 16V4m-4 4 4-4 4 4M4 16v5h16v-5"/>',
 archive:'<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v13h14V8M10 12h4"/>', trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 20a2 2 0 0 0 4 0"/>',
 volume:'<path d="m11 4-6 5H2v6h3l6 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4M12 14v7m-4 0h8"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 circle:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
 save:'<path d="M5 3h12l4 4v14H3V3zM7 3v6h10V3M7 21v-8h10v8"/>',
 install:'<path d="M12 3v11m-4-4 4 4 4-4M4 14v7h16v-7"/>'
};
const ic=(name,cls='')=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}">${icons[name]||icons.circle}</svg>`;
$('.settings-button').innerHTML=ic('settings');
$('.menu-button').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 10h8M8 14h5"/></svg>';
let storageWarning='', savedRaw=null, unreadableRaw=null, unsavedChanges=false, state;
try{
 savedRaw=localStorage.getItem(STORAGE_KEY);
 state=savedRaw===null?initialState():validateState(JSON.parse(savedRaw));
}catch{
 state=initialState();unreadableRaw=savedRaw;
 storageWarning=unreadableRaw!==null?'Your saved games could not be opened. Download the original file in Settings or restore a backup.':'Device storage is unavailable. Export a full backup to keep this session.';
}
let selectedId=null,view='scoreboard',overlayView=null,gameFilter='all',historyPlayer='all',historyLimit=40,toastHandle,drag=null,audioContext,alarmLoop=null,alarmNodes=[],alarmGameId=null,installPrompt=null,pendingImport=null,pendingRemoval=null,suppressDotClickUntil=0;
const modal=$('#modal');
const modalParents=[];
let pendingWrites=0;
let returningDrag=null;
const game=()=>state.games.find(g=>g.id===state.activeId)||state.games[0];
const player=()=>game().players.find(p=>p.id===selectedId)||game().players[0];
function scoreInk(color){
 const channels=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 const luma=.2126*channels[0]+.7152*channels[1]+.0722*channels[2];
 return luma<.175?'color-mix(in srgb,'+color+' 48%,white)':color;
}
const numberFormat=new Intl.NumberFormat('en-US');
const fmt=n=>numberFormat.format(n);
const signed=n=>(n>0?'+':'')+fmt(n);
const date=ts=>new Date(ts).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const time=ts=>new Date(ts).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const select=(name,options,attrs='')=>`<div class="select-wrap"><select name="${name}" ${attrs}>${options}</select>${ic('chevron')}</div>`;
const opt=(value,label,current)=>`<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`;
function toast(message){
 clearTimeout(toastHandle);
 $('#toast').classList.remove('show');
 document.querySelectorAll('.dialog-notice').forEach(notice=>notice.hidden=true);
 const dialog=document.querySelector('dialog[open].alarm-layer')||document.querySelector('dialog[open]');
 let el=$('#toast');
 if(dialog){
  el=dialog.querySelector('.dialog-notice');
  if(!el){el=document.createElement('div');el.className='dialog-notice';el.setAttribute('role','status');(dialog.querySelector('.settings-content')||dialog).prepend(el);}
 }
 el.hidden=false;el.textContent=message;el.classList.add('show');
 toastHandle=setTimeout(()=>{el.classList.remove('show');if(el.classList.contains('dialog-notice'))el.hidden=true;},3300);
}
function save(){
 if(unreadableRaw!==null){unsavedChanges=true;return false;}
 try{
  const raw=JSON.stringify(state);
  localStorage.setItem(STORAGE_KEY,raw);savedRaw=raw;unsavedChanges=false;storageWarning='';$('.storage-warning')?.remove();return true;
 }catch{
  unsavedChanges=true;storageWarning='Changes are only in memory. Export a full backup in Settings before closing Tally.';
  let warning=$('.storage-warning');
  if(!warning){warning=document.createElement('div');warning.className='storage-warning';warning.setAttribute('role','alert');$('#main').prepend(warning);}
  warning.textContent=storageWarning;toast(storageWarning);return false;
 }
}
// Compare with the latest save while holding the origin-wide writer lock.
// A queued confirmation must still belong to the same game and open dialog.
function writeAction(fn,source){
 const targetGame=state.activeId;
 function run(){
  if(state.activeId!==targetGame||source&&(!source.isConnected||source.closest('dialog:not([open])')))return;
  let latest;
  try{latest=localStorage.getItem(STORAGE_KEY);}catch{return fn();}
  if(latest!==savedRaw){
   if(unsavedChanges){
    if(source?.dataset.action==='confirm-import'&&pendingImport?.type==='backup')return fn();
    toast('Another tab saved changes. Export this session before reloading.');return;
   }
   try{receiveSavedState(latest);toast('Another tab changed this game. Review it and try again.');}
   catch{toast('The saved file changed and could not be opened. Export your current session before reloading.');}
   return;
  }
  return fn();
 }
 if(navigator.locks?.request){
  pendingWrites++;
  return navigator.locks.request(STORAGE_KEY,run)
   .catch(()=>toast('The change could not be completed. Review your score and try again.'))
   .finally(()=>{pendingWrites--;});
 }
 return run();
}
function setView(v){overlayView=null;render();if(v==='scoreboard')closeModal();else openLibrary(v);}
function render(){
 cancelDialInteraction();
 window.TallyTheme.apply(state.settings.theme);
 view='scoreboard';

 $('#main').innerHTML=(storageWarning?`<div class="storage-warning" role="alert">${esc(storageWarning)}</div>`:'')+renderScoreboard();
 updateTimerDisplay();
 if(overlayView)openLibrary(overlayView);
}
function playerAngle(index,count){
 const top=Math.max(1,Math.floor(count/2));
 if(index<top)return (-180+(index+.5)*180/top)*Math.PI/180;
 const bottom=count-top;
 return (180-(index-top+.5)*180/bottom)*Math.PI/180;
}
function scoreBank(players,position){
 const columns=Math.min(3,Math.max(1,players.length)),rows=Math.max(1,Math.ceil(players.length/columns));
 return `<div class="score-bank score-bank-${position}" style="--columns:${columns};--rows:${rows}" ${players.length?'':'aria-hidden="true"'}>${players.map(p=>`<button class="score-value ${p.id===selectedId?'selected':''}" style="--player:${p.color};--dark-ink:${scoreInk(p.color)};--fit-divisor:${columns*fmt(p.score).length*.58}" data-action="quick-score" data-id="${p.id}" data-player-score="${p.id}" data-columns="${columns}" aria-label="${esc(p.name)}: ${fmt(p.score)} points. Tap to adjust.">${fmt(p.score)}</button>`).join('')}</div>`;
}
function renderScoreboard(){
 const g=game(),p=player();selectedId=p.id;
 const top=Math.max(1,Math.floor(g.players.length/2));
 const nodeSize=g.players.length>8?Math.min(98,2*DIAL_RADIUS*Math.sin(Math.PI/g.players.length)*.88):98;
 const nodes=g.players.map((pl,i)=>{const a=playerAngle(i,g.players.length),[x,y]=dialPosition(a);return `<button class="player-node ${pl.id===p.id?'selected':''}" style="left:${x}%;top:${y}%;--player:${pl.color}" data-action="select-player" data-id="${pl.id}" data-home-angle="${a}" aria-label="${esc(pl.name)}: score ${pl.score}. Tap to edit. Drag clockwise to add, counterclockwise to subtract." aria-pressed="${pl.id===p.id}"><span class="node-dot"></span>${PALETTE.some(c=>c.name.toLowerCase()===pl.name.trim().toLowerCase())?'':`<span class="dot-name">${esc(pl.name)}</span>`}</button>`;}).join('');
 return `<section class="score-screen" aria-label="${esc(g.name)} scoreboard">
 ${scoreBank(g.players.slice(0,top),'top')}
 <div class="dial-wrap" style="--player:${p.color};--dark-ink:${scoreInk(p.color)};--node-size:${nodeSize/440*100}%">
 <div class="dial" role="slider" tabindex="0" aria-label="${esc(p.name)} score. Use arrow keys to adjust." aria-valuenow="${p.score}" aria-valuemin="${g.settings.allowNegative?Number.MIN_SAFE_INTEGER:Math.min(0,p.score)}" aria-valuemax="${Number.MAX_SAFE_INTEGER}"><svg viewBox="0 0 440 440"><circle class="track" cx="220" cy="220" r="${DIAL_RADIUS}"/></svg><div class="dial-trail" aria-hidden="true"></div></div>
 ${nodes}<button class="player-count-button" data-action="player-count" aria-label="${g.players.length} players. Change number of players." ${g.status==='completed'?'disabled':''}><span>${g.players.length}</span></button><div class="dial-center"><span class="selected-label sr-only">${esc(p.name)}</span><div class="big-score" id="big-score" style="--digits:${fmt(p.score).length}" aria-hidden="true">${fmt(p.score)}</div><span class="drag-hint sr-only">Drag a color clockwise to add, counterclockwise to subtract.</span></div></div>
 ${scoreBank(g.players.slice(top),'bottom')}
 <div class="timer-panel" aria-label="Countdown timer"><span class="sr-only" id="timer-status">Ready when you are</span><button class="icon-button" data-action="timer-reset" aria-label="Reset timer">${ic('reset')}</button><button class="timer-value" data-action="timer-edit" id="timer-value" aria-label="Set countdown timer">01:00</button><button class="icon-button play" data-action="timer-toggle" id="timer-toggle" aria-label="Start timer">${ic('play')}</button></div>
 </section>`;
}
function openLibrary(which='history'){
 modalParents.length=0;
 overlayView=['history','games','templates'].includes(which)?which:'history';
 const body={history:renderHistory,games:renderGames,templates:renderTemplates}[overlayView]();
 openModal(`${modalHeader(esc(game().name))}<nav class="library-tabs" aria-label="Saved game tools">${[['history','history','History'],['games','games','Games'],['templates','template','Templates']].map(([v,icon,label])=>`<button class="${overlayView===v?'active':''}" data-action="library-view" data-view="${v}" aria-pressed="${overlayView===v}">${ic(icon)}${label}</button>`).join('')}</nav><div class="library-tools"><button class="button primary" data-action="new-game">${ic('plus')}New game</button><button class="icon-button" data-action="edit-players" aria-label="Edit players">${ic('users')}</button><button class="icon-button undo" data-action="undo" aria-label="Undo last score change" ${game().status==='completed'||!lastUndoable(game())?'disabled':''}>${ic('undo')}</button><button class="icon-button" data-action="save-template" aria-label="Save current setup as template">${ic('template')}</button><button class="icon-button" data-action="game-menu" aria-label="Game options">${ic('more')}</button></div><div class="library-content">${body}</div>`,{library:true});
}
function openQuickScore(id){
 selectPlayer(id);const g=game(),p=player();
 openModal(`${modalHeader(esc(p.name))}<div class="quick-score" style="--player:${p.color};--dark-ink:${scoreInk(p.color)}"><div id="quick-score-value">${fmt(p.score)}</div><div class="quick-score-buttons"><button class="button" data-action="subtract" data-id="${p.id}" aria-label="Subtract ${g.settings.step} from ${esc(p.name)}" ${g.status==='completed'||!g.settings.allowNegative&&p.score<=0?'disabled':''}>${ic('minus')}${g.settings.step}</button><button class="button" data-action="add" data-id="${p.id}" aria-label="Add ${g.settings.step} to ${esc(p.name)}" ${g.status==='completed'?'disabled':''}>${ic('plus')}${g.settings.step}</button></div></div><div class="form-actions"><button class="button primary" data-action="close-modal">Done</button></div>`);
}

function openPlayerEditor(id){
 const g=game(),p=g.players.find(p=>p.id===id);if(!p)return;
 pendingRemoval=null;selectPlayer(id);
 openModal(`${modalHeader('Edit player')}<form id="player-editor-form" data-game-id="${g.id}" data-player-id="${p.id}" data-original-score="${p.score}" data-original-name="${esc(p.name)}" data-original-color="${p.color}"><div class="field"><label for="player-editor-name">Name</label><input id="player-editor-name" name="name" maxlength="40" value="${esc(p.name)}" required autocomplete="off"></div><div class="field-row editor-fields"><div class="field"><label for="player-editor-score">Score</label><input id="player-editor-score" name="score" type="number" step="1" inputmode="${g.settings.allowNegative?'text':'numeric'}" min="${g.settings.allowNegative?Number.MIN_SAFE_INTEGER:Math.min(0,p.score)}" max="${Number.MAX_SAFE_INTEGER}" value="${p.score}" required ${g.status==='completed'?'readonly':''}></div><div class="field"><label for="player-editor-color">Color</label><div class="editor-color-control"><input id="player-editor-color" type="color" name="color" value="${esc(p.color)}" aria-label="Player color"><span id="player-editor-color-value">${esc(p.color.toUpperCase())}</span></div></div></div>${g.status==='completed'?'<p class="form-hint">Reopen this game to change scores.</p>':''}<p class="editor-error" id="player-editor-error" role="alert" hidden></p><div class="form-actions"><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button class="button primary" type="submit">Save</button></div></form>`);
}
function showEditorError(message){const error=$('#player-editor-error');if(error){error.textContent=message;error.hidden=false;}else toast(message);}
function openPlayerCount(trigger){
 const g=game();if(g.status!=='active'){toast('Reopen this game to change players.');return;}
 pendingRemoval=null;
 openModal(`${modalHeader('Players')}<div class="count-picker" data-game-id="${g.id}" aria-label="Number of players">${Array.from({length:12},(_,i)=>`<button type="button" class="count-choice ${i+1===g.players.length?'selected':''}" data-action="choose-player-count" data-count="${i+1}" aria-pressed="${i+1===g.players.length}" aria-label="${i+1} player${i?'s':''}">${i+1}</button>`).join('')}</div><p class="form-hint">New dots start at zero. Removing players keeps their score history.</p>`,{trigger});
}
function choosePlayerCount(count,gameId,trigger){
 const g=game();if(g.id!==gameId||g.status!=='active'){toast('This game changed. Open the player count again.');closeModal();return;}
 if(count===g.players.length){dismissModal();return;}
 if(count>g.players.length){try{const added=addPlayers(g,count);save();closeModal();render();toast(`Added ${added.length} player${added.length===1?'':'s'} at zero.`);}catch(e){toast(e.message);}return;}
 if(!Number.isInteger(count)||count<1)return;
 if(count===1){openSoloPlayerConfirmation(g,trigger);return;}
 pendingRemoval={gameId:g.id,target:count,ids:[]};openRemovalSelection(trigger);
}
function openSoloPlayerConfirmation(g,trigger){
 const keepId=player().id;
 const dots=g.players.map(p=>`
  <label class="solo-player" style="--player:${p.color}">
   <input type="radio" name="keep-player" value="${p.id}" ${p.id===keepId?'checked':''}>
   <span class="solo-player-card">
    <span class="player-dot" aria-hidden="true"></span>
    <span class="solo-player-name">${esc(p.name)}</span>
    <span class="solo-player-score">${fmt(p.score)}<span class="sr-only"> points</span></span>
   </span>
  </label>`).join('');
 openModal(`${modalHeader('Switch to one player?','The selected dot stays. Everyone’s scores and history stay saved.')}
  <form id="solo-player-form" data-game-id="${g.id}">
   <fieldset class="solo-player-grid" style="--columns:${Math.min(g.players.length,4)}">
    <legend class="sr-only">Player to keep</legend>${dots}
   </fieldset>
   <div class="form-actions">
    <button type="button" class="button secondary" data-action="close-modal">Back</button>
    <button type="submit" class="button primary">Keep one player</button>
   </div>
  </form>`,{trigger});
 modal.querySelector('input[name="keep-player"]:checked').focus({preventScroll:true});
}
function openRemovalSelection(trigger){
 const pending=pendingRemoval,g=game();if(!pending||g.id!==pending.gameId)return;
 const required=g.players.length-pending.target;
 if(required<1){openPlayerCount();return;}
 pending.ids=pending.ids.filter(id=>g.players.some(p=>p.id===id));
 openModal(`${modalHeader('Choose players to remove',`Select ${required} player${required===1?'':'s'}. Their score history stays saved.`)}<div class="removal-picker">${g.players.map(p=>`<button type="button" class="remove-player-choice ${pending.ids.includes(p.id)?'selected':''}" style="--player:${p.color}" data-action="toggle-player-removal" data-id="${p.id}" aria-pressed="${pending.ids.includes(p.id)}"><span class="player-dot"></span><span class="removal-name">${esc(p.name)}</span><span class="removal-score">${fmt(p.score)}</span>${ic('check')}</button>`).join('')}</div><p class="form-hint" id="removal-status">${pending.ids.length} of ${required} selected</p><div class="form-actions"><button class="button secondary" data-action="close-modal">Back</button><button class="button primary" id="review-removal" data-action="review-player-removal" ${pending.ids.length===required?'':'disabled'}>Continue</button></div>`,{trigger});
}
function togglePlayerRemoval(id){
 const pending=pendingRemoval,g=game();if(!pending||g.id!==pending.gameId||!g.players.some(p=>p.id===id))return;
 const required=g.players.length-pending.target,index=pending.ids.indexOf(id);
 if(index>=0)pending.ids.splice(index,1);else if(pending.ids.length<required)pending.ids.push(id);else{toast(`Choose ${required} player${required===1?'':'s'} to remove.`);return;}
 document.querySelectorAll('.remove-player-choice').forEach(button=>{const selected=pending.ids.includes(button.dataset.id);button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',selected);});
 $('#removal-status').textContent=`${pending.ids.length} of ${required} selected`;$('#review-removal').disabled=pending.ids.length!==required;
}
function reviewPlayerRemoval(trigger){
 const pending=pendingRemoval,g=game();if(!pending||g.id!==pending.gameId||pending.ids.length!==g.players.length-pending.target)return;
 const removed=g.players.filter(p=>pending.ids.includes(p.id));if(removed.length!==pending.ids.length)return;
 openModal(`${modalHeader(`Remove ${removed.length===1?'this player':'these players'}?`,'Their scores and history will stay saved. New dots always start at zero.')}<ul class="removal-summary">${removed.map(p=>`<li style="--player:${p.color}"><span class="player-dot"></span><span>${esc(p.name)}</span><strong>${fmt(p.score)}</strong></li>`).join('')}</ul><div class="form-actions"><button class="button secondary" data-action="close-modal">Back</button><button class="button danger" data-action="confirm-player-removal">Remove ${removed.length===1?'player':'players'}</button></div>`,{trigger});
}
function confirmPlayerRemoval(){
 const pending=pendingRemoval,g=game();
 if(!pending||g.id!==pending.gameId||pending.ids.length!==g.players.length-pending.target){closeModal();openPlayerCount();toast('Players changed. Please choose again.');return;}
 applyPlayerRemoval(g,pending.ids);
}
function applyPlayerRemoval(g,ids){
 try{
  const removed=removePlayers(g,ids);
  if(!g.players.some(p=>p.id===selectedId))selectedId=null;
  historyPlayer='all';
  save();closeModal();render();
  toast(`Removed ${removed.length} player${removed.length===1?'':'s'}. History kept.`);
 }catch(e){toast(e.message);}
}

function renderGames(){const games=state.games.filter(g=>gameFilter==='all'||g.status===gameFilter).sort((a,b)=>b.updatedAt-a.updatedAt);
 return `<div class="page-heading"><div><div class="eyebrow">${ic('games')}Good times, on record</div><h1>Your games</h1><p class="page-intro">Start something new. Or pick up where you left off.</p></div><div class="heading-actions"><button class="button primary" data-action="new-game">${ic('plus')}New game</button></div></div><div class="toolbar"><div class="tabs" aria-label="Filter games">${[['all','All games'],['active','In play'],['completed','Finished']].map(([v,l])=>`<button data-action="filter-games" data-filter="${v}" class="${v===gameFilter?'active':''}" aria-pressed="${v===gameFilter}">${l} <span class="count-badge">${state.games.filter(g=>v==='all'||g.status===v).length}</span></button>`).join('')}</div><span class="card-meta">${ic('shield')}Saved automatically on this device</span></div>${games.length?`<div class="game-grid">${games.map(g=>`<article class="game-card ${g.id===state.activeId?'current':''}"><div class="card-top"><div class="card-icon">${ic(g.status==='completed'?'trophy':'games')}</div><span class="status-badge ${g.status==='completed'?'complete':''}">${g.status==='completed'?'Finished':g.id===state.activeId?'Current game':'In play'}</span></div><h2>${esc(g.name)}</h2><div class="card-meta">${g.players.length} players <span>·</span> ${g.history.length} score changes</div><div class="card-colors">${g.players.map(p=>`<span style="background:${p.color}" title="${esc(p.name)}: ${p.score}"></span>`).join('')}</div><div class="card-footer"><span class="card-meta">${date(g.updatedAt)}</span><button class="button ${g.id===state.activeId?'primary':'secondary'}" data-action="open-game" data-id="${g.id}">${g.status==='completed'?'View game':g.id===state.activeId?'Back to game':'Resume game'}</button></div></article>`).join('')}</div>`:`<div class="empty-state">${ic('games')}<h2>No ${gameFilter==='completed'?'finished':'active'} games yet</h2><p>${gameFilter==='completed'?'Finished games and every score change will stay right here.':'Your next game night starts with a fresh scorecard.'}</p><button class="button primary" data-action="new-game">${ic('plus')}Start a game</button></div>`}`;
}
function renderTemplates(){return `<div class="page-heading"><div><div class="eyebrow">${ic('template')}Set up once. Play again.</div><h1>Your templates</h1><p class="page-intro">Keep your favorite players and rules ready for the next round.</p></div><div class="heading-actions"><button class="button primary" data-action="save-template">${ic('plus')}Save current setup</button></div></div><div class="template-grid">${state.templates.map(t=>`<article class="template-card"><div class="card-top"><div class="card-icon">${ic('template')}</div><button class="icon-button" data-action="delete-template" data-id="${t.id}" aria-label="Delete ${esc(t.name)} template">${ic('trash')}</button></div><h2>${esc(t.name)}</h2><div class="card-meta">${t.players.length} players <span>·</span> Step ${t.settings.step} <span>·</span> ${t.minutes} min</div><div class="card-colors">${t.players.map(p=>`<span style="background:${p.color}" title="${esc(p.name)}"></span>`).join('')}</div><div class="card-footer"><span class="card-meta">Starts at ${fmt(t.startingScore)}</span><button class="button secondary" data-action="use-template" data-id="${t.id}">Use template</button></div></article>`).join('')}<button class="add-template" data-action="save-template">${ic('plus')}<span>Save your current setup</span><small>Players, colors, score step, and timer.</small></button></div>${!state.templates.length?`<div class="tip">${ic('info')} A template saves your setup with fresh scores. Your existing games and history stay in Games.</div>`:''}`;}
function renderHistory(){const g=game(),events=g.history.filter(e=>historyPlayer==='all'||e.playerId===historyPlayer);let pointsAdded=0n,subtract=0n;const totals=new Map();for(const e of events){const row=totals.get(e.playerId)||[0n,0n];const delta=BigInt(e.delta);if(delta>0n){row[0]+=delta;pointsAdded+=delta;}else{row[1]-=delta;subtract-=delta;}totals.set(e.playerId,row);}const roster=allPlayers(g),activeIds=new Set(g.players.map(p=>p.id));const ps=roster.filter(p=>historyPlayer==='all'||p.id===historyPlayer);const shown=[...events].reverse().slice(0,historyLimit);let lastDate='';
 return `<div class="page-heading"><div><div class="eyebrow">${ic('history')}Every move has a story</div><h1>Score history</h1><p class="page-intro">The ups, the downs, and everything in between.</p></div><div class="heading-actions"><button class="button secondary" data-action="export-game">${ic('download')}Export history</button></div></div><div class="toolbar"><div class="history-filters">${select('history-game',state.games.map(x=>opt(x.id,x.name,state.activeId)).join(''),'aria-label="Select game history"')}${select('history-player',opt('all','All colors',historyPlayer)+roster.map(p=>opt(p.id,p.name+(activeIds.has(p.id)?'':' (removed)'),historyPlayer)).join(''),'aria-label="Filter history by player"')}</div><span class="status-badge ${g.status==='completed'?'complete':''}">${g.status==='completed'?'Finished':'In play'}</span></div><div class="history-stats"><div class="stat-card"><div class="stat-label">${ic('plus')}Points added</div><div class="stat-value positive">+${fmt(pointsAdded)}</div></div><div class="stat-card"><div class="stat-label">${ic('minus')}Points subtracted</div><div class="stat-value negative">−${fmt(subtract)}</div></div><div class="stat-card"><div class="stat-label">${ic('history')}Score changes</div><div class="stat-value">${fmt(events.length)}</div></div></div><section class="history-panel"><h2 class="section-title">By color <small>All changes, including undos</small></h2><table><thead><tr><th>PLAYER</th><th>ADDED</th><th>SUBTRACTED</th><th>SCORE</th></tr></thead><tbody>${ps.map(p=>{const [a,d]=totals.get(p.id)||[0n,0n];return `<tr style="--player:${p.color}"><td><span class="player-identity"><span class="player-dot"></span>${esc(p.name)}${activeIds.has(p.id)?'':'<small class="removed-label">Removed</small>'}</span></td><td class="positive">+${fmt(a)}</td><td class="negative">−${fmt(d)}</td><td>${fmt(p.score)}</td></tr>`;}).join('')}</tbody></table></section><section class="history-panel"><h2 class="section-title">The play-by-play <small>Most recent first</small></h2>${shown.length?`<div class="history-events">${shown.map(e=>{const day=date(e.at),header=day!==lastDate?`<div class="history-date">${day}</div>`:'';lastDate=day;return `${header}<div class="event-row" style="--player:${e.color}"><span class="event-icon">${ic(e.kind==='undo'?'undo':e.delta>0?'plus':'minus')}</span><div class="event-main"><strong>${esc(e.playerName)}</strong> ${e.kind==='undo'?'undid a score change':e.delta>0?'added points':'subtracted points'}<small>${time(e.at)} · ${fmt(e.before)} to ${fmt(e.after)}</small></div><div class="event-score">${signed(e.delta)}<small>Score ${fmt(e.after)}</small></div></div>`;}).join('')}</div>${events.length>historyLimit?`<button class="load-more" data-action="more-history">Show more changes</button>`:''}`:`<div class="history-empty">No score changes yet. Every plus and minus will appear here.</div>`}</section>`;
}
function updateScoreElements(flash=true,preview=null){
 const g=game(),p=player();if(view!=='scoreboard')return;
 const shown=pl=>preview&&pl.id===preview.id?preview.score:pl.score;
 const big=$('#big-score');if(!big)return;
 const delta=preview?.delta??(returningDrag?.id===p.id?returningDrag.gesture.delta:null);
 const displayed=delta===null?fmt(p.score):signed(delta);
 big.textContent=displayed;big.style.setProperty('--digits',displayed.length);
 $('.dial').setAttribute('aria-valuenow',shown(p));
 $('.dial').setAttribute('aria-valuemin',g.settings.allowNegative?Number.MIN_SAFE_INTEGER:Math.min(0,p.score));
 for(const pl of g.players){
  const score=document.querySelector(`[data-player-score="${pl.id}"]`);if(score){score.textContent=fmt(shown(pl));score.style.setProperty('--fit-divisor',Number(score.dataset.columns)*fmt(shown(pl)).length*.58);score.setAttribute('aria-label',`${pl.name}: ${fmt(shown(pl))} points. Tap to adjust.`);}
  document.querySelector(`.player-node[data-id="${pl.id}"]`)?.setAttribute('aria-label',`${pl.name}: score ${shown(pl)}. Tap to edit. Drag clockwise to add, counterclockwise to subtract.`);
  document.querySelectorAll(`[data-action="subtract"][data-id="${pl.id}"]`).forEach(b=>b.disabled=g.status==='completed'||!g.settings.allowNegative&&shown(pl)<=0);
 }
 const quick=$('#quick-score-value');if(quick)quick.textContent=fmt(shown(p));
 const undo=$('.undo');if(undo)undo.disabled=g.status==='completed'||!lastUndoable(g);
}
function adjust(id,amount){const g=game();const e=scoreChange(g,id,amount);if(!e){if(g.status==='completed')toast('This game is finished. Reopen it in game options to keep scoring.');else if(amount<0&&!g.settings.allowNegative)toast('Scores stop at zero. Allow negative scores in Settings.');else toast('That score is too large.');return;}
 save();updateScoreElements();$('#score-announcement').textContent=`${e.playerName}: ${fmt(e.after)}. ${signed(e.delta)} points.`;
 if(state.settings.vibration&&navigator.vibrate)navigator.vibrate(8);
}
function modalHeader(title,description=''){return `<div class="modal-heading"><div><h2 id="modal-title">${title}</h2>${description?`<p>${description}</p>`:''}</div><button class="icon-button" data-action="close-modal" aria-label="Close dialog">${ic('close')}</button></div>`;}
function openModal(content,{drawer=false,library=false,trigger}={}){
 cancelDialInteraction();
 if(modal.open&&trigger&&modal.contains(trigger)){
  const parent=document.createDocumentFragment();
  const scrollPositions=[modal,...modal.querySelectorAll('.settings-content,.player-edit-list,.removal-picker')]
   .map(element=>[element,element.scrollTop]);
  modalParents.push({parent,scrollPositions,trigger,classes:modal.className,overlayView,state});
  parent.append(...modal.childNodes);
 }
 if(!library)overlayView=null;
 modal.classList.toggle('library',library);
 modal.classList.toggle('drawer',drawer);
 modal.innerHTML=content;
 if(!modal.open)modal.showModal();
 else if(trigger)modal.querySelector('.modal-heading button')?.focus({preventScroll:true});
 modal.scrollTop=0;
}
function closeModal(){
 overlayView=null;pendingRemoval=null;pendingImport=null;modalParents.length=0;
 modal.close();modal.classList.remove('drawer','library');
}
function dismissModal(){
 if(alarmGameId&&modal.querySelector('.alarm-dialog')){
  writeAction(()=>dismissAlarm());
  return;
 }
 const frame=modalParents.pop();
 if(!frame){closeModal();return;}
 pendingImport=null;
 if(frame.overlayView&&frame.state!==state){
  openLibrary(frame.overlayView);
 }else{
  overlayView=frame.overlayView;
  modal.className=frame.classes;
  modal.replaceChildren(frame.parent);
 }
 if(!modal.querySelector('.removal-picker'))pendingRemoval=null;
 const focusTarget=frame.trigger.isConnected?frame.trigger:modal.querySelector('.modal-heading button');
 focusTarget?.focus({preventScroll:true});
 for(const [element,scrollTop] of frame.scrollPositions)if(element.isConnected)element.scrollTop=scrollTop;
}
function switchField(name,checked,label,description){return `<div class="toggle-row"><div><label for="setting-${name}">${label}</label><p>${description}</p></div><label class="switch"><input type="checkbox" id="setting-${name}" name="${name}" ${checked?'checked':''} aria-label="${label}"><span></span></label></div>`;}
function openSettings(){const s=state.settings,g=game();openModal(`${modalHeader('Settings')}<div class="settings-content"><form id="settings-form"><section class="settings-section appearance-section"><h3>Appearance</h3><fieldset class="theme-picker"><legend class="sr-only">Color theme</legend>${[['system','monitor','System'],['light','sun','Light'],['dark','moon','Dark']].map(([value,icon,label])=>`<label><input type="radio" name="theme" value="${value}" ${s.theme===value?'checked':''}><span>${ic(icon)}${label}</span></label>`).join('')}</fieldset><p class="settings-caption">System follows your device’s light or dark appearance.</p></section><section class="settings-section"><h3>Scoring</h3><div class="field-row"><div class="field"><label for="setting-step">Score step</label><input id="setting-step" name="step" type="number" min="1" max="1000000" step="1" value="${g.settings.step}" required><p class="form-hint">Points per tap or turn.</p></div><div class="field"><label for="setting-minutes">Default timer <small>(min)</small></label><input id="setting-minutes" name="defaultMinutes" type="number" min="0.016666666666666666" max="1440" value="${s.defaultMinutes}" step="any" required><p class="form-hint">For your next game.</p></div></div>${switchField('allowNegative',g.settings.allowNegative,'Allow negative scores','Let scores go below zero.') }<p class="settings-caption">Scoring settings apply to this game and new games. Existing scores and history stay as they are.</p></section><section class="settings-section"><h3>Timer & feedback</h3>${switchField('sound',s.sound,'Timer alarm','Play a repeating chime when time is up.')}${switchField('vibration',s.vibration,'Haptic feedback','A little tap for each point, on supported devices.')}<button type="button" class="text-button" data-action="test-alarm" style="margin-top:12px">${ic('volume')}Test alarm sound</button></section><div class="setting-saved" id="settings-save-state">${ic('check')}Changes save automatically</div></form><section class="settings-section"><h3>Take it with you</h3>${unreadableRaw!==null?'<p class="form-hint">The original save is still on this device. Download it before restoring a backup.</p><button class="button" data-action="export-original">Download original save</button>':''}<div class="settings-actions"><button class="button" data-action="export-settings">${ic('download')}Export settings</button><button class="button" data-action="import-settings">${ic('upload')}Import settings</button><button class="button" data-action="export-backup">${ic('archive')}Export full backup</button><button class="button" data-action="import-backup">${ic('upload')}Restore full backup</button></div><p class="settings-caption">A full backup includes all games, score history, templates, and settings. Use it to move to another device.</p></section><section class="settings-section">
  <h3>Install & updates</h3>
  <div class="settings-actions">
   <button class="button" data-action="install">${ic('install')}Install</button>
   <button class="button" data-action="check-for-updates">${ic('reset')}Check for updates</button>
  </div>
  <p class="settings-caption" data-update-status role="status" hidden></p>
 </section><div class="settings-footer"><strong>tally.</strong><span>© <a href="https://www.markstevensmithjr.com">Mark Steven Smith, Jr.</a> · v${APP_VERSION}</span></div></div>`,{drawer:true});}
function openInstallHelp(trigger){
 openModal(`${modalHeader('Install Tally')}
  <dl class="install-steps">
   <div>
    <dt>Android · Chrome</dt>
    <dd>Open the three-dot menu. Choose <strong>Install and create shortcut</strong> (or <strong>Add to home screen</strong>), then <strong>Install</strong>. If the menu shows <strong>Install app</strong>, tap it directly.</dd>
   </div>
   <div>
    <dt>iPhone or iPad · Safari</dt>
    <dd>Tap <strong>Share</strong> (under <strong>More</strong> on some versions), then <strong>Add to Home Screen</strong>. Turn on <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.</dd>
   </div>
  </dl>
  <div class="form-actions">
   <button class="button secondary" data-action="close-modal">Done</button>
   <div id="native-install" ${installPrompt?'':'hidden'}><button class="button primary" data-action="install-native">${ic('install')}Install app</button></div>
  </div>`,{trigger});
}
function settingsChange(){const form=$('#settings-form');if(!form)return;if(!form.reportValidity())return;const fd=new FormData(form);const next={theme:fd.get('theme')||'system',step:Number(fd.get('step')),allowNegative:fd.has('allowNegative'),defaultMinutes:Number(fd.get('defaultMinutes')),sound:fd.has('sound'),vibration:fd.has('vibration')};try{state.settings=validSettings(next);game().settings={step:next.step,allowNegative:next.allowNegative};const stored=save();$('#settings-save-state').textContent=stored?'Settings saved':storageWarning;render();}catch(e){toast(e.message);}}
function playerInputs(players){return players.map((p,i)=>`<div class="player-edit-row"><input type="color" name="color-${i}" value="${esc(p.color||p.hex)}" aria-label="Player ${i+1} color"><input name="player-${i}" value="${esc(p.name)}" maxlength="40" required aria-label="Player ${i+1} name" placeholder="Player ${i+1}"></div>`).join('');}
function openNewGame(templateId=null,trigger){const t=state.templates.find(t=>t.id===templateId);const players=t?t.players:PALETTE.slice(0,game().players.length).map(p=>({name:p.name,color:p.hex}));const s=t?t.settings:state.settings;
 openModal(`${modalHeader('New game')}<form id="new-game-form">${state.templates.length?`<div class="template-chooser"><label for="template-choice">Start with a template</label>${select('template',opt('','Blank scorecard',t?t.id:'')+state.templates.map(x=>opt(x.id,x.name,t?t.id:'')).join(''),'id="template-choice"')}</div>`:''}<div class="field"><label for="game-name">Game name</label><input name="name" id="game-name" value="${esc(t?t.name:'Game night')}" maxlength="80" required placeholder="e.g. Sunday game night"></div><div class="field-row"><div class="field"><label for="player-count">Players</label>${select('count',Array.from({length:12},(_,i)=>opt(String(i+1),`${i+1} player${i?'s':''}`,String(players.length))).join(''),'id="player-count"')}</div><div class="field"><label for="starting-score">Starting score</label><input name="startingScore" id="starting-score" type="number" step="1" min="${s.allowNegative?Number.MIN_SAFE_INTEGER:0}" max="${Number.MAX_SAFE_INTEGER}" value="${t?t.startingScore:0}" required></div></div><div class="field-row"><div class="field"><label for="new-step">Score step</label><input name="step" id="new-step" type="number" min="1" max="1000000" value="${s.step}" required></div><div class="field"><label for="new-minutes">Timer <small>(minutes)</small></label><input name="minutes" id="new-minutes" type="number" step="any" min="0.016666666666666666" max="1440" value="${t?t.minutes:state.settings.defaultMinutes}" required></div></div><label>Your players <small> · Names and colors are yours to change</small></label><div class="player-edit-list" id="new-player-list">${playerInputs(players)}</div>${switchField('allowNegative',s.allowNegative,'Allow negative scores','A little room below zero, if your game needs it.')}<div class="form-actions"><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button class="button primary" type="submit">${ic('plus')}Start game</button></div></form>`,{trigger});
}
function openEditPlayers(trigger){const g=game();openModal(`${modalHeader('Players')}<form id="edit-players-form"><button type="button" class="button secondary" data-action="player-count" style="margin-bottom:16px">${ic('users')}Change player count</button><div class="player-edit-list" style="max-height:55vh">${playerInputs(g.players)}</div><p class="form-hint">${g.players.length} players. Tap a dot to edit its name, score, or color. History keeps the details used at the time.</p><div class="form-actions"><button class="button secondary" type="button" data-action="close-modal">Cancel</button><button class="button primary">Save players</button></div></form>`,{trigger});}
function openSaveTemplate(trigger){const g=game();openModal(`${modalHeader('Save template')}<form id="template-form"><div class="field"><label for="template-name">Template name</label><input name="name" id="template-name" maxlength="80" required value="${esc(g.name)}"></div><div class="field"><label for="template-start">Starting score</label><input name="startingScore" id="template-start" type="number" min="${g.settings.allowNegative?Number.MIN_SAFE_INTEGER:0}" max="${Number.MAX_SAFE_INTEGER}" step="1" value="${g.settings.allowNegative?g.players[0].startScore:Math.max(0,g.players[0].startScore)}" required></div><div class="tip">${g.players.length} players · Step ${g.settings.step} · ${g.timer.durationMs/60000} min timer<br>${g.settings.allowNegative?'Negative scores allowed':'Scores stop at zero'}. Player names and colors included.</div><div class="form-actions"><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button class="button primary">${ic('template')}Save template</button></div></form>`,{trigger});}
function gameMenu(trigger){const g=game();openModal(`${modalHeader('Game options',esc(g.name))}<form id="rename-form"><div class="field"><label for="rename-game">Game name</label><input name="name" id="rename-game" maxlength="80" value="${esc(g.name)}" required></div><button class="button secondary" style="width:100%">${ic('edit')}Rename game</button></form><div class="settings-section"><h3>Game actions</h3><div class="settings-actions"><button class="button" data-action="save-template">${ic('template')}Save setup as template</button><button class="button" data-action="${g.status==='active'?'finish-game':'reopen-game'}">${ic(g.status==='active'?'trophy':'play')}${g.status==='active'?'Finish game & keep history':'Reopen game'}</button><button class="button" data-action="export-game">${ic('download')}Export this game’s history</button><button class="button danger" data-action="delete-game">${ic('trash')}Delete game</button></div><p class="settings-caption">Finishing a game keeps its scores and complete history. You can reopen it any time.</p></div>`,{trigger});}
function confirmDialog(title,description,action,label,{danger=false,id='',trigger}={}){openModal(`${modalHeader(esc(title),esc(description))}<div class="form-actions"><button class="button secondary" data-action="close-modal">Cancel</button><button class="button ${danger?'danger':'primary'}" data-action="${action}" ${id?`data-id="${esc(id)}"`:''}>${esc(label)}</button></div>`,{trigger});}
function openTimerEdit(){const t=game().timer,total=Math.round(t.durationMs/1000);openModal(`${modalHeader('Make a little time.','Set the countdown for this game. Changing it resets the timer.')}<form id="timer-form"><div class="timer-edit-inputs"><div class="field"><label for="timer-minutes">Minutes</label><input name="minutes" id="timer-minutes" type="number" min="0" max="1440" step="1" value="${Math.floor(total/60)}" required></div><div class="field"><label for="timer-seconds">Seconds</label><input name="seconds" id="timer-seconds" type="number" min="0" max="59" step="1" value="${total%60}" required></div></div><div class="presets">${[1,3,5,10].map(m=>`<button type="button" data-action="timer-preset" data-minutes="${m}">${m} min</button>`).join('')}</div><p class="form-hint">The timer keeps its place through refreshes and tab switches. Keep the app open to hear the alarm; a sleeping or closed device may delay it.</p><div class="form-actions"><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button class="button primary">Set timer</button></div></form>`);}
function updateTimerDisplay(){if(view!=='scoreboard')return;const el=$('#timer-value');if(!el)return;const t=game().timer;const total=Math.ceil(remaining(t)/1000);const h=Math.floor(total/3600),m=Math.floor(total%3600/60),s=total%60;
 const display=h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
 if(el.textContent===display&&el.dataset.phase===(t.finished?'finished':t.endAt!==null?'running':t.remainingMs<t.durationMs?'paused':'ready'))return;
 el.textContent=display;el.dataset.phase=t.finished?'finished':t.endAt!==null?'running':t.remainingMs<t.durationMs?'paused':'ready';
 el.setAttribute('aria-label',`Timer ${el.textContent}. Set countdown duration.`);el.classList.toggle('expired',t.finished);$('.timer-panel').classList.toggle('is-running',t.endAt!==null);$('#timer-status').textContent=t.finished?'Time’s up. Nice round!':t.endAt!==null?'A little time to make your move.':t.remainingMs<t.durationMs?'Paused. Take your time.':'Ready when you are';
 const btn=$('#timer-toggle');const icon=t.endAt!==null?'pause':'play';if(btn.dataset.icon!==icon){btn.innerHTML=ic(icon);btn.dataset.icon=icon;}btn.setAttribute('aria-label',t.endAt!==null?'Pause timer':t.finished?'Restart timer':'Start timer');
}
async function unlockAudio(){try{if(!audioContext)audioContext=new(window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended'||audioContext.state==='interrupted')await audioContext.resume();return audioContext.state==='running';}catch(e){return false;}}
function chime(){if(!audioContext||audioContext.state!=='running')return;[0,.22,.44].forEach((delay,i)=>{const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),at=audioContext.currentTime+delay;oscillator.type='sine';oscillator.frequency.value=[660,830,990][i];gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.16,at+.02);gain.gain.exponentialRampToValueAtTime(.001,at+.55);oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(at);oscillator.stop(at+.6);alarmNodes.push(oscillator);oscillator.onended=()=>{alarmNodes=alarmNodes.filter(n=>n!==oscillator);oscillator.disconnect();gain.disconnect();};});}
function stopAlarm(acknowledge=true){clearInterval(alarmLoop);alarmLoop=null;for(const o of [...alarmNodes])try{o.stop();}catch{}alarmNodes=[];if(alarmGameId&&acknowledge){const g=state.games.find(g=>g.id===alarmGameId);if(g){g.timer.alarmed=true;save();}}alarmGameId=null;}
function dismissAlarm(acknowledge=true){
 const layer=$('#alarm-layer');
 if(layer.open)layer.close();
 else if(modal.querySelector('.alarm-dialog')&&modal.open)modal.close();
 stopAlarm(acknowledge);
}
function showAlarm(g){if(alarmGameId)return;alarmGameId=g.id;if(state.settings.sound){unlockAudio().then(ok=>{if(ok&&alarmGameId)chime();});alarmLoop=setInterval(()=>{if(state.settings.sound)chime();},2400);}if(state.settings.vibration&&navigator.vibrate)navigator.vibrate([200,100,200]);const content=`<div class="alarm-dialog"><div class="alarm-symbol">${ic('bell')}</div><h2 id="modal-title">Time’s up!</h2><p>${esc(g.name)}’s round is over.<br>One more round? We thought so.</p><button class="button primary" data-action="dismiss-alarm">${ic('check')}Got it</button><button class="button quiet" style="width:100%;margin-top:10px" data-action="restart-alarm" data-id="${g.id}">${ic('reset')}Restart countdown</button></div>`;if(modal.open){const layer=$('#alarm-layer');layer.innerHTML=content.replace('id="modal-title"','id="alarm-title"');layer.showModal();}else openModal(content);}
let checkingTimers=false;
function timerTick(){
 updateTimerDisplay();
 if(checkingTimers||!state.games.some(g=>g.timer.endAt!==null&&Date.now()>=g.timer.endAt||g.timer.finished&&!g.timer.alarmed&&!alarmGameId))return;
 checkingTimers=true;
 const task=writeAction(()=>{
  let changed=false;
  for(const g of state.games){
   const t=g.timer;
   if(t.endAt!==null&&Date.now()>=t.endAt){t.remainingMs=0;t.endAt=null;t.finished=true;t.alarmed=false;changed=true;}
  }
  if(changed)save();
  const due=state.games.find(g=>g.timer.finished&&!g.timer.alarmed);
  if(due&&!alarmGameId)showAlarm(due);
  updateTimerDisplay();
 });
 Promise.resolve(task).finally(()=>{checkingTimers=false;});
}
function toggleTimer(){const t=game().timer;if(t.endAt!==null){t.remainingMs=remaining(t);t.endAt=null;if(t.remainingMs===0){t.finished=true;t.alarmed=false;}}else{unlockAudio();if(t.remainingMs<=0||t.finished){t.remainingMs=t.durationMs;t.finished=false;t.alarmed=false;}t.endAt=Date.now()+t.remainingMs;}save();updateTimerDisplay();}
function download(data,name,type='application/json'){const blob=new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Export downloaded.');}
function exportGame(){const g=game();const csvCell=value=>{
 const unsafeText=typeof value==='string'&&/^\s*[=+@-]|^[\t\r\n]/.test(value);
 return '"'+((unsafeText?"'":'')+String(value??'')).replace(/"/g,'""')+'"';
};const rows=[['Game','Date','Player','Color','Change','Before','After','Action'],...g.history.map(e=>[g.name,new Date(e.at).toISOString(),e.playerName,e.color,e.delta,e.before,e.after,e.kind])];download('\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n'),`tally-history-${new Date().toISOString().slice(0,10)}.csv`,'text/csv;charset=utf-8');}
function requestImport(type){$('#import-file').dataset.type=type;$('#import-file').value='';$('#import-file').click();}
async function readImport(file,type){
 if(!file)return;
 const settingsForm=$('#settings-form'),target=state.activeId;
 if(file.size>20*1024*1024){toast('Please choose a JSON file smaller than 20 MB.');return;}
 try{
  const data=JSON.parse(await file.text());
  if(!settingsForm?.isConnected||!modal.open||state.activeId!==target)return;
  const trigger=settingsForm.closest('.settings-content').querySelector(`[data-action="import-${type}"]`);
  if(type==='settings'){
   if(data.type!=='tally-settings'||data.version!==1)throw new Error('Please choose a Tally settings export.');
   const settings=validSettings(data.settings);
   pendingImport={type,settings};
   confirmDialog('Import these settings?',`Score step ${settings.step}. Negative scores ${settings.allowNegative?'allowed':'off'}. Default timer ${settings.defaultMinutes} minutes. Theme: ${settings.theme}. Applies to the current game and new games.`,'confirm-import','Import settings',{trigger});
  }else{
   const backup=validateState(data);
   pendingImport={type,state:backup};
   confirmDialog('Restore this backup?',`This replaces the games, history, templates, and settings on this device with ${backup.games.length} saved games and ${backup.templates.length} templates. Export your current backup first if you want to keep it.`,'confirm-import','Restore backup',{danger:true,trigger});
  }
 }catch(error){
  toast(error instanceof SyntaxError?'This is not a valid JSON file.':error.message);
 }
}

function applyImport(){
 if(!pendingImport)return;
 const data=pendingImport;
 if(data.type==='settings'&&unreadableRaw!==null){toast(storageWarning);return;}
 const next=data.type==='backup'?data.state:{...state,settings:data.settings,games:state.games.map(g=>g.id===state.activeId?{...g,settings:{step:data.settings.step,allowNegative:data.settings.allowNegative}}:g)};
 try{
  const raw=JSON.stringify(next);
  localStorage.setItem(STORAGE_KEY,raw);savedRaw=raw;
 }catch{
  toast('This import could not be saved on this device. Your current games are still available.');return;
 }
 state=next;unreadableRaw=null;unsavedChanges=false;storageWarning='';pendingImport=null;
 if(data.type==='backup'){selectedId=null;historyPlayer='all';historyLimit=40;}
 closeModal();render();toast('Import complete.');
}
// One event layer keeps all views and dialogs working without per-render listeners.
const writingClicks=new Set(['choose-player-count','confirm-player-removal','add','subtract','undo','open-game','confirm-delete-template','confirm-finish','reopen-game','confirm-delete-game','timer-toggle','timer-reset','confirm-timer-reset','dismiss-alarm','restart-alarm','confirm-import']);
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 if((b.dataset.action==='timer-toggle'&&game().timer.endAt===null||b.dataset.action==='restart-alarm')&&state.settings.sound)unlockAudio();
 if(writingClicks.has(b.dataset.action))writeAction(()=>handleClick(e),b);
 else handleClick(e);
});
async function handleClick(e){const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const action=b.dataset.action,id=b.dataset.id;
 if(action==='select-player'&&(e.pointerType||e.detail>0)&&Date.now()<suppressDotClickUntil)return;
 if(drag)finishDrag(false);
 switch(action){
 case 'open-library':openLibrary();break;
 case 'library-view':openLibrary(b.dataset.view);break;
 case 'quick-score':openQuickScore(id);break;
 case 'select-player':openPlayerEditor(id);break;
 case 'player-count':openPlayerCount(b);break;
 case 'choose-player-count':choosePlayerCount(Number(b.dataset.count),b.closest('.count-picker').dataset.gameId,b);break;
 case 'toggle-player-removal':togglePlayerRemoval(id);break;
 case 'review-player-removal':reviewPlayerRemoval(b);break;
 case 'confirm-player-removal':confirmPlayerRemoval();break;
 case 'add':adjust(id,game().settings.step);break;
 case 'subtract':adjust(id,-game().settings.step);break;
 case 'undo':{const event=undoLast(game());if(event){save();updateScoreElements();toast(`Undid ${event.playerName}’s last score change.`);if(overlayView)openLibrary(overlayView);}else toast('No score changes to undo.');break;}
 case 'settings':openSettings();break;
 case 'close-modal':dismissModal();break;
 case 'new-game':openNewGame(null,b);break;
 case 'save-template':openSaveTemplate(b);break;
 case 'edit-players':openEditPlayers(b);break;
 case 'game-menu':gameMenu(b);break;
 case 'open-game':state.activeId=id;selectedId=null;historyPlayer='all';save();setView('scoreboard');break;
 case 'filter-games':gameFilter=b.dataset.filter;render();break;
 case 'use-template':openNewGame(id,b);break;
 case 'delete-template':{const t=state.templates.find(t=>t.id===id);if(t)confirmDialog('Delete this template?',`“${t.name}” will be removed. Games created from it keep their scores and history.`,'confirm-delete-template','Delete template',{danger:true,id,trigger:b});break;}
 case 'confirm-delete-template':state.templates=state.templates.filter(t=>t.id!==id);save();closeModal();render();toast('Template deleted.');break;
 case 'finish-game':confirmDialog('Call it a good game?',`“${game().name}” will be marked as finished. Every score and change stays saved. You can reopen it any time.`,'confirm-finish','Finish game',{trigger:b});break;
 case 'confirm-finish':{const g=game();g.status='completed';g.updatedAt=Date.now();if(g.timer.endAt!==null){g.timer.remainingMs=remaining(g.timer);g.timer.endAt=null;}save();closeModal();render();toast('Good game. Your scores and history are saved.');break;}
 case 'reopen-game':game().status='active';game().updatedAt=Date.now();save();closeModal();render();toast('Back in play.');break;
 case 'delete-game':confirmDialog('Delete this game?',`“${game().name}” and all of its score history will be permanently removed from this device.`,'confirm-delete-game','Delete game',{danger:true,trigger:b});break;
 case 'confirm-delete-game':{const old=state.activeId;state.games=state.games.filter(g=>g.id!==old);if(!state.games.length)state.games.push(makeGame({settings:state.settings}));state.activeId=state.games[0].id;selectedId=null;historyPlayer='all';save();closeModal();setView('games');toast('Game deleted.');break;}
 case 'timer-toggle':toggleTimer();break;
 case 'timer-reset':{const t=game().timer;if(t.endAt!==null)confirmDialog('Reset the countdown?','The running timer will stop and return to its full duration.','confirm-timer-reset','Reset timer');else{game().timer=newTimer(t.durationMs/60000);save();updateTimerDisplay();}break;}
 case 'confirm-timer-reset':game().timer=newTimer(game().timer.durationMs/60000);save();closeModal();updateTimerDisplay();toast('Timer reset.');break;
 case 'timer-edit':openTimerEdit();break;
 case 'timer-preset':$('#timer-minutes').value=b.dataset.minutes;$('#timer-seconds').value=0;break;
 case 'dismiss-alarm':dismissAlarm();break;
 case 'restart-alarm':{const g=state.games.find(g=>g.id===id);dismissAlarm();if(g){g.timer=newTimer(g.timer.durationMs/60000);g.timer.endAt=Date.now()+g.timer.durationMs;unlockAudio();save();updateTimerDisplay();}break;}
 case 'test-alarm':if(await unlockAudio())chime();else toast('Sound is unavailable in this browser.');break;
 case 'export-settings':download({type:'tally-settings',version:1,settings:{...state.settings,...game().settings}},'tally-settings.json');break;
 case 'export-original':if(unreadableRaw!==null)download(unreadableRaw,'tally-original-save.json');break;
 case 'export-backup':download(state,`tally-backup-${new Date().toISOString().slice(0,10)}.json`);break;
 case 'export-game':exportGame();break;
 case 'import-settings':requestImport('settings');break;
 case 'import-backup':requestImport('backup');break;
 case 'confirm-import':applyImport();break;
 case 'more-history':historyLimit+=40;render();break;
 case 'check-for-updates':{
  const status=b.closest('.settings-content').querySelector('[data-update-status]');
  status.hidden=false;
  status.textContent='Checking for updates…';
  b.disabled=true;
  status.textContent=await checkForAppUpdate(b);
  b.disabled=false;
  break;
 }
 case 'install':openInstallHelp(b);break;
 case 'install-native':{
  if(!installPrompt)break;
  const prompt=installPrompt;installPrompt=null;
  b.parentElement.hidden=true;
  try{
   await prompt.prompt();
   const {outcome}=await prompt.userChoice;
   if(outcome==='accepted'&&b.isConnected&&modal.open){dismissModal();toast('Tally is ready for your home screen.');}
  }catch{
   if(b.isConnected&&modal.open)toast('Follow the steps above to install from your browser.');
  }
  break;
 }
 }
}
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.closest('#settings-form')||el.name==='history-game')writeAction(()=>handleChange(el),el);
 else handleChange(el);
});
function handleChange(el){
 if(el.closest('#settings-form')){if(el.name==='theme'){state.settings.theme=el.value;window.TallyTheme.apply(el.value);const stored=save();$('#settings-save-state').textContent=stored?'Settings saved':storageWarning;}else settingsChange();}
 if(el.name==='template'&&el.closest('#new-game-form'))openNewGame(el.value);
 if(el.name==='count'&&el.closest('#new-game-form')){const n=Number(el.value),list=$('#new-player-list');const existing=Array.from(list.querySelectorAll('input[type=text],input:not([type])')).map((inp,i)=>({name:inp.value,color:list.querySelector(`[name="color-${i}"]`).value}));const ps=Array.from({length:n},(_,i)=>existing[i]||{name:PALETTE[i].name,color:PALETTE[i].hex});list.innerHTML=playerInputs(ps);}
 if(el.name==='allowNegative'&&el.closest('#new-game-form')){$('#starting-score').min=el.checked?String(Number.MIN_SAFE_INTEGER):'0';if(!el.checked&&Number($('#starting-score').value)<0)$('#starting-score').value=0;}
 if(el.name==='history-game'){state.activeId=el.value;selectedId=null;historyPlayer='all';historyLimit=40;save();render();}
 if(el.name==='history-player'){historyPlayer=el.value;historyLimit=40;render();}
 if(el.id==='import-file')readImport(el.files[0],el.dataset.type);
}
document.addEventListener('input',e=>{
 const form=e.target.closest('#player-editor-form');if(!form)return;
 const error=$('#player-editor-error');if(error)error.hidden=true;
 if(e.target.name==='color')$('#player-editor-color-value').textContent=e.target.value.toUpperCase();
});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;writeAction(()=>submitForm(f),f);});
function submitForm(f){const fd=new FormData(f);
 if(f.id==='solo-player-form'){
  const g=game(),keepId=fd.get('keep-player');
  const shownIds=new Set([...f.querySelectorAll('[name="keep-player"]')].map(input=>input.value));
  if(g.id!==f.dataset.gameId||g.status!=='active'||!shownIds.has(keepId)||shownIds.size!==g.players.length||g.players.some(p=>!shownIds.has(p.id))){
   closeModal();toast('Players changed. Open the player count again.');return;
  }
  applyPlayerRemoval(g,g.players.filter(p=>p.id!==keepId).map(p=>p.id));
  return;
 }
 if(f.id==='player-editor-form'){
  if(!f.reportValidity())return;
  const g=game(),p=g.players.find(p=>p.id===f.dataset.playerId);
  if(g.id!==f.dataset.gameId||!p){closeModal();render();toast('This player changed. Tap their dot to open the editor again.');return;}
  const raw=String(fd.get('score')),entered=Number(raw),original=Number(f.dataset.originalScore);
  if(!raw.trim()){showEditorError('Enter a score.');return;}
  if(entered!==original&&p.score!==original){showEditorError('The score changed in another tab. Reopen this player to edit the latest score.');return;}
  try{
   const changes={score:entered===original?p.score:entered};
   for(const [key,initial] of [['name',f.dataset.originalName],['color',f.dataset.originalColor]]){
    const value=fd.get(key);
    if(value!==initial&&p[key]!==initial&&p[key]!==value){showEditorError('This player changed in another tab. Reopen the editor to see the latest details.');return;}
    changes[key]=value===initial?p[key]:value;
   }
   const result=editPlayer(g,p.id,changes);
   save();closeModal();render();
   if(result.event)$('#score-announcement').textContent=`${result.player.name}: ${fmt(result.player.score)}. ${signed(result.event.delta)} points.`;
   toast('Player saved.');
  }catch(error){showEditorError(error.message);}
  return;
 }
 if(f.id==='settings-form'){settingsChange();return;}
 if(f.id==='new-game-form'){const count=Number(fd.get('count')),step=Number(fd.get('step')),startingScore=Number(fd.get('startingScore')),minutes=Number(fd.get('minutes')),allowNegative=fd.has('allowNegative');if(!fd.get('name').trim()){toast('Give your game a name.');return;}if(!Number.isSafeInteger(startingScore)||!Number.isSafeInteger(step)||step<1||step>1000000||!Number.isFinite(minutes)||minutes<1/60||minutes>1440||!allowNegative&&startingScore<0)return;
 const ps=Array.from({length:count},(_,i)=>({name:String(fd.get(`player-${i}`)).trim(),color:String(fd.get(`color-${i}`))}));if(ps.some(p=>!p.name)){toast('Give each player a name.');return;}
 const g=makeGame({name:fd.get('name'),count,startingScore,players:ps,settings:{step,allowNegative},minutes});state.games.unshift(g);state.activeId=g.id;selectedId=null;historyPlayer='all';save();closeModal();setView('scoreboard');toast('New game. Fresh possibilities.');
 }
 if(f.id==='edit-players-form'){if(game().players.some((p,i)=>!String(fd.get(`player-${i}`)).trim())){toast('Give each player a name.');return;}game().players.forEach((p,i)=>{p.name=String(fd.get(`player-${i}`)).trim();p.color=fd.get(`color-${i}`);});game().updatedAt=Date.now();save();closeModal();render();toast('Your players are ready.');}
 if(f.id==='template-form'){const name=String(fd.get('name')).trim();if(!name){toast('Give your template a name.');return;}const g=game();state.templates.push({id:uid(),name,players:g.players.map(p=>({name:p.name,color:p.color})),settings:{...g.settings},startingScore:Number(fd.get('startingScore')),minutes:g.timer.durationMs/60000});save();closeModal();render();toast('Template saved. Ready for a rematch.');}
 if(f.id==='rename-form'){const name=String(fd.get('name')).trim();if(!name){toast('Give your game a name.');return;}game().name=name;game().updatedAt=Date.now();save();closeModal();render();toast('Game renamed.');}
 if(f.id==='timer-form'){const ms=(Number(fd.get('minutes'))*60+Number(fd.get('seconds')))*1000;if(!Number.isSafeInteger(ms)||ms<1000||ms>86400000){toast('Set a timer between 1 second and 24 hours.');return;}game().timer=newTimer(ms/60000);save();closeModal();updateTimerDisplay();toast('Timer set. Ready when you are.');}
}
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;
 const bounds=modal.getBoundingClientRect();
 if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)dismissModal();
});
$('#alarm-layer').addEventListener('cancel',e=>{e.preventDefault();writeAction(()=>dismissAlarm());});
modal.addEventListener('cancel',e=>{e.preventDefault();dismissModal();});
modal.addEventListener('close',()=>{
 if(!modal.open){overlayView=null;pendingRemoval=null;pendingImport=null;modalParents.length=0;}
});
document.addEventListener('keydown',e=>{if(drag){if(e.key==='Escape')finishDrag(false);return;}if(modal.open||e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||view!=='scoreboard')return;
 const slider=e.target.closest('.dial,.player-node');if(slider?.matches('.player-node'))selectPlayer(slider.dataset.id);if(e.key==='+'||e.key==='='||slider&&['ArrowUp','ArrowRight'].includes(e.key)){e.preventDefault();const id=player().id;writeAction(()=>adjust(id,game().settings.step));}
 if(e.key==='-'||slider&&['ArrowDown','ArrowLeft'].includes(e.key)){e.preventDefault();const id=player().id;writeAction(()=>adjust(id,-game().settings.step));}
 if(e.key.toLowerCase()==='z'){e.preventDefault();writeAction(()=>{const u=undoLast(game());if(u){save();updateScoreElements();toast(`Undid ${u.playerName}’s last score change.`);}});}
});
function selectPlayer(id){
 const g=game(),p=g.players.find(p=>p.id===id);if(!p||view!=='scoreboard')return;
 selectedId=p.id;
 const wrap=$('.dial-wrap');wrap.style.setProperty('--player',p.color);wrap.style.setProperty('--dark-ink',scoreInk(p.color));
 $('.selected-label').textContent=p.name;
 document.querySelectorAll('.player-node').forEach(node=>{const selected=node.dataset.id===p.id;node.classList.toggle('selected',selected);node.setAttribute('aria-pressed',selected);});
 document.querySelectorAll('.player-row').forEach(row=>row.classList.toggle('is-selected',row.dataset.row===p.id));
 document.querySelectorAll('.score-button').forEach(button=>{button.dataset.id=p.id;button.setAttribute('aria-label',`${button.classList.contains('positive')?'Add':'Subtract'} ${g.settings.step} ${button.classList.contains('positive')?'to':'from'} ${p.name}`);});
 const positive=$('.score-button.positive');if(positive)positive.disabled=g.status==='completed';
 $('.dial').setAttribute('aria-label',`${p.name} score. Use arrow keys to adjust.`);
 document.querySelectorAll('.score-value').forEach(value=>value.classList.toggle('selected',value.dataset.id===p.id));
 updateScoreElements(false);
}
function paintDialDrag(d,rotation){
 const [x,y]=dialPosition(d.homeAngle+rotation);
 d.node.style.left=`${x}%`;
 d.node.style.top=`${y}%`;
 d.trail.style.setProperty('--trail-image',dialTrail(d.homeAngle,rotation));
}
function showDrag(){
 const d=drag,g=d.gesture;
 d.wrap.classList.add('is-dragging');
 d.screen.classList.add('is-scoring');
 d.node.classList.add('is-dragging');
 paintDialDrag(d,g.rotation);
 updateScoreElements(false,{id:d.id,score:g.score,delta:g.delta});
 $('.drag-hint').textContent=`Release to save · Score ${fmt(g.score)}`;
}
function resetDialVisual(d){
 d.wrap.classList.remove('is-dragging','is-returning');
 d.wrap.style.removeProperty('--return-score-opacity');
 d.node.classList.remove('is-dragging','is-returning');
 d.screen.classList.remove('is-scoring');
 d.node.style.left=d.homeLeft;
 d.node.style.top=d.homeTop;
 d.trail.style.removeProperty('--trail-image');
}
function stopDialReturn(){
 if(!returningDrag)return;
 const d=returningDrag;
 returningDrag=null;
 cancelAnimationFrame(d.returnFrame);
 resetDialVisual(d);
 updateScoreElements(false);
}
function animateDialReturn(d){
 const rotation=d.gesture.rotation;
 if(Math.abs(rotation)<.001||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  resetDialVisual(d);
  return;
 }
 returningDrag=d;
 d.wrap.classList.replace('is-dragging','is-returning');
 d.node.classList.replace('is-dragging','is-returning');
 const duration=Math.min(1000,260+450*Math.abs(rotation)/(Math.PI*2));
 let startedAt;
 function nextFrame(now){
  startedAt??=now;
  const progress=(now-startedAt)/duration;
  if(progress>=1){stopDialReturn();return;}
  // Retrace the drag with a gradual start and finish, independent of scoring.
  const eased=progress*progress*(3-2*progress);
  paintDialDrag(d,rotation*(1-eased));
  d.wrap.style.setProperty('--return-score-opacity',Math.min(1,(1-progress)*4));
  d.returnFrame=requestAnimationFrame(nextFrame);
 }
 d.returnFrame=requestAnimationFrame(nextFrame);
}
function finishDrag(commit){
 if(!drag)return;
 const d=drag;drag=null;
 const hint=$('.drag-hint');if(hint)hint.innerHTML=ic('round')+(game().status==='completed'?'Game complete':'Drag a color to score');
 try{if(d.wrap.hasPointerCapture(d.pointerId))d.wrap.releasePointerCapture(d.pointerId);}catch{}
 if(commit&&d.moved)animateDialReturn(d);
 else resetDialVisual(d);
 if(commit&&d.moved&&d.gesture.delta!==0)writeAction(()=>adjust(d.id,d.gesture.delta),d.node);
 else updateScoreElements(false);
}
function cancelDialInteraction(){
 finishDrag(false);
 stopDialReturn();
}
document.addEventListener('pointerdown',e=>{
 if(drag||modal.open||view!=='scoreboard'||game().status==='completed'||e.button!==0||e.isPrimary===false)return;
 const node=e.target.closest('.player-node'),dial=e.target.closest('.dial');if(!node&&!dial)return;
 const wrap=$('.dial-wrap'),r=wrap.getBoundingClientRect();if(!r.width)return;
 const cx=r.left+r.width/2,cy=r.top+r.height/2,x=e.clientX-cx,y=e.clientY-cy;
 const distance=Math.hypot(x,y)/r.width*440;
 if(!node&&(distance<122||distance>220))return;
 stopDialReturn();
 if(node)selectPlayer(node.dataset.id);
 const p=player(),handle=document.querySelector(`.player-node[data-id="${p.id}"]`);
 e.preventDefault();
 drag={pointerId:e.pointerId,wrap,screen:wrap.closest('.score-screen'),trail:wrap.querySelector('.dial-trail'),node:handle,id:p.id,cx,cy,width:r.width,startX:e.clientX,startY:e.clientY,startedOnNode:!!node,moved:false,homeAngle:Number(handle.dataset.homeAngle),homeLeft:handle.style.left,homeTop:handle.style.top,gesture:beginDial(Math.atan2(y,x),p.score,game().settings.step,game().settings.allowNegative)};
 try{wrap.setPointerCapture(e.pointerId);}catch{}
});
function updateDialPointer(e){
 if(!drag||e.pointerId!==drag.pointerId)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6)return;
 drag.moved=true;e.preventDefault();
 const x=e.clientX-drag.cx,y=e.clientY-drag.cy;
 // Ignore a finger crossing the center, where tiny movements can flip the angle.
 if(Math.hypot(x,y)<drag.width*.15){drag.reanchor=true;return;}
 const angle=Math.atan2(y,x);
 if(drag.reanchor){drag.gesture.angle=angle;drag.reanchor=false;return;}
 const oldScore=drag.gesture.score;moveDial(drag.gesture,angle);drag.moved=true;showDrag();
 if(oldScore!==drag.gesture.score&&state.settings.vibration&&navigator.vibrate)navigator.vibrate(8);
}
document.addEventListener('pointermove',updateDialPointer);
document.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.pointerId)return;updateDialPointer(e);const id=drag.id,edit=drag.startedOnNode&&!drag.moved;suppressDotClickUntil=Date.now()+500;finishDrag(true);if(edit)openPlayerEditor(id);});
document.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.pointerId)finishDrag(false);});
document.addEventListener('lostpointercapture',e=>{if(drag&&e.pointerId===drag.pointerId)finishDrag(false);});
window.addEventListener('blur',cancelDialInteraction);
window.addEventListener('resize',cancelDialInteraction);
function routeLegacyView(){const route=location.hash.slice(1);if(['history','games','templates'].includes(route))openLibrary(route);history.replaceState(null,'',location.pathname+location.search+'#scoreboard');}
window.addEventListener('hashchange',routeLegacyView);
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();installPrompt=e;
 const nativeInstall=$('#native-install');
 if(nativeInstall)nativeInstall.hidden=false;
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')cancelDialInteraction();if(document.visibilityState==='visible'){unlockAudio();timerTick();}});
window.addEventListener('pageshow',timerTick);
function receiveSavedState(raw){
 if(drag)finishDrag(false);
 const next=raw===null?initialState():validateState(JSON.parse(raw));
 const sameGame=next.activeId===state.activeId,oldGame=game(),nextGame=next.games.find(g=>g.id===next.activeId);
 if(alarmGameId&&!next.games.some(g=>g.id===alarmGameId&&g.timer.finished&&!g.timer.alarmed))dismissAlarm(false);
 const rosterChanged=oldGame.players.length!==nextGame.players.length||oldGame.players.some((p,i)=>p.id!==nextGame.players[i].id);
 const editor=$('#player-editor-form'),solo=$('#solo-player-form');
 const alarmShowing=!!modal.querySelector('.alarm-dialog')&&!!alarmGameId;
 if(modal.open&&!alarmShowing&&!overlayView&&(!sameGame||!editor&&!solo&&!$('#new-game-form'))){
  closeModal();
 }
 state=next;savedRaw=raw;unreadableRaw=null;storageWarning='';
 if(!sameGame){selectedId=null;historyPlayer='all';historyLimit=40;}
 else if(rosterChanged&&historyPlayer!=='all'&&!allPlayers(game()).some(p=>p.id===historyPlayer))historyPlayer='all';
 render();
}
window.addEventListener('storage',e=>{
 if(e.storageArea&&e.storageArea!==localStorage||e.key!==STORAGE_KEY&&e.key!==null)return;
 try{
  const raw=e.storageArea||e.key===null?localStorage.getItem(STORAGE_KEY):e.newValue;
  if(raw===savedRaw)return;
  if(unsavedChanges){toast('Another tab saved changes. Export this session before reloading.');return;}
  receiveSavedState(raw);toast('Updated from another tab.');
 }catch{toast('Could not read the change from another tab.');}
});
render();routeLegacyView();if(savedRaw===null&&!storageWarning)writeAction(save);setInterval(timerTick,200);timerTick();
const checkForAppUpdate=startAppUpdates(button=>{
 if(drag||returningDrag||pendingWrites||unsavedChanges||alarmGameId||state.games.some(g=>g.timer.endAt!==null))return false;
 return !modal.open||button?.isConnected&&button.closest('dialog.drawer[open]')===modal;
});
