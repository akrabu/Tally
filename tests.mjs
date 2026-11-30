import assert from 'node:assert/strict';
import {checkOfflineLaunch} from './tests/offline.mjs';
import {checkAppUpdates} from './tests/updates.mjs';
import {PALETTE,DEFAULTS,initialState,makeGame,scoreChange,undoLast,remaining,newTimer,validateState,validSettings,allPlayers,addPlayers,removePlayers,editPlayer} from './dist/model.js';
import {beginDial,moveDial,dialPosition,dialTrail,ANGLE_PER_STEP} from './dist/dial.js';
let tests=0;
function test(name,fn){fn();tests++;console.log(`PASS ${name}`);}
test('first launch starts with four players and existing games keep their rosters',()=>{
 const fresh=initialState(),first=fresh.games[0];
 assert.equal(fresh.activeId,first.id);
 assert.deepEqual(first.players.map(p=>p.name),['Yellow','Red','Green','Blue']);
 assert.equal(first.timer.durationMs,60000);
 assert(first.players.every(player=>player.score===0));
 const existing=makeGame({count:5,startingScore:10});
 fresh.games.push(existing);
 fresh.activeId=existing.id;
 assert.deepEqual(validateState(JSON.parse(JSON.stringify(fresh))),fresh);
});
test('supports 1–12 players with distinct identities',()=>{for(let count=1;count<=12;count++){const g=makeGame({count});assert.equal(g.players.length,count);assert.equal(new Set(g.players.map(p=>p.id)).size,count);assert(g.players.every(p=>p.score===0));}});
test('adds configured steps and records exact color history',()=>{const g=makeGame({settings:{...DEFAULTS,step:5}}),p=g.players[0];const e=scoreChange(g,p.id,g.settings.step);assert.equal(p.score,5);assert.equal(e.delta,5);assert.equal(e.before,0);assert.equal(e.after,5);assert.equal(e.color,p.color);});
test('subtracting clamps at zero and records only actual change',()=>{const g=makeGame({startingScore:3}),p=g.players[0];const e=scoreChange(g,p.id,-5);assert.equal(p.score,0);assert.equal(e.delta,-3);assert.equal(scoreChange(g,p.id,-1),null);assert.equal(g.history.length,1);});
test('negative score toggle allows below zero',()=>{const g=makeGame({settings:{...DEFAULTS,allowNegative:true}}),p=g.players[0];scoreChange(g,p.id,-5);assert.equal(p.score,-5);});
test('undo restores scores and keeps an auditable event history',()=>{const g=makeGame(),p=g.players[0];const a=scoreChange(g,p.id,5);scoreChange(g,p.id,2);undoLast(g);assert.equal(p.score,5);const u=undoLast(g);assert.equal(p.score,0);assert.equal(g.history.length,4);assert.equal(u.kind,'undo');assert.equal(u.undoOf,a.id);assert.equal(undoLast(g),null);});
test('undo preserves original negative score after settings change',()=>{const g=makeGame({startingScore:-5,settings:{...DEFAULTS,allowNegative:true}}),p=g.players[0];scoreChange(g,p.id,10);g.settings.allowNegative=false;undoLast(g);assert.equal(p.score,-5);});
test('completed games cannot be scored or undone',()=>{const g=makeGame(),p=g.players[0];scoreChange(g,p.id,1);g.status='completed';assert.equal(scoreChange(g,p.id,1),null);assert.equal(undoLast(g),null);assert.equal(p.score,1);});
test('unsafe large scores never corrupt saved data',()=>{const g=makeGame({startingScore:Number.MAX_SAFE_INTEGER}),p=g.players[0];assert.equal(scoreChange(g,p.id,1),null);assert.equal(p.score,Number.MAX_SAFE_INTEGER);});
test('deadline timer survives pause, refresh, and late wake-up',()=>{const t=newTimer(5);t.endAt=100000+300000;assert.equal(remaining(t,110000),290000);const restored=JSON.parse(JSON.stringify(t));assert.equal(remaining(restored,160000),240000);assert.equal(remaining(restored,999999),0);t.remainingMs=remaining(t,160000);t.endAt=null;assert.equal(remaining(t,999999),240000);});
test('backup round trip preserves multiple games, history, templates, and running timer',()=>{const s=initialState();scoreChange(s.games[0],s.games[0].players[1].id,5);const g=makeGame({count:12,startingScore:100});g.timer.endAt=Date.now()+60000;s.games.push(g);s.templates.push({id:'template-1',name:'Sunday',players:g.players.map(p=>({name:p.name,color:p.color})),settings:g.settings,startingScore:100,minutes:5});assert.deepEqual(validateState(JSON.parse(JSON.stringify(s))),s);});
test('invalid imports fail before replacing data',()=>{const s=initialState();for(const invalid of [null,{}, {...s,version:99},{...s,games:[]},{...s,settings:{...DEFAULTS,step:0}}])assert.throws(()=>validateState(invalid));assert.throws(()=>validSettings({...DEFAULTS,allowNegative:'yes'}));s.games[0].players[0].color='url(evil)';assert.throws(()=>validateState(s));});
test('renaming a player preserves original transaction names and colors',()=>{const g=makeGame(),p=g.players[0];const e=scoreChange(g,p.id,5);p.name='Alice';p.color='#abcdef';assert.equal(e.playerName,PALETTE[0].name);assert.equal(e.color,PALETTE[0].hex);});
test('dragging clockwise adds and reversing reduces the net change',()=>{const g=beginDial(0,20,1,false);moveDial(g,Math.PI/2);assert.equal(g.delta,6);moveDial(g,Math.PI/6);assert.equal(g.delta,2);assert.equal(g.score,22);});
test('the trail shortens toward its fixed start in both directions',()=>{
 const home=-Math.PI/2;
 const [x,y]=dialPosition(home);
 const tailPosition=`at ${x}% ${y}%`;
 for(const direction of [1,-1]){
  const gesture=beginDial(home,30,1,false);
  for(const angle of [Math.PI/2,Math.PI/3,Math.PI/6]){
   moveDial(gesture,home+direction*angle);
   const trail=dialTrail(home,gesture.rotation);
   assert(trail.includes(tailPosition));
   const span=Number(trail.match(/, transparent ([\d.e-]+)rad\)/)[1]);
   assert(Math.abs(span-angle)<1e-9);
  }
  moveDial(gesture,home);
  assert.equal(dialTrail(home,gesture.rotation),'');
 }
});
test('reversing a multi-turn drag keeps the trail wrapped until less than one turn remains',()=>{
 const home=-Math.PI/2;
 const gesture=beginDial(home,40,1,false);
 const turn=angle=>moveDial(gesture,Math.atan2(Math.sin(home+angle),Math.cos(home+angle)));
 for(let i=1;i<=18;i++)turn(i*Math.PI/6);
 turn(Math.PI*2.5);
 assert(!dialTrail(home,gesture.rotation).includes('radial-gradient'));
 turn(Math.PI*1.9);
 assert(dialTrail(home,gesture.rotation).includes('radial-gradient'));
});
test('dragging crosses the angle boundary continuously in both directions',()=>{const rad=n=>n*Math.PI/180;const clockwise=beginDial(rad(170),20,1,false);moveDial(clockwise,rad(-170));assert.equal(clockwise.delta,1);const counterclockwise=beginDial(rad(-170),20,1,false);moveDial(counterclockwise,rad(170));assert.equal(counterclockwise.delta,-1);});
test('multiple complete turns keep counting without a wraparound jump',()=>{const g=beginDial(0,0,1,false);for(let i=1;i<=144;i++){const a=i*Math.PI/36;moveDial(g,Math.atan2(Math.sin(a),Math.cos(a)));}assert.equal(g.delta,48);assert.equal(g.score,48);});
test('dragging respects the score step and negative score setting',()=>{const bounded=beginDial(0,2,5,false);moveDial(bounded,-Math.PI/2);assert.equal(bounded.delta,-2);assert.equal(bounded.score,0);const unbounded=beginDial(0,2,5,true);moveDial(unbounded,-Math.PI/2);assert.equal(unbounded.delta,-2);assert.equal(unbounded.score,0);const stop=unbounded.rotation;moveDial(unbounded,-Math.PI);assert.equal(unbounded.rotation,stop);});
test('at zero the dial waits until the clockwise drag catches the stopped dot',()=>{
 for(const allowNegative of [false,true]){
  const dial=beginDial(0,0,1,allowNegative);
  for(const angle of [-Math.PI/2,-Math.PI/4,-ANGLE_PER_STEP,0]){
   moveDial(dial,angle);
   assert(dial.rotation===0);
   assert.equal(dial.score,0);
  }
  moveDial(dial,ANGLE_PER_STEP*2);
  assert.equal(dial.score,2);
 }
});
test('a pointer sample crossing the stop counts only the movement after it',()=>{
 const dial=beginDial(0,3,2,false);
 moveDial(dial,-ANGLE_PER_STEP*6);
 const stop=dial.rotation;
 assert.equal(dial.score,0);
 moveDial(dial,-ANGLE_PER_STEP*4);
 assert.equal(dial.rotation,stop);
 moveDial(dial,-ANGLE_PER_STEP);
 assert(Math.abs(dial.rotation+ANGLE_PER_STEP)<1e-9);
 assert.equal(dial.score,1);
});
test('the zero stop catches on the nearest lap after a full counterclockwise turn',()=>{
 const start=-175*Math.PI/180;
 const dial=beginDial(start,0,1,true);
 const turn=degrees=>{
  const angle=start+degrees*Math.PI/180;
  moveDial(dial,Math.atan2(Math.sin(angle),Math.cos(angle)));
 };
 for(const degrees of [-90,-180,-270,-360,-405,-380,-360]){
  turn(degrees);
  assert(dial.rotation===0);
 }
 turn(-345);
 assert.equal(dial.score,1);
});
test('manual scoring sets an exact value independently of step and remains undoable',()=>{const g=makeGame({settings:{...DEFAULTS,step:5}}),p=g.players[0];const r=editPlayer(g,p.id,{name:'Alice',color:'#123456',score:17});assert.equal(p.score,17);assert.equal(r.event.delta,17);assert.equal(r.event.playerName,'Alice');assert.equal(r.event.color,'#123456');undoLast(g);assert.equal(p.score,0);});
test('metadata-only editing preserves past history and creates no new score event',()=>{const g=makeGame(),p=g.players[0];const e=scoreChange(g,p.id,4),snapshot={...e};editPlayer(g,p.id,{name:'Renamed',color:'#abcdef',score:4});assert.equal(g.history.length,1);assert.deepEqual(e,snapshot);});
test('invalid manual edits are atomic and respect negative scores',()=>{const g=makeGame(),p=g.players[0],before=JSON.stringify(g);for(const patch of [{name:'  ',color:'#abcdef',score:1},{name:'Valid',color:'invalid',score:1},{name:'Valid',color:'#abcdef',score:1.5},{name:'Valid',color:'#abcdef',score:-1},{name:'Valid',color:'#abcdef',score:Number.MAX_SAFE_INTEGER+1}]){assert.throws(()=>editPlayer(g,p.id,patch));assert.equal(JSON.stringify(g),before);}g.settings.allowNegative=true;editPlayer(g,p.id,{name:p.name,color:p.color,score:-7});assert.equal(p.score,-7);});
test('removing selected players retains history, identities, and the timer',()=>{const g=makeGame({count:3,startingScore:10}),p=g.players[1];scoreChange(g,p.id,5);g.timer.endAt=Date.now()+30000;const timer={...g.timer};removePlayers(g,[p.id]);assert.equal(g.players.length,2);assert.equal(g.archivedPlayers[0].score,15);assert.equal(g.history.length,1);assert.deepEqual(g.timer,timer);assert.equal(scoreChange(g,p.id,2),null);undoLast(g);assert.equal(g.archivedPlayers[0].score,10);assert.equal(g.players.length,2);});
test('adding dots always creates new zero-score identities, even when a color is reused',()=>{const g=makeGame({count:3,startingScore:100}),p=g.players[1];scoreChange(g,p.id,5);removePlayers(g,[p.id]);const [added]=addPlayers(g,3);assert.notEqual(added.id,p.id);assert.equal(added.color,p.color);assert.equal(added.score,0);assert.equal(added.startScore,0);assert.equal(g.archivedPlayers[0].score,105);assert.equal(g.players[0].score,100);});
test('roster limits and completed games reject invalid mutations',()=>{const g=makeGame(),before=JSON.stringify(g);for(const ids of [[],[g.players[0].id,g.players[0].id],g.players.map(p=>p.id),['missing']]){assert.throws(()=>removePlayers(g,ids));assert.equal(JSON.stringify(g),before);}assert.throws(()=>addPlayers(g,13));g.status='completed';assert.throws(()=>addPlayers(g,4));assert.throws(()=>removePlayers(g,[g.players[0].id]));assert.throws(()=>editPlayer(g,g.players[0].id,{name:'Changed',color:'#123456',score:1}));});
test('backups preserve removed players and legacy saves default to an empty archive',()=>{const s=initialState(),g=s.games[0],p=g.players[1],count=g.players.length;scoreChange(g,p.id,6);removePlayers(g,[p.id]);assert.deepEqual(validateState(JSON.parse(JSON.stringify(s))),s);assert.equal(allPlayers(g).length,count);const legacy=initialState();delete legacy.games[0].archivedPlayers;assert.deepEqual(validateState(legacy).games[0].archivedPlayers,[]);g.archivedPlayers[0].id=g.players[0].id;assert.throws(()=>validateState(s));});


