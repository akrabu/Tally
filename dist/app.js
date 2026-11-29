import {STORAGE_KEY,PALETTE,DEFAULTS,uid,makeGame,initialState,scoreChange,undoLast,remaining,newTimer,validSettings,validateState} from './model.js';
import {beginDial,moveDial,dialArc} from './dial.js';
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
let storageWarning=''; let state;
try{const raw=localStorage.getItem(STORAGE_KEY);state=raw?validateState(JSON.parse(raw)):initialState();}catch(e){state=initialState();storageWarning='Your saved data could not be opened. Export a backup before making changes if you need to recover it.';}
let selectedId=null,view='scoreboard',gameFilter='all',historyPlayer='all',historyLimit=40,toastHandle,drag=null,audioContext,alarmLoop=null,alarmNodes=[],alarmGameId=null,installPrompt=null,pendingImport=null;
const modal=$('#modal');
const game=()=>state.games.find(g=>g.id===state.activeId)||state.games[0];
const player=()=>game().players.find(p=>p.id===selectedId)||game().players[0];
const fmt=n=>new Intl.NumberFormat('en-US').format(n);
const signed=n=>(n>0?'+':'')+fmt(n);
const date=ts=>new Date(ts).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const time=ts=>new Date(ts).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const select=(name,options,attrs='')=>`<div class="select-wrap"><select name="${name}" ${attrs}>${options}</select>${ic('chevron')}</div>`;
const opt=(value,label,current)=>`<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`;
function toast(message){clearTimeout(toastHandle);$('#toast').textContent=message;$('#toast').classList.add('show');toastHandle=setTimeout(()=>$('#toast').classList.remove('show'),3300);}
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));storageWarning='';}catch(e){storageWarning='This browser could not save your changes. Export a full backup in Settings to keep your games.';toast('Could not save. Please export a backup in Settings.');} }
function setView(v){if(location.hash.slice(1)===v){view=v;render();}else location.hash=v;}
function render(){
 if(drag)finishDrag(false);
 window.TallyTheme.apply(state.settings.theme);
 view=['scoreboard','history','games','templates'].includes(location.hash.slice(1))?location.hash.slice(1):'scoreboard';
 $('#navigation').innerHTML=[['scoreboard','grid','Scoreboard'],['history','history','History'],['games','games','Games'],['templates','template','Templates']].map(([v,i,l])=>`<a href="#${v}" class="${view===v?'active':''}" ${view===v?'aria-current="page"':''}>${ic(i)}${l}</a>`).join('');
 const renderers={scoreboard:renderScoreboard,history:renderHistory,games:renderGames,templates:renderTemplates};
 $('#main').innerHTML=(storageWarning?`<div class="storage-warning">${esc(storageWarning)}</div>`:'')+`<div class="page-fade">${renderers[view]()}</div>`;
 arrangeTimer();updateTimerDisplay();
}
function arrangeTimer(){if(view!=='scoreboard')return;const timer=$('.timer-panel');if(!timer)return;const mobile=matchMedia('(max-width:650px)').matches;timer.classList.toggle('mobile-timer',mobile);(mobile?$('.score-layout'):$('.board-panel')).append(timer);}
function renderScoreboard(){const g=game(),p=player();selectedId=p.id;
 const last=g.history.at(-1); const canUndo=g.status==='active'&&g.history.some(e=>e.kind==='score'&&!g.history.some(u=>u.undoOf===e.id));
 const ticks=Array.from({length:60},(_,i)=>{const a=i*6*Math.PI/180;return `<line x1="${220+171*Math.cos(a)}" y1="${220+171*Math.sin(a)}" x2="${220+(i%5===0?177:174)*Math.cos(a)}" y2="${220+(i%5===0?177:174)*Math.sin(a)}"/>`;}).join('');
 const nodes=g.players.map((pl,i)=>{const a=(-90+i*360/g.players.length)*Math.PI/180;const x=50+144/440*100*Math.cos(a),y=50+144/440*100*Math.sin(a);return `<button class="player-node ${pl.id===p.id?'selected':''}" style="left:${x}%;top:${y}%;--player:${pl.color}" data-action="select-player" data-id="${pl.id}" data-home-angle="${a}" aria-label="${esc(pl.name)}: score ${pl.score}. Drag clockwise to add, counterclockwise to subtract." aria-pressed="${pl.id===p.id}"><span class="node-dot"></span><span class="node-score" data-node-score="${pl.id}" style="--ox:${44*Math.cos(a)}px;--oy:${44*Math.sin(a)}px">${fmt(pl.score)}</span></button>`;}).join('');
 return `<div class="page-heading"><div><div class="eyebrow">${ic('games')} A little friendly competition</div><div class="heading-title"><h1>${esc(g.name)}</h1><span class="status-badge ${g.status==='completed'?'complete':''}">${g.status==='completed'?'Finished':'In play'}</span></div><p class="subtitle">${g.players.length} player${g.players.length===1?'':'s'}. One table. Every point counts.</p></div><div class="heading-actions"><button class="button secondary" data-action="save-template">${ic('template')}Save template</button><button class="button primary" data-action="new-game">${ic('plus')}New game</button><button class="icon-button" data-action="game-menu" aria-label="Game options">${ic('more')}</button></div></div>
 <div class="score-layout"><section class="board-panel" aria-label="Score control"><div class="board-top"><span class="board-label">${ic('circle')}The score circle</span><div class="board-top-right"><button class="undo" data-action="undo" ${canUndo?'':'disabled'} title="Undo last score change">${ic('undo')}Undo</button><button class="step-pill" data-action="settings" aria-label="Change score step">STEP ${g.settings.step}${ic('settings')}</button></div></div>
 <div class="dial-wrap" style="--player:${p.color}"><div class="dial" role="slider" tabindex="0" aria-label="${esc(p.name)} score. Use arrow keys to adjust." aria-valuenow="${p.score}" ${g.settings.allowNegative?'':'aria-valuemin="0"'}><svg viewBox="0 0 440 440"><g class="dial-ticks">${ticks}</g><circle class="track" cx="220" cy="220" r="144"/><circle class="active-arc" cx="220" cy="220" r="144" stroke-dasharray="205 905" transform="rotate(${(-90+g.players.findIndex(pl=>pl.id===p.id)*360/g.players.length)-40} 220 220)"/><path class="drag-arc" d=""/></svg></div>${nodes}<div class="dial-center"><div class="selected-label">${esc(p.name)}</div><div class="big-score ${String(p.score).length>5?'small':''}" id="big-score" style="--digits:${fmt(p.score).length}">${fmt(p.score)}</div><div class="score-buttons"><button class="score-button" data-action="subtract" data-id="${p.id}" aria-label="Subtract ${g.settings.step} from ${esc(p.name)}" ${g.status==='completed'||!g.settings.allowNegative&&p.score<=0?'disabled':''}>${ic('minus')}</button><button class="score-button positive" data-action="add" data-id="${p.id}" aria-label="Add ${g.settings.step} to ${esc(p.name)}" ${g.status==='completed'?'disabled':''}>${ic('plus')}</button></div><div class="drag-hint">${ic('round')}${g.status==='completed'?'Game complete':'Drag a color to score'}</div></div></div>
 <p class="dial-caption">${ic('info')}Drag a color: clockwise + · counterclockwise −</p>
 <div class="timer-panel" aria-label="Countdown timer"><div class="timer-details"><div class="timer-title">${ic('timer')}Round timer</div><div class="timer-subtitle" id="timer-status">Ready when you are</div></div><div class="timer-readout"><div class="timer-value" id="timer-value" role="timer" aria-label="Time remaining">05:00</div><div class="timer-buttons"><button class="icon-button" data-action="timer-edit" aria-label="Set countdown duration" title="Set timer">${ic('edit')}</button><button class="icon-button" data-action="timer-reset" aria-label="Reset timer" title="Reset timer">${ic('reset')}</button><button class="icon-button play" data-action="timer-toggle" aria-label="Start timer" id="timer-toggle">${ic('play')}</button></div></div></div></section>
 <aside class="score-sidebar"><section class="side-panel"><div class="side-title"><h2>At the table <span class="count-badge">${g.players.length}</span></h2><button class="text-button" data-action="edit-players">${ic('edit')}Edit players</button></div><div class="player-list">${g.players.map(pl=>`<div class="player-row ${pl.id===p.id?'is-selected':''}" style="--player:${pl.color}" data-row="${pl.id}"><button class="player-identity" data-action="select-player" data-id="${pl.id}"><span class="player-dot"></span><span class="player-name">${esc(pl.name)}</span></button><span class="player-number" data-player-score="${pl.id}">${fmt(pl.score)}</span><div class="row-actions"><button data-action="subtract" data-id="${pl.id}" aria-label="Subtract ${g.settings.step} from ${esc(pl.name)}" ${g.status==='completed'||!g.settings.allowNegative&&pl.score<=0?'disabled':''}>${ic('minus')}</button><button data-action="add" data-id="${pl.id}" aria-label="Add ${g.settings.step} to ${esc(pl.name)}" ${g.status==='completed'?'disabled':''}>${ic('plus')}</button></div></div>`).join('')}</div><div class="players-foot"><span>Total points on the table</span><strong id="total-score">${fmt(g.players.reduce((s,p)=>s+p.score,0))}</strong></div></section>
 <div class="note-card"><div class="note-icon">${ic('shield')}</div><div><h3>Your game, kept safe.</h3><p>Every point is saved automatically on this device. Pick up right where you left off.</p></div></div><div class="shortcut-note">${ic('keyboard')}Quick score with <kbd>−</kbd> and <kbd>+</kbd></div></aside></div>
 <div class="score-bottom"><span>${ic('users')}${g.players.length} of 12 seats filled</span><span>${ic('history')}<a href="#history">${g.history.length} score change${g.history.length===1?'':'s'}</a></span><span class="last-move">${last?`Last move · ${esc(last.playerName)} ${signed(last.delta)}`:'A fresh start. Let the games begin.'}</span></div>`;
}
function renderGames(){const games=state.games.filter(g=>gameFilter==='all'||g.status===gameFilter).sort((a,b)=>b.updatedAt-a.updatedAt);
 return `<div class="page-heading"><div><div class="eyebrow">${ic('games')}Good times, on record</div><h1>Your games</h1><p class="page-intro">Start something new. Or pick up where you left off.</p></div><div class="heading-actions"><button class="button primary" data-action="new-game">${ic('plus')}New game</button></div></div><div class="toolbar"><div class="tabs" aria-label="Filter games">${[['all','All games'],['active','In play'],['completed','Finished']].map(([v,l])=>`<button data-action="filter-games" data-filter="${v}" class="${v===gameFilter?'active':''}" aria-pressed="${v===gameFilter}">${l} <span class="count-badge">${state.games.filter(g=>v==='all'||g.status===v).length}</span></button>`).join('')}</div><span class="card-meta">${ic('shield')}Saved automatically on this device</span></div>${games.length?`<div class="game-grid">${games.map(g=>`<article class="game-card ${g.id===state.activeId?'current':''}"><div class="card-top"><div class="card-icon">${ic(g.status==='completed'?'trophy':'games')}</div><span class="status-badge ${g.status==='completed'?'complete':''}">${g.status==='completed'?'Finished':g.id===state.activeId?'Current game':'In play'}</span></div><h2>${esc(g.name)}</h2><div class="card-meta">${g.players.length} players <span>·</span> ${g.history.length} score changes</div><div class="card-colors">${g.players.map(p=>`<span style="background:${p.color}" title="${esc(p.name)}: ${p.score}"></span>`).join('')}</div><div class="card-footer"><span class="card-meta">${date(g.updatedAt)}</span><button class="button ${g.id===state.activeId?'primary':'secondary'}" data-action="open-game" data-id="${g.id}">${g.status==='completed'?'View game':g.id===state.activeId?'Back to game':'Resume game'}</button></div></article>`).join('')}</div>`:`<div class="empty-state">${ic('games')}<h2>No ${gameFilter==='completed'?'finished':'active'} games yet</h2><p>${gameFilter==='completed'?'Finished games and every score change will stay right here.':'Your next game night starts with a fresh scorecard.'}</p><button class="button primary" data-action="new-game">${ic('plus')}Start a game</button></div>`}`;
}
function renderTemplates(){return `<div class="page-heading"><div><div class="eyebrow">${ic('template')}Set up once. Play again.</div><h1>Your templates</h1><p class="page-intro">Keep your favorite players and rules ready for the next round.</p></div><div class="heading-actions"><button class="button primary" data-action="save-template">${ic('plus')}Save current setup</button></div></div><div class="template-grid">${state.templates.map(t=>`<article class="template-card"><div class="card-top"><div class="card-icon">${ic('template')}</div><button class="icon-button" data-action="delete-template" data-id="${t.id}" aria-label="Delete ${esc(t.name)} template">${ic('trash')}</button></div><h2>${esc(t.name)}</h2><div class="card-meta">${t.players.length} players <span>·</span> Step ${t.settings.step} <span>·</span> ${t.minutes} min</div><div class="card-colors">${t.players.map(p=>`<span style="background:${p.color}" title="${esc(p.name)}"></span>`).join('')}</div><div class="card-footer"><span class="card-meta">Starts at ${fmt(t.startingScore)}</span><button class="button secondary" data-action="use-template" data-id="${t.id}">Use template</button></div></article>`).join('')}<button class="add-template" data-action="save-template">${ic('plus')}<span>Save your current setup</span><small>Players, colors, score step, and timer.</small></button></div>${!state.templates.length?`<div class="tip">${ic('info')} A template saves your setup with fresh scores. Your existing games and history stay in Games.</div>`:''}`;}
function renderHistory(){const g=game(),events=g.history.filter(e=>historyPlayer==='all'||e.playerId===historyPlayer);const add=events.reduce((s,e)=>s+Math.max(0,e.delta),0),subtract=events.reduce((s,e)=>s+Math.abs(Math.min(0,e.delta)),0);const ps=g.players.filter(p=>historyPlayer==='all'||p.id===historyPlayer);const shown=[...events].reverse().slice(0,historyLimit);let lastDate='';
 return `<div class="page-heading"><div><div class="eyebrow">${ic('history')}Every move has a story</div><h1>Score history</h1><p class="page-intro">The ups, the downs, and everything in between.</p></div><div class="heading-actions"><button class="button secondary" data-action="export-game">${ic('download')}Export history</button></div></div><div class="toolbar"><div class="history-filters">${select('history-game',state.games.map(x=>opt(x.id,x.name,state.activeId)).join(''),'aria-label="Select game history"')}${select('history-player',opt('all','All colors',historyPlayer)+g.players.map(p=>opt(p.id,p.name,historyPlayer)).join(''),'aria-label="Filter history by player"')}</div><span class="status-badge ${g.status==='completed'?'complete':''}">${g.status==='completed'?'Finished':'In play'}</span></div><div class="history-stats"><div class="stat-card"><div class="stat-label">${ic('plus')}Points added</div><div class="stat-value positive">+${fmt(add)}</div></div><div class="stat-card"><div class="stat-label">${ic('minus')}Points subtracted</div><div class="stat-value negative">−${fmt(subtract)}</div></div><div class="stat-card"><div class="stat-label">${ic('history')}Score changes</div><div class="stat-value">${fmt(events.length)}</div></div></div><section class="history-panel"><h2 class="section-title">By color <small>All changes, including undos</small></h2><table><thead><tr><th>PLAYER</th><th>ADDED</th><th>SUBTRACTED</th><th>SCORE</th></tr></thead><tbody>${ps.map(p=>{const ev=events.filter(e=>e.playerId===p.id),a=ev.reduce((s,e)=>s+Math.max(0,e.delta),0),d=ev.reduce((s,e)=>s+Math.abs(Math.min(0,e.delta)),0);return `<tr style="--player:${p.color}"><td><span class="player-identity"><span class="player-dot"></span>${esc(p.name)}</span></td><td class="positive">+${fmt(a)}</td><td class="negative">−${fmt(d)}</td><td>${fmt(p.score)}</td></tr>`;}).join('')}</tbody></table></section><section class="history-panel"><h2 class="section-title">The play-by-play <small>Most recent first</small></h2>${shown.length?`<div class="history-events">${shown.map(e=>{const day=date(e.at),header=day!==lastDate?`<div class="history-date">${day}</div>`:'';lastDate=day;return `${header}<div class="event-row" style="--player:${e.color}"><span class="event-icon">${ic(e.kind==='undo'?'undo':e.delta>0?'plus':'minus')}</span><div class="event-main"><strong>${esc(e.playerName)}</strong> ${e.kind==='undo'?'undid a score change':e.delta>0?'added points':'subtracted points'}<small>${time(e.at)} · ${fmt(e.before)} to ${fmt(e.after)}</small></div><div class="event-score">${signed(e.delta)}<small>Score ${fmt(e.after)}</small></div></div>`;}).join('')}</div>${events.length>historyLimit?`<button class="load-more" data-action="more-history">Show more changes</button>`:''}`:`<div class="history-empty">No score changes yet. Every plus and minus will appear here.</div>`}</section>`;
}
function updateScoreElements(flash=true,preview=null){const g=game(),p=player();
 const shownScore=pl=>preview&&pl.id===preview.id?preview.score:pl.score;
 const displayed=preview?signed(preview.delta):fmt(p.score);
 if(view!=='scoreboard')return;
 const big=$('#big-score');if(!big)return;
 big.textContent=displayed;big.style.setProperty('--digits',displayed.length);big.classList.toggle('small',displayed.length>5);if(flash){big.classList.remove('score-flash');void big.offsetWidth;big.classList.add('score-flash');}
 $('.dial').setAttribute('aria-valuenow',shownScore(p));
 for(const pl of g.players){document.querySelector(`[data-player-score="${pl.id}"]`).textContent=fmt(shownScore(pl));document.querySelector(`[data-node-score="${pl.id}"]`).textContent=fmt(shownScore(pl));document.querySelector(`[data-action="select-player"].player-node[data-id="${pl.id}"]`).setAttribute('aria-label',`${pl.name}: score ${shownScore(pl)}. Drag clockwise to add, counterclockwise to subtract.`);document.querySelectorAll(`[data-action="subtract"][data-id="${pl.id}"]`).forEach(b=>b.disabled=g.status==='completed'||!g.settings.allowNegative&&shownScore(pl)<=0);}
 $('#total-score').textContent=fmt(g.players.reduce((s,p)=>s+shownScore(p),0));
 $('.undo').disabled=!g.history.some(e=>e.kind==='score'&&!g.history.some(u=>u.undoOf===e.id));
 const last=g.history.at(-1);$('.score-bottom a').textContent=`${g.history.length} score change${g.history.length===1?'':'s'}`;
 $('.last-move').textContent=last?`Last move · ${last.playerName} ${signed(last.delta)}`:'A fresh start. Let the games begin.';
}
function adjust(id,amount){const g=game();const e=scoreChange(g,id,amount);if(!e){if(g.status==='completed')toast('This game is finished. Reopen it in game options to keep scoring.');else if(amount<0)toast('Scores stop at zero. Allow negative scores in Settings.');else toast('That score is too large.');return;}
 save();updateScoreElements();$('#score-announcement').textContent=`${e.playerName}: ${fmt(e.after)}. ${signed(e.delta)} points.`;
 if(state.settings.vibration&&navigator.vibrate)navigator.vibrate(8);
}
function modalHeader(title,description=''){return `<div class="modal-heading"><div><h2 id="modal-title">${title}</h2>${description?`<p>${description}</p>`:''}</div><button class="icon-button" data-action="close-modal" aria-label="Close dialog">${ic('close')}</button></div>`;}
function openModal(content,drawer=false){if(drag)finishDrag(false);modal.classList.toggle('drawer',drawer);modal.innerHTML=content;if(!modal.open)modal.showModal();modal.scrollTop=0;}
function closeModal(){modal.close();modal.classList.remove('drawer');if(alarmGameId)stopAlarm();}
function switchField(name,checked,label,description){return `<div class="toggle-row"><div><label for="setting-${name}">${label}</label><p>${description}</p></div><label class="switch"><input type="checkbox" id="setting-${name}" name="${name}" ${checked?'checked':''} aria-label="${label}"><span></span></label></div>`;}
function openSettings(){const s=state.settings,g=game();openModal(`${modalHeader('Make it your game.','A few small settings. A scorekeeper that feels like yours.')}<form id="settings-form"><section class="settings-section appearance-section"><h3>Appearance</h3><fieldset class="theme-picker"><legend class="sr-only">Color theme</legend>${[['system','monitor','System'],['light','sun','Light'],['dark','moon','Dark']].map(([value,icon,label])=>`<label><input type="radio" name="theme" value="${value}" ${s.theme===value?'checked':''}><span>${ic(icon)}${label}</span></label>`).join('')}</fieldset><p class="settings-caption">System follows your device’s light or dark appearance.</p></section><section class="settings-section"><h3>Scoring</h3><div class="field-row"><div class="field"><label for="setting-step">Score step</label><input id="setting-step" name="step" type="number" min="1" max="1000000" step="1" value="${g.settings.step}" required><p class="form-hint">Points per tap or turn.</p></div><div class="field"><label for="setting-minutes">Default timer <small>(min)</small></label><input id="setting-minutes" name="defaultMinutes" type="number" min="1" max="1440" value="${s.defaultMinutes}" step="any" required><p class="form-hint">For your next game.</p></div></div>${switchField('allowNegative',g.settings.allowNegative,'Allow negative scores','Let scores go below zero.') }<p class="settings-caption">Scoring settings apply to this game and new games. Existing scores and history stay as they are.</p></section><section class="settings-section"><h3>Timer & feedback</h3>${switchField('sound',s.sound,'Timer alarm','Play a repeating chime when time is up.')}${switchField('vibration',s.vibration,'Haptic feedback','A little tap for each point, on supported devices.')}<button type="button" class="text-button" data-action="test-alarm" style="margin-top:12px">${ic('volume')}Test alarm sound</button></section><div class="setting-saved" id="settings-save-state">${ic('check')}Changes save automatically</div></form><section class="settings-section"><h3>Take it with you</h3><div class="settings-actions"><button class="button" data-action="export-settings">${ic('download')}Export settings</button><button class="button" data-action="import-settings">${ic('upload')}Import settings</button><button class="button" data-action="export-backup">${ic('archive')}Export full backup</button><button class="button" data-action="import-backup">${ic('upload')}Restore full backup</button></div><p class="settings-caption">A full backup includes all games, score history, templates, and settings. Use it to move to another device.</p></section><section class="settings-section"><h3>Always ready to play</h3><div class="settings-actions"><button class="button" data-action="install">${ic('install')}Install Tally</button></div><p class="settings-caption">On iPhone or iPad, use Share → Add to Home Screen. Offline access is available after your first visit.</p></section><div class="settings-footer"><strong>tally.</strong><span>A place for every point. v1.0</span></div>`,true);}
function settingsChange(){const form=$('#settings-form');if(!form)return;if(!form.reportValidity())return;const fd=new FormData(form);const next={theme:fd.get('theme')||'system',step:Number(fd.get('step')),allowNegative:fd.has('allowNegative'),defaultMinutes:Number(fd.get('defaultMinutes')),sound:fd.has('sound'),vibration:fd.has('vibration')};try{state.settings=validSettings(next);game().settings={step:next.step,allowNegative:next.allowNegative};save();$('#settings-save-state').innerHTML=ic('check')+'Settings saved';render();}catch(e){toast(e.message);}}
function playerInputs(players){return players.map((p,i)=>`<div class="player-edit-row"><input type="color" name="color-${i}" value="${esc(p.color||p.hex)}" aria-label="Player ${i+1} color"><input name="player-${i}" value="${esc(p.name)}" maxlength="40" required aria-label="Player ${i+1} name" placeholder="Player ${i+1}"></div>`).join('');}
function openNewGame(templateId=null){const t=state.templates.find(t=>t.id===templateId);const players=t?t.players:PALETTE.slice(0,6).map(p=>({name:p.name,color:p.hex}));const s=t?t.settings:state.settings;
 openModal(`${modalHeader('A fresh scorecard.','Gather your people. We’ll take care of the points.')}<form id="new-game-form">${state.templates.length?`<div class="template-chooser"><label for="template-choice">Start with a template</label>${select('template',opt('','Blank scorecard',t?t.id:'')+state.templates.map(x=>opt(x.id,x.name,t?t.id:'')).join(''),'id="template-choice"')}</div>`:''}<div class="field"><label for="game-name">Game name</label><input name="name" id="game-name" value="${esc(t?t.name:'Game night')}" maxlength="80" required placeholder="e.g. Sunday game night"></div><div class="field-row"><div class="field"><label for="player-count">Players</label>${select('count',Array.from({length:12},(_,i)=>opt(String(i+1),`${i+1} player${i?'s':''}`,String(players.length))).join(''),'id="player-count"')}</div><div class="field"><label for="starting-score">Starting score</label><input name="startingScore" id="starting-score" type="number" step="1" min="${s.allowNegative?'-999999999':'0'}" max="999999999" value="${t?t.startingScore:0}" required></div></div><div class="field-row"><div class="field"><label for="new-step">Score step</label><input name="step" id="new-step" type="number" min="1" max="1000000" value="${s.step}" required></div><div class="field"><label for="new-minutes">Timer <small>(minutes)</small></label><input name="minutes" id="new-minutes" type="number" step="any" min="0.016666666666666666" max="1440" value="${t?t.minutes:state.settings.defaultMinutes}" required></div></div><label>Your players <small> · Names and colors are yours to change</small></label><div class="player-edit-list" id="new-player-list">${playerInputs(players)}</div>${switchField('allowNegative',s.allowNegative,'Allow negative scores','A little room below zero, if your game needs it.')}<div class="form-actions"><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button class="button primary" type="submit">${ic('plus')}Start game</button></div></form>`);
}
function openEditPlayers(){const g=game();openModal(`${modalHeader('Your side of the table.','Give every player a name and a color.')}<form id="edit-players-form"><div class="player-edit-list" style="max-height:55vh">${playerInputs(g.players)}</div><p class="form-hint">${g.players.length} players. To change the number of seats, start a new game. Past history keeps the names and colors used at the time.</p><div class="form-actions"><button class="button secondary" type="button" data-action="close-modal">Cancel</button><button class="button primary">Save players</button></div></form>`);}
function openSaveTemplate(){const g=game();openModal(`${modalHeader('Keep a good thing going.','Save these players and rules. Next time, start with fresh scores.')}<form id="template-form"><div class="field"><label for="template-name">Template name</label><input name="name" id="template-name" maxlength="80" required value="${esc(g.name)}"></div><div class="field"><label for="template-start">Starting score</label><input name="startingScore" id="template-start" type="number" min="${g.settings.allowNegative?'-999999999':'0'}" max="999999999" step="1" value="${g.players[0].startScore}" required></div><div class="tip">${g.players.length} players · Step ${g.settings.step} · ${g.timer.durationMs/60000} min timer<br>${g.settings.allowNegative?'Negative scores allowed':'Scores stop at zero'}. Player names and colors included.</div><div class="form-actions"><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button class="button primary">${ic('template')}Save template</button></div></form>`);}
function gameMenu(){const g=game();openModal(`${modalHeader('A little game management.',esc(g.name))}<form id="rename-form"><div class="field"><label for="rename-game">Game name</label><input name="name" id="rename-game" maxlength="80" value="${esc(g.name)}" required></div><button class="button secondary" style="width:100%">${ic('edit')}Rename game</button></form><div class="settings-section"><h3>Game actions</h3><div class="settings-actions"><button class="button" data-action="save-template">${ic('template')}Save setup as template</button><button class="button" data-action="${g.status==='active'?'finish-game':'reopen-game'}">${ic(g.status==='active'?'trophy':'play')}${g.status==='active'?'Finish game & keep history':'Reopen game'}</button><button class="button" data-action="export-game">${ic('download')}Export this game’s history</button><button class="button danger" data-action="delete-game">${ic('trash')}Delete game</button></div><p class="settings-caption">Finishing a game keeps its scores and complete history. You can reopen it any time.</p></div>`);}
function confirmDialog(title,description,action,label,danger=false,id=''){openModal(`${modalHeader(esc(title),esc(description))}<div class="form-actions"><button class="button secondary" data-action="close-modal">Cancel</button><button class="button ${danger?'danger':'primary'}" data-action="${action}" ${id?`data-id="${esc(id)}"`:''}>${esc(label)}</button></div>`);}
function openTimerEdit(){const t=game().timer,total=Math.round(t.durationMs/1000);openModal(`${modalHeader('Make a little time.','Set the countdown for this game. Changing it resets the timer.')}<form id="timer-form"><div class="timer-edit-inputs"><div class="field"><label for="timer-minutes">Minutes</label><input name="minutes" id="timer-minutes" type="number" min="0" max="1440" step="1" value="${Math.floor(total/60)}" required></div><div class="field"><label for="timer-seconds">Seconds</label><input name="seconds" id="timer-seconds" type="number" min="0" max="59" step="1" value="${total%60}" required></div></div><div class="presets">${[1,3,5,10].map(m=>`<button type="button" data-action="timer-preset" data-minutes="${m}">${m} min</button>`).join('')}</div><p class="form-hint">The timer keeps its place through refreshes and tab switches. Keep the app open to hear the alarm; a sleeping or closed device may delay it.</p><div class="form-actions"><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button class="button primary">Set timer</button></div></form>`);}
function updateTimerDisplay(){if(view!=='scoreboard')return;const el=$('#timer-value');if(!el)return;const t=game().timer;const total=Math.ceil(remaining(t)/1000);const h=Math.floor(total/3600),m=Math.floor(total%3600/60),s=total%60;
 el.textContent=h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
 el.classList.toggle('expired',t.finished);$('#timer-status').textContent=t.finished?'Time’s up. Nice round!':t.endAt!==null?'A little time to make your move.':t.remainingMs<t.durationMs?'Paused. Take your time.':'Ready when you are';
 const btn=$('#timer-toggle');btn.innerHTML=ic(t.endAt!==null?'pause':'play');btn.setAttribute('aria-label',t.endAt!==null?'Pause timer':t.finished?'Restart timer':'Start timer');
}
async function unlockAudio(){try{if(!audioContext)audioContext=new(window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')await audioContext.resume();return audioContext.state==='running';}catch(e){return false;}}
function chime(){if(!audioContext||audioContext.state!=='running')return;[0,.22,.44].forEach((delay,i)=>{const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),at=audioContext.currentTime+delay;oscillator.type='sine';oscillator.frequency.value=[660,830,990][i];gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.16,at+.02);gain.gain.exponentialRampToValueAtTime(.001,at+.55);oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(at);oscillator.stop(at+.6);alarmNodes.push(oscillator);oscillator.onended=()=>{alarmNodes=alarmNodes.filter(n=>n!==oscillator);oscillator.disconnect();gain.disconnect();};});}
function stopAlarm(){clearInterval(alarmLoop);alarmLoop=null;for(const o of [...alarmNodes])try{o.stop();}catch{}alarmNodes=[];if(alarmGameId){const g=state.games.find(g=>g.id===alarmGameId);if(g)g.timer.alarmed=true;save();}alarmGameId=null;}
function showAlarm(g){if(alarmGameId)return;alarmGameId=g.id;if(state.settings.sound){unlockAudio().then(ok=>{if(ok&&alarmGameId)chime();});alarmLoop=setInterval(()=>{if(state.settings.sound)chime();},2400);}if(state.settings.vibration&&navigator.vibrate)navigator.vibrate([200,100,200]);openModal(`<div class="alarm-dialog"><div class="alarm-symbol">${ic('bell')}</div><h2 id="modal-title">Time’s up!</h2><p>${esc(g.name)}’s round is over.<br>One more round? We thought so.</p><button class="button primary" data-action="dismiss-alarm">${ic('check')}Got it</button><button class="button quiet" style="width:100%;margin-top:10px" data-action="restart-alarm" data-id="${g.id}">${ic('reset')}Restart countdown</button></div>`);}
function timerTick(){for(const g of state.games){const t=g.timer;if(t.endAt!==null&&Date.now()>=t.endAt){t.remainingMs=0;t.endAt=null;t.finished=true;t.alarmed=false;save();}if(t.finished&&!t.alarmed&&!alarmGameId){showAlarm(g);break;}}updateTimerDisplay();}
function toggleTimer(){const t=game().timer;if(t.endAt!==null){t.remainingMs=remaining(t);t.endAt=null;}else{unlockAudio();if(t.remainingMs<=0||t.finished){t.remainingMs=t.durationMs;t.finished=false;t.alarmed=false;}t.endAt=Date.now()+t.remainingMs;}save();updateTimerDisplay();}
function download(data,name,type='application/json'){const blob=new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Export downloaded.');}
function exportGame(){const g=game();const csvCell=s=>'"'+String(s??'').replace(/"/g,'""')+'"';const rows=[['Game','Date','Player','Color','Change','Before','After','Action'],...g.history.map(e=>[g.name,new Date(e.at).toISOString(),e.playerName,e.color,e.delta,e.before,e.after,e.kind])];download('\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n'),`tally-history-${new Date().toISOString().slice(0,10)}.csv`,'text/csv;charset=utf-8');}
function requestImport(type){$('#import-file').dataset.type=type;$('#import-file').value='';$('#import-file').click();}
async function readImport(file,type){if(!file)return;if(file.size>20*1024*1024){toast('Please choose a JSON file smaller than 20 MB.');return;}try{const data=JSON.parse(await file.text());if(type==='settings'){if(data.type!=='tally-settings'||data.version!==1)throw new Error('Please choose a Tally settings export.');pendingImport={type,settings:validSettings(data.settings)};confirmDialog('Import these settings?',`Score step ${pendingImport.settings.step}. Negative scores ${pendingImport.settings.allowNegative?'allowed':'off'}. Default timer ${pendingImport.settings.defaultMinutes} minutes. Theme: ${pendingImport.settings.theme}. Applies to the current game and new games.`,'confirm-import','Import settings');}else{pendingImport={type,state:validateState(data)};confirmDialog('Restore this backup?',`This replaces the games, history, templates, and settings on this device with ${pendingImport.state.games.length} saved games and ${pendingImport.state.templates.length} templates. Export your current backup first if you want to keep it.`,'confirm-import','Restore backup',true);}}catch(e){toast(e instanceof SyntaxError?'This is not a valid JSON file.':e.message);}}

// One event layer keeps all views and dialogs working without per-render listeners.
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const action=b.dataset.action,id=b.dataset.id;
 if(drag)finishDrag(false);
 switch(action){
 case 'select-player':selectPlayer(id);break;
 case 'add':adjust(id,game().settings.step);break;
 case 'subtract':adjust(id,-game().settings.step);break;
 case 'undo':{const event=undoLast(game());if(event){save();updateScoreElements();toast(`Undid ${event.playerName}’s last score change.`);}else toast('No score changes to undo.');break;}
 case 'settings':openSettings();break;
 case 'close-modal':closeModal();break;
 case 'new-game':openNewGame();break;
 case 'save-template':openSaveTemplate();break;
 case 'edit-players':openEditPlayers();break;
 case 'game-menu':gameMenu();break;
 case 'open-game':state.activeId=id;selectedId=null;historyPlayer='all';save();setView('scoreboard');break;
 case 'filter-games':gameFilter=b.dataset.filter;render();break;
 case 'use-template':openNewGame(id);break;
 case 'delete-template':{const t=state.templates.find(t=>t.id===id);if(t)confirmDialog('Delete this template?',`“${t.name}” will be removed. Games created from it keep their scores and history.`,'confirm-delete-template','Delete template',true,id);break;}
 case 'confirm-delete-template':state.templates=state.templates.filter(t=>t.id!==id);save();closeModal();render();toast('Template deleted.');break;
 case 'finish-game':confirmDialog('Call it a good game?',`“${game().name}” will be marked as finished. Every score and change stays saved. You can reopen it any time.`,'confirm-finish','Finish game');break;
 case 'confirm-finish':{const g=game();g.status='completed';g.updatedAt=Date.now();if(g.timer.endAt!==null){g.timer.remainingMs=remaining(g.timer);g.timer.endAt=null;}save();closeModal();render();toast('Good game. Your scores and history are saved.');break;}
 case 'reopen-game':game().status='active';game().updatedAt=Date.now();save();closeModal();render();toast('Back in play.');break;
 case 'delete-game':confirmDialog('Delete this game?',`“${game().name}” and all of its score history will be permanently removed from this device.`,'confirm-delete-game','Delete game',true);break;
 case 'confirm-delete-game':{const old=state.activeId;state.games=state.games.filter(g=>g.id!==old);if(!state.games.length)state.games.push(makeGame({settings:state.settings}));state.activeId=state.games[0].id;selectedId=null;historyPlayer='all';save();closeModal();setView('games');toast('Game deleted.');break;}
 case 'timer-toggle':toggleTimer();break;
 case 'timer-reset':{const t=game().timer;if(t.endAt!==null)confirmDialog('Reset the countdown?','The running timer will stop and return to its full duration.','confirm-timer-reset','Reset timer');else{game().timer=newTimer(t.durationMs/60000);save();updateTimerDisplay();}break;}
 case 'confirm-timer-reset':game().timer=newTimer(game().timer.durationMs/60000);save();closeModal();updateTimerDisplay();toast('Timer reset.');break;
 case 'timer-edit':openTimerEdit();break;
 case 'timer-preset':$('#timer-minutes').value=b.dataset.minutes;$('#timer-seconds').value=0;break;
 case 'dismiss-alarm':closeModal();break;
 case 'restart-alarm':{const g=state.games.find(g=>g.id===id);closeModal();if(g){g.timer=newTimer(g.timer.durationMs/60000);g.timer.endAt=Date.now()+g.timer.durationMs;unlockAudio();save();updateTimerDisplay();}break;}
 case 'test-alarm':if(await unlockAudio())chime();else toast('Sound is unavailable in this browser.');break;
 case 'export-settings':download({type:'tally-settings',version:1,settings:{...state.settings,...game().settings}},'tally-settings.json');break;
 case 'export-backup':download(state,`tally-backup-${new Date().toISOString().slice(0,10)}.json`);break;
 case 'export-game':exportGame();break;
 case 'import-settings':requestImport('settings');break;
 case 'import-backup':requestImport('backup');break;
 case 'confirm-import':if(pendingImport){stopAlarm();if(pendingImport.type==='settings'){state.settings=pendingImport.settings;game().settings={step:state.settings.step,allowNegative:state.settings.allowNegative};}else{state=pendingImport.state;selectedId=null;historyPlayer='all';}pendingImport=null;save();closeModal();render();toast('Import complete. You’re ready to play.');}break;
 case 'more-history':historyLimit+=40;render();break;
 case 'install':if(installPrompt){await installPrompt.prompt();const result=await installPrompt.userChoice;if(result.outcome==='accepted')toast('Tally is ready for your home screen.');installPrompt=null;}else{toast(matchMedia('(display-mode: standalone)').matches?'Tally is already running as an app.':'Use your browser menu to install. On iPhone: Share → Add to Home Screen.');}break;
 }
});
document.addEventListener('change',e=>{const el=e.target;
 if(el.closest('#settings-form')){if(el.name==='theme'){state.settings.theme=el.value;window.TallyTheme.apply(el.value);save();$('#settings-save-state').innerHTML=ic('check')+'Settings saved';}else settingsChange();}
 if(el.name==='template'&&el.closest('#new-game-form'))openNewGame(el.value);
 if(el.name==='count'&&el.closest('#new-game-form')){const n=Number(el.value),list=$('#new-player-list');const existing=Array.from(list.querySelectorAll('input[type=text],input:not([type])')).map((inp,i)=>({name:inp.value,color:list.querySelector(`[name="color-${i}"]`).value}));const ps=Array.from({length:n},(_,i)=>existing[i]||{name:PALETTE[i].name,color:PALETTE[i].hex});list.innerHTML=playerInputs(ps);}
 if(el.name==='allowNegative'&&el.closest('#new-game-form')){$('#starting-score').min=el.checked?'-999999999':'0';if(!el.checked&&Number($('#starting-score').value)<0)$('#starting-score').value=0;}
 if(el.name==='history-game'){state.activeId=el.value;selectedId=null;historyPlayer='all';historyLimit=40;save();render();}
 if(el.name==='history-player'){historyPlayer=el.value;historyLimit=40;render();}
 if(el.id==='import-file')readImport(el.files[0],el.dataset.type);
});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,fd=new FormData(f);
 if(f.id==='settings-form'){settingsChange();return;}
 if(f.id==='new-game-form'){const count=Number(fd.get('count')),step=Number(fd.get('step')),startingScore=Number(fd.get('startingScore')),minutes=Number(fd.get('minutes')),allowNegative=fd.has('allowNegative');if(!fd.get('name').trim()){toast('Give your game a name.');return;}if(!Number.isSafeInteger(startingScore)||!Number.isSafeInteger(step)||step<1||step>1000000||!Number.isFinite(minutes)||minutes<1/60||minutes>1440||!allowNegative&&startingScore<0)return;
 const ps=Array.from({length:count},(_,i)=>({name:String(fd.get(`player-${i}`)).trim(),color:String(fd.get(`color-${i}`))}));if(ps.some(p=>!p.name)){toast('Give each player a name.');return;}
 const g=makeGame({name:fd.get('name'),count,startingScore,players:ps,settings:{step,allowNegative},minutes});state.games.unshift(g);state.activeId=g.id;selectedId=null;historyPlayer='all';save();closeModal();setView('scoreboard');toast('New game. Fresh possibilities.');
 }
 if(f.id==='edit-players-form'){if(game().players.some((p,i)=>!String(fd.get(`player-${i}`)).trim())){toast('Give each player a name.');return;}game().players.forEach((p,i)=>{p.name=String(fd.get(`player-${i}`)).trim();p.color=fd.get(`color-${i}`);});game().updatedAt=Date.now();save();closeModal();render();toast('Your players are ready.');}
 if(f.id==='template-form'){const name=String(fd.get('name')).trim();if(!name){toast('Give your template a name.');return;}const g=game();state.templates.push({id:uid(),name,players:g.players.map(p=>({name:p.name,color:p.color})),settings:{...g.settings},startingScore:Number(fd.get('startingScore')),minutes:g.timer.durationMs/60000});save();closeModal();render();toast('Template saved. Ready for a rematch.');}
 if(f.id==='rename-form'){const name=String(fd.get('name')).trim();if(!name){toast('Give your game a name.');return;}game().name=name;game().updatedAt=Date.now();save();closeModal();render();toast('Game renamed.');}
 if(f.id==='timer-form'){const ms=(Number(fd.get('minutes'))*60+Number(fd.get('seconds')))*1000;if(!Number.isSafeInteger(ms)||ms<1000||ms>86400000){toast('Set a timer between 1 second and 24 hours.');return;}game().timer=newTimer(ms/60000);save();closeModal();updateTimerDisplay();toast('Timer set. Ready when you are.');}
});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();}});
modal.addEventListener('cancel',()=>{if(alarmGameId)stopAlarm();});
modal.addEventListener('close',()=>{if(alarmGameId)stopAlarm();});
document.addEventListener('keydown',e=>{if(drag){if(e.key==='Escape')finishDrag(false);return;}if(modal.open||e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||view!=='scoreboard')return;
 const slider=e.target.closest('.dial,.player-node');if(slider?.matches('.player-node'))selectPlayer(slider.dataset.id);if(e.key==='+'||e.key==='='||slider&&['ArrowUp','ArrowRight'].includes(e.key)){e.preventDefault();adjust(player().id,game().settings.step);}
 if(e.key==='-'||slider&&['ArrowDown','ArrowLeft'].includes(e.key)){e.preventDefault();adjust(player().id,-game().settings.step);}
 if(e.key.toLowerCase()==='z'){e.preventDefault();const u=undoLast(game());if(u){save();updateScoreElements();toast(`Undid ${u.playerName}’s last score change.`);}}
});
function selectPlayer(id){
 const g=game(),p=g.players.find(p=>p.id===id);if(!p||view!=='scoreboard')return;
 selectedId=p.id;
 const wrap=$('.dial-wrap');wrap.style.setProperty('--player',p.color);
 $('.selected-label').textContent=p.name;
 document.querySelectorAll('.player-node').forEach(node=>{const selected=node.dataset.id===p.id;node.classList.toggle('selected',selected);node.setAttribute('aria-pressed',selected);});
 document.querySelectorAll('.player-row').forEach(row=>row.classList.toggle('is-selected',row.dataset.row===p.id));
 document.querySelectorAll('.score-button').forEach(button=>{button.dataset.id=p.id;button.setAttribute('aria-label',`${button.classList.contains('positive')?'Add':'Subtract'} ${g.settings.step} ${button.classList.contains('positive')?'to':'from'} ${p.name}`);});
 $('.score-button.positive').disabled=g.status==='completed';
 $('.dial').setAttribute('aria-label',`${p.name} score. Use arrow keys to adjust.`);
 const angle=-90+g.players.findIndex(pl=>pl.id===p.id)*360/g.players.length-40;
 $('.active-arc').setAttribute('transform',`rotate(${angle} 220 220)`);
 updateScoreElements(false);
}
function showDrag(){
 if(!drag)return;
 const d=drag,g=d.gesture;d.wrap.classList.add('is-dragging');d.node.classList.add('is-dragging');
 const angle=d.homeAngle+g.rotation;
 d.node.style.left=`${50+144/440*100*Math.cos(angle)}%`;
 d.node.style.top=`${50+144/440*100*Math.sin(angle)}%`;
 $('.drag-arc').setAttribute('d',dialArc(d.homeAngle,g.rotation));
 updateScoreElements(false,{id:d.id,score:g.score,delta:g.delta});
 const hint=$('.drag-hint');hint.textContent=`Release to save · Score ${fmt(g.score)}`;
}
function finishDrag(commit){
 if(!drag)return;
 const d=drag;drag=null;
 d.wrap.classList.remove('is-dragging');d.node.classList.remove('is-dragging');
 d.node.style.left=d.homeLeft;d.node.style.top=d.homeTop;
 $('.drag-arc')?.setAttribute('d','');
 const hint=$('.drag-hint');if(hint)hint.innerHTML=ic('round')+(game().status==='completed'?'Game complete':'Drag a color to score');
 try{if(d.wrap.hasPointerCapture(d.pointerId))d.wrap.releasePointerCapture(d.pointerId);}catch{}
 if(commit&&d.moved&&d.gesture.delta!==0){adjust(d.id,d.gesture.delta);}else updateScoreElements(false);
}
document.addEventListener('pointerdown',e=>{
 if(drag||modal.open||view!=='scoreboard'||game().status==='completed'||e.button!==0||e.isPrimary===false)return;
 const node=e.target.closest('.player-node'),dial=e.target.closest('.dial');if(!node&&!dial)return;
 const wrap=$('.dial-wrap'),r=wrap.getBoundingClientRect();if(!r.width)return;
 const cx=r.left+r.width/2,cy=r.top+r.height/2,x=e.clientX-cx,y=e.clientY-cy;
 const distance=Math.hypot(x,y)/r.width*440;
 if(!node&&(distance<116||distance>178))return;
 if(node)selectPlayer(node.dataset.id);
 const p=player(),handle=document.querySelector(`.player-node[data-id="${p.id}"]`);
 e.preventDefault();
 drag={pointerId:e.pointerId,wrap,node:handle,id:p.id,cx,cy,width:r.width,startX:e.clientX,startY:e.clientY,moved:false,homeAngle:Number(handle.dataset.homeAngle),homeLeft:handle.style.left,homeTop:handle.style.top,gesture:beginDial(Math.atan2(y,x),p.score,game().settings.step,game().settings.allowNegative)};
 try{wrap.setPointerCapture(e.pointerId);}catch{}
});
document.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.pointerId)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6)return;
 e.preventDefault();
 const x=e.clientX-drag.cx,y=e.clientY-drag.cy;
 // Ignore a finger crossing the center, where tiny movements can flip the angle.
 if(Math.hypot(x,y)<drag.width*.15){drag.reanchor=true;return;}
 const angle=Math.atan2(y,x);
 if(drag.reanchor){drag.gesture.angle=angle;drag.reanchor=false;return;}
 const oldScore=drag.gesture.score;moveDial(drag.gesture,angle);drag.moved=true;showDrag();
 if(oldScore!==drag.gesture.score&&state.settings.vibration&&navigator.vibrate)navigator.vibrate(8);
});
document.addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.pointerId)finishDrag(true);});
document.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.pointerId)finishDrag(false);});
document.addEventListener('lostpointercapture',e=>{if(drag&&e.pointerId===drag.pointerId)finishDrag(false);});
window.addEventListener('blur',()=>finishDrag(false));
window.addEventListener('resize',()=>finishDrag(false));
window.addEventListener('hashchange',render);
matchMedia('(max-width:650px)').addEventListener('change',arrangeTimer);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')finishDrag(false);if(document.visibilityState==='visible'){unlockAudio();timerTick();}});
window.addEventListener('pageshow',timerTick);
window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY&&e.newValue){try{const next=validateState(JSON.parse(e.newValue));if(drag)finishDrag(false);stopAlarm();state=next;selectedId=null;historyPlayer='all';render();toast('Updated from another tab.');}catch{}}});
render();if(!storageWarning)save();setInterval(timerTick,200);timerTick();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
