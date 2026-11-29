export const STORAGE_KEY = 'tally.app.v1';
export const PALETTE = [
  {name:'Blue',hex:'#009ed8'}, {name:'Red',hex:'#eb343a'},
  {name:'Magenta',hex:'#ed00ed'}, {name:'Yellow',hex:'#f5df00'},
  {name:'Green',hex:'#00d92f'}, {name:'Cyan',hex:'#00dadd'},
  {name:'Orange',hex:'#ff8a00'}, {name:'Purple',hex:'#963baa'},
  {name:'Lime',hex:'#65bd38'}, {name:'Amber',hex:'#ffbc00'},
  {name:'Sky',hex:'#00a8e0'}, {name:'Pink',hex:'#f062a6'}
];
export const DEFAULTS = {step:1,allowNegative:false,defaultMinutes:5,sound:true,vibration:true,theme:'system'};
const validId = id => typeof id==='string' && /^[a-zA-Z0-9_-]{1,100}$/.test(id);
export const uid = () => globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2)+Date.now().toString(36);
export function newTimer(minutes=5) { return {durationMs:minutes*60000,remainingMs:minutes*60000,endAt:null,finished:false,alarmed:false}; }
export function makeGame({name='Game night',count=3,startingScore=0,players,settings=DEFAULTS,minutes=settings.defaultMinutes||5}={}) {
  const now=Date.now();
  return {id:uid(),name:name.trim()||'Untitled game',status:'active',createdAt:now,updatedAt:now,
    settings:{step:settings.step,allowNegative:settings.allowNegative},
    players:(players||PALETTE.slice(0,count)).map((p,i)=>({id:uid(),name:p.name||`Player ${i+1}`,color:p.color||p.hex||PALETTE[i].hex,score:startingScore,startScore:startingScore})),archivedPlayers:[],history:[],timer:newTimer(minutes)};
}
export function initialState() {const game=makeGame(); return {version:1,settings:{...DEFAULTS},games:[game],activeId:game.id,templates:[]};}
export const allPlayers = game => [...game.players,...(game.archivedPlayers||[])];
export function addPlayers(game,count) {
  if(game.status!=='active') throw new Error('Reopen this game to change players.');
  if(!Number.isInteger(count)||count<game.players.length||count>12) throw new Error('Choose between 1 and 12 players.');
  const used=new Set(game.players.map(p=>p.color.toLowerCase())),added=[];
  while(game.players.length<count){
    const color=PALETTE.find(p=>!used.has(p.hex.toLowerCase()));
    const p={id:uid(),name:color.name,color:color.hex,score:0,startScore:0};
    game.players.push(p);added.push(p);used.add(p.color.toLowerCase());
  }
  if(added.length)game.updatedAt=Date.now();
  return added;
}
export function removePlayers(game,ids) {
  if(game.status!=='active') throw new Error('Reopen this game to change players.');
  if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.length>=game.players.length||ids.some(id=>!game.players.some(p=>p.id===id))) throw new Error('Choose the players to remove, leaving at least one.');
  const selected=new Set(ids),removed=game.players.filter(p=>selected.has(p.id));
  game.archivedPlayers=[...(game.archivedPlayers||[]),...removed];
  game.players=game.players.filter(p=>!selected.has(p.id));game.updatedAt=Date.now();
  return removed;
}
export function editPlayer(game,id,{name,color,score}) {
  const p=game.players.find(p=>p.id===id);
  if(!p) throw new Error('This player is no longer in this game.');
  if(typeof name!=='string'||!name.trim()||name.trim().length>40) throw new Error('Enter a player name of 1–40 characters.');
  if(typeof color!=='string'||!/^#[a-fA-F0-9]{6}$/.test(color)) throw new Error('Choose a valid color.');
  if(!Number.isSafeInteger(score)||!Number.isSafeInteger(score-p.score)) throw new Error('Enter a whole-number score within the supported range.');
  if(score!==p.score&&game.status!=='active') throw new Error('Reopen this game to change scores.');
  if(score!==p.score&&!game.settings.allowNegative&&score<0) throw new Error('Negative scores are off. Enter zero or a positive score.');
  const delta=score-p.score;
  p.name=name.trim();p.color=color;
  const event=delta?scoreChange(game,p.id,delta):null;
  game.updatedAt=Date.now();
  return {player:p,event};
}
export function scoreChange(game,playerId,requested,kind='score',undoOf=null) {
  const p=(kind==='undo'?allPlayers(game):game.players).find(p=>p.id===playerId);
  if(!p||!Number.isSafeInteger(requested)||game.status!=='active') return null;
  const before=p.score; const after=game.settings.allowNegative||kind==='undo'?before+requested:Math.max(0,before+requested);
  if(!Number.isSafeInteger(after)||after===before) return null;
  p.score=after; game.updatedAt=Date.now();
  const e={id:uid(),playerId:p.id,playerName:p.name,color:p.color,delta:after-before,before,after,at:Date.now(),kind,undoOf};
  game.history.push(e); return e;
}
export function undoLast(game) {
  const undone=new Set(game.history.filter(e=>e.undoOf).map(e=>e.undoOf));
  const last=[...game.history].reverse().find(e=>e.kind==='score'&&!undone.has(e.id));
  return last?scoreChange(game,last.playerId,-last.delta,'undo',last.id):null;
}
export function remaining(timer,now=Date.now()) {return timer.endAt!==null?Math.max(0,timer.endAt-now):timer.remainingMs;}
export function validSettings(s) {
  if(!s||!Number.isSafeInteger(s.step)||s.step<1||s.step>1000000||typeof s.allowNegative!=='boolean'||!Number.isFinite(s.defaultMinutes)||s.defaultMinutes<1/60||s.defaultMinutes>1440||typeof s.sound!=='boolean'||typeof s.vibration!=='boolean') throw new Error('This file contains invalid settings.');
  const theme=s.theme===undefined?'system':s.theme;
  if(!['system','light','dark'].includes(theme)) throw new Error('This file contains an invalid theme setting.');
  return {step:s.step,allowNegative:s.allowNegative,defaultMinutes:s.defaultMinutes,sound:s.sound,vibration:s.vibration,theme};
}
function validPlayers(players,hasScores=true,archived=false) {
  if(!Array.isArray(players)||(!archived&&(players.length<1||players.length>12))) throw new Error('Games need between 1 and 12 players.');
  const ids=new Set();
  return players.map(p=>{
    if(typeof p.name!=='string'||!p.name.trim()||p.name.length>40||!/^#[a-fA-F0-9]{6}$/.test(p.color)||hasScores&&(!validId(p.id)||ids.has(p.id)||!Number.isSafeInteger(p.score)||!Number.isSafeInteger(p.startScore))) throw new Error('This file contains an invalid player.');
    ids.add(p.id); return hasScores?{id:p.id,name:p.name,color:p.color,score:p.score,startScore:p.startScore}:{name:p.name,color:p.color};
  });
}
export function validateState(s) {
  if(!s||s.version!==1||!Array.isArray(s.games)||!s.games.length||s.games.length>1000||!Array.isArray(s.templates)||s.templates.length>1000) throw new Error('Please choose a Tally backup file.');
  const settings=validSettings(s.settings); const ids=new Set();
  const games=s.games.map(g=>{
    if(!validId(g.id)||ids.has(g.id)||typeof g.name!=='string'||g.name.length>80||!['active','completed'].includes(g.status)||!Number.isFinite(g.createdAt)||!Number.isFinite(g.updatedAt)||!Array.isArray(g.history)||g.history.length>100000) throw new Error('This backup contains an invalid game.');
    ids.add(g.id); const ps=validPlayers(g.players),archivedPlayers=validPlayers(g.archivedPlayers===undefined?[]:g.archivedPlayers,true,true),roster=[...ps,...archivedPlayers];
    if(new Set(roster.map(p=>p.id)).size!==roster.length) throw new Error('This backup contains duplicate player identities.');
    const playerIds=new Set(roster.map(p=>p.id));
    const gs=validSettings({...DEFAULTS,...g.settings});
    const timer=g.timer;
    if(!timer||!Number.isFinite(timer.durationMs)||timer.durationMs<1000||timer.durationMs>86400000||!Number.isFinite(timer.remainingMs)||timer.remainingMs<0||timer.remainingMs>86400000||timer.endAt!==null&&!Number.isFinite(timer.endAt)||typeof timer.finished!=='boolean'||typeof timer.alarmed!=='boolean') throw new Error('This backup contains an invalid timer.');
    const events=g.history.map(e=>{
      if(!validId(e.id)||!playerIds.has(e.playerId)||!Number.isSafeInteger(e.delta)||!Number.isSafeInteger(e.before)||!Number.isSafeInteger(e.after)||e.after-e.before!==e.delta||!Number.isFinite(e.at)||typeof e.playerName!=='string'||!/^#[a-fA-F0-9]{6}$/.test(e.color)||!['score','undo'].includes(e.kind)||e.undoOf!=null&&!validId(e.undoOf)) throw new Error('This backup contains an invalid score history.');
      return {id:e.id,playerId:e.playerId,playerName:e.playerName,color:e.color,delta:e.delta,before:e.before,after:e.after,at:e.at,kind:e.kind,undoOf:typeof e.undoOf==='string'?e.undoOf:null};
    });
    return {id:g.id,name:g.name,status:g.status,createdAt:g.createdAt,updatedAt:g.updatedAt,players:ps,archivedPlayers,settings:{step:gs.step,allowNegative:gs.allowNegative},timer:{...timer},history:events};
  });
  const templates=s.templates.map(t=>{
    if(!validId(t.id)||typeof t.name!=='string'||!t.name.trim()||t.name.length>80||!Number.isSafeInteger(t.startingScore)||!Number.isFinite(t.minutes)||t.minutes<1/60||t.minutes>1440) throw new Error('This backup contains an invalid template.');
    const ts=validSettings({...DEFAULTS,...t.settings});
    return {id:t.id,name:t.name,players:validPlayers(t.players,false),startingScore:t.startingScore,minutes:t.minutes,settings:{step:ts.step,allowNegative:ts.allowNegative}};
  });
  return {version:1,settings,games,templates,activeId:games.some(g=>g.id===s.activeId)?s.activeId:games[0].id};
}