test('switching off negatives keeps drag and button scoring consistent below zero',()=>{
 const g=makeGame({startingScore:-8}),p=g.players[0],dial=beginDial(0,-8,2,false);
 moveDial(dial,-Math.PI/6);assert.equal(dial.score,-8);assert.equal(scoreChange(g,p.id,-4),null);
 moveDial(dial,-Math.PI/12);assert.equal(dial.score,-8);
 moveDial(dial,Math.PI/12);assert.equal(dial.score,-6);assert.equal(scoreChange(g,p.id,2).after,dial.score);
});
test('a drag that recovers a negative score stops at zero when reversed',()=>{
 for(const start of [-10,-7]){
  const dial=beginDial(0,start,5,true);
  moveDial(dial,Math.PI/3);assert(dial.score>0);
  moveDial(dial,0);assert.equal(dial.score,0);
  const stop=dial.rotation;
  moveDial(dial,-Math.PI/4);assert.equal(dial.score,0);assert.equal(dial.rotation,stop);
  moveDial(dial,stop);assert.equal(dial.score,0);
  moveDial(dial,stop+ANGLE_PER_STEP);assert(dial.score>0);
 }
});
test('clock rollback cannot extend a timer beyond its duration',()=>{
 const t=newTimer(1/60);t.endAt=4000;assert.equal(remaining(t,-5000),1000);assert.equal(remaining(t,3500),500);
});
test('invalid dates, color types and inconsistent score ledgers are rejected',()=>{
 const s=initialState(),g=s.games[0],p=g.players[0];scoreChange(g,p.id,3);undoLast(g);
 for(const mutate of [
  g=>g.players[0].color=['#000000'],g=>g.history[0].at=1e16,g=>g.history[1].id=g.history[0].id,
  g=>g.history[1].undoOf='missing',g=>g.players[0].score=3,g=>g.history[0].color=['#ffffff']
 ]){const copy=structuredClone(s);mutate(copy.games[0]);assert.throws(()=>validateState(copy));}
});
test('a large library created by the app still restores',()=>{
 const s=initialState();s.games.push(...Array.from({length:1000},()=>makeGame({count:1})));
 assert.deepEqual(validateState(s),s);
});
test('duplicate template ids cannot point two cards at the same template',()=>{
 const s=initialState(),g=s.games[0],t={id:'rematch',name:'Rematch',players:g.players,settings:g.settings,startingScore:0,minutes:1};
 s.templates=[t,structuredClone(t)];assert.throws(()=>validateState(s));
});
test('mixed scoring, roster and editing actions survive repeated save and restore',()=>{
 let seed=42011;
 const index=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
 let state=initialState();
 for(let turn=0;turn<1800;turn++){
  const g=state.games[0],p=g.players[index(g.players.length)];
  switch(index(7)){
   case 0: if(g.players.length<12)addPlayers(g,g.players.length+1);break;
   case 1: if(g.players.length>1)removePlayers(g,[p.id]);break;
   case 2: editPlayer(g,p.id,{name:'Player '+index(12),score:index(100),color:p.color});break;
   case 3: g.settings.allowNegative=!g.settings.allowNegative;break;
   case 4: undoLast(g);break;
   default: scoreChange(g,p.id,index(21)-10);
  }
  if(turn%50===0)state=validateState(JSON.parse(JSON.stringify(state)));
 }
 assert.deepEqual(validateState(state),state);
});
await checkOfflineLaunch();
tests++;
console.log('PASS install through the canonical URL and launch offline');
await checkAppUpdates();
tests++;
console.log('PASS check on reconnection and reload a complete update when safe');
console.log(`${tests} checks passed.`);
