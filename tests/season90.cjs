/* node --test tests/season90.cjs – run from the project root without a server or credentials. */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file=>fs.readFileSync(file,'utf8');
global.window=global;
global.localStorage={getItem(){return null},setItem(){}};
global.location={protocol:'file:',href:'file:///index.html',search:'',pathname:'/index.html',hash:''};
global.document={documentElement:{getAttribute:()=>null,dataset:{}},getElementById:()=>null,
  addEventListener(){},querySelector:()=>null};
global.addEventListener=()=>{};
for(const file of ['crests-and-media','archive-data','engine','expansion-studio','ranks','seed-data','api-client',
  'ui-views','ui-forms-admin','wow-overhaul','league-stats','season','desk']) {
  vm.runInThisContext(read('js/'+file+'.js'),{filename:file});
}
const S=SMPL_STATS;
const view=SMPL_SEASON;
const leagueId='L1';
const player={linkMode:'PUBLIC',activePlayerId:'a',isPlayerAuthenticated:true,isGuest:false};
const guest={linkMode:'PUBLIC',isGuest:true};
const admin={linkMode:'ADMIN_LINK',adminId:'demo',adminName:'Test',isAdminAuthenticated:true,adminRole:'CO_ADMIN'};
const match=(id,round,homeId,awayId,homeScore,awayScore,status='APPROVED')=>({
  id,round,homeId,awayId,homeScore,awayScore,status,leagueId
});
const data=()=>({...SMPL_SEED_DATA,season:56,portalSettings:{},registrations:[],admins:[],players:[
  {id:'a',name:'Orzeł',nick:'Złoty',leagueId,active:true},
  {id:'b',name:'Iga „Biała”',nick:'Zielona',leagueId,active:true},
  {id:'c',name:'Maks',nick:'Czerwony',leagueId,active:true},
  {id:'d',name:'Wolny los',leagueId,isPlaceholder:true},
  {id:'e',name:'Nieaktywny',leagueId,gdprDeleted:true}
],matches:[
  match('1',1,'a','b',3,0),match('3',3,'a','b',2,1),match('2',2,'c','a',0,4),
  match('4',4,'a','c',1,1),match('5',5,'b','a',3,0,'WALKOVER'),
  match('6',6,'c','a',81,83,'PENDING'),match('7',6,'a','b',null,null,'SCHEDULED'),
  match('bye',6,'a','d',9,0,'WALKOVER'),match('deleted',6,'a','e',8,0),
  {...match('outside',6,'a','c',22,0),leagueId:'L2'}
]});
test('record orders real results by round; no byes, walkovers, pending or other leagues',()=>{
  const model=S.competition(data(),leagueId);
  assert.equal(model.matches.length,7);
  const r=S.record(model.matches,'a');
  assert.deepEqual(r.recent.map(g=>g.result),['Z','Z','Z','R']);
  assert.deepEqual([r.points,r.goals,r.conceded,r.shutouts,r.longest,r.bestRun],[10,10,2,2,4,3]);
  assert.equal(r.biggest.m.id,'2');
  assert.equal(r.biggest.gf,4);
  assert.equal(S.record(model.matches,'b').losses,2);
});
test('magazine handles scheduled, pending and admin results without leaking a pending score',()=>{
  const state=data();
  const model=S.competition(state,leagueId);
  const report=S.roundReport(model,6);
  assert.deepEqual([report.all.length,report.pending,report.left,report.complete],[2,1,1,false]);
  assert.equal(report.feature.id,'7');
  assert.deepEqual(report.lines,[]);
  assert.equal(S.roundReport(model,5).goals,0);
  assert.equal(S.roundReport(model,5).complete,true);
  assert.match(S.roundReport(model,5).lines[0],/WO/);
  state.matches=state.matches.filter(m=>m.round===6);
  const html=view.magazine(state,leagueId);
  assert(!html.includes('81:83') && !html.includes('81 : 83'));
  assert(html.includes('W weryfikacji'));
  assert(!html.includes('id="issue-text"'));
  state.matches=[];
  assert.match(view.magazine(state,leagueId),/Czekamy na terminarz/);
});
test('hall of fame excludes a season in progress, repeated seasons and unfinished tables',()=>{
  const state=data();
  const rows=S.champions(state);
  assert.equal(rows.length,55);
  assert.equal(rows[0].number,55);
  assert.equal(rows.at(-1).number,1);
  const entry=(n,M=5)=>({seasonNumber:n,leagues:{L1:[{name:'Iga',pos:1,M}]}});
  state.historicalSeasons=[entry(12),entry(12),{...entry(13),inProgress:true},entry(14,0)];
  assert.deepEqual(S.champions(state).map(x=>x.number),[12]);
});
test('career, H2H and Vanessa stay local and do not write league data',()=>{
  const state=data();
  const before=JSON.stringify(state);
  assert.match(S.analyse('Moja forma',state,player).answer,/10\/12/);
  assert.match(S.analyse('Moje rekordy',state,player).answer,/4:0/);
  assert.match(S.analyse('Mój rywal',state,player).answer,/Iga/);
  assert.match(S.analyse('Moja forma',state,guest).answer,/zalogowaniu/);
  assert.equal(S.analyse('Gdzie jest regulamin?',state,player),null);
  assert.equal(view.career(state,guest),'');
  assert.match(view.career(state,player),/Moja kariera/);
  assert(!view.magazine(state,leagueId).includes('81:83'));
  assert.equal(JSON.stringify(state),before);
});
test('promotion and title require an official award or confirmation',()=>{
  const state=data();
  const p=state.players[0];
  const r=S.record(S.competition(state,leagueId).matches,'a');
  const ids=()=>S.medals(state,p,r).map(t=>t.id);
  assert(ids().includes('triple'));
  assert(!ids().includes('promotion'));
  p.trophies=[{id:'TR_ARCH_S55_a',title:'Mistrz',season:'Sezon 55'},{id:'old',title:'Puchar',season:'S32'}];
  p.notifications=[{id:'NOTIF_ROLL_56_a',text:'AWANS przed Sezonem 56'}];
  assert(ids().includes('trophy-TR_ARCH_S55_a') && ids().includes('promotion'));
  assert(!ids().includes('trophy-old'));
});
test('guest and player cannot render the desk. Owner sections remain owner-only',()=>{
  const state=data();
  const render=s=>SMPL_FORMS_ADMIN.renderAdminDashboardView(state,leagueId,'moderation',s,{});
  for(const s of [guest,player,{...admin,linkMode:'PUBLIC'}]) assert(!render(s).includes('s90-desk'));
  assert(render(admin).includes('s90-desk'));
  assert(!render(admin).includes('data-desk="master_backup"'));
  assert(render({...admin,adminRole:'MASTER_ADMIN'}).includes('data-desk="master_backup"'));
});
test('a calendar estimate is not a public announcement; config is unchanged',()=>{
  const state=data(),cfg={season:56,targetDate:'2026-12-21',enabled:true};
  assert(!S.publishedDate(state,cfg));
  state.portalSettings.seasonCountdown={...cfg};
  assert(!S.publishedDate(state,cfg));
  cfg.targetDate='2026-12-23';
  state.portalSettings.seasonCountdown.targetDate=cfg.targetDate;
  assert(!S.publishedDate(state,cfg));
  assert(!SMPL_FORMS_ADMIN.renderFullScreenAuthGate(state,'login',{},guest).includes('smpl-auth-gate-countdown'));
  cfg.targetDate='2027-01-03';
  assert(!S.publishedDate(state,cfg));
  state.portalSettings.seasonCountdown.targetDate=cfg.targetDate;
  assert(S.publishedDate(state,cfg));
  assert(SMPL_FORMS_ADMIN.renderFullScreenAuthGate(state,'login',{},guest).includes('smpl-auth-gate-countdown'));
});
test('all four entry pages load the same UI and offline assets',()=>{
  const sw=read('sw.js');
  const assets=page=>[...read(page).matchAll(/(?:href|src)="((?:css|js)\/[^"]+\.(?:js|css)\?v=\d+)"/g)].map(m=>m[1]);
  const index=assets('index.html');
  for(const page of ['REJESTRACJA.html','PANEL-ADMINA.html','MASTER-SZYMON-KOMENDA.html']) assert.deepEqual(assets(page),index);
  for(const url of [...index,'img/galeria90.webp','img/magazyn90.webp']) {
    assert(sw.includes("'./"+url+"'"),url);
    assert(fs.existsSync(url.split('?')[0]),url);
  }
  assert(index.indexOf('js/desk.js?v=91')<index.indexOf('js/app.js?v=91'));
});
test('offline update skips a missing optional image and keeps notification preferences',async()=>{
  const events={},removed=[];
  const cache={addAll:async urls=>assert(urls.includes('./js/season.js?v=91')),add:async url=>{
    if(url.endsWith('favicon.ico')) throw Error('missing');
  }};
  let activated=false;
  const self={clients:{claim(){}},addEventListener:(k,fn)=>{events[k]=fn},skipWaiting:()=>{activated=true}};
  vm.runInNewContext(read('sw.js'),{self,caches:{open:async()=>cache,keys:async()=>['smpl-prefs-v1','smpl-pwa-v89','smpl-pwa-v90','smpl-pwa-v901','unrelated'],delete:name=>removed.push(name)}});
  for(const k of ['install','activate']) await new Promise((ok,fail)=>events[k]({waitUntil:p=>p.then(ok,fail)}));
  assert(activated);
  assert.deepEqual(removed,['smpl-pwa-v89','smpl-pwa-v90','smpl-pwa-v901']);
});

global.self=global
for (const file of ['elite-stats','elite-alerts','elite']) vm.runInThisContext(read('js/'+file+'.js'),{filename:file})
const E=SMPL_ELITE_STATS
test('Elite — corrections replace the same bulletin and withdrawal removes it',()=>{
 const state=data()
 const get=()=>E.news(S.competition(state,'L1'))
 assert.deepEqual(get().map(m=>m.id),['5','4','3','2','1'])
 state.matches[0].homeScore=1
 assert.equal(get().at(-1).homeScore,1)
 state.matches[0].status='SCHEDULED'
 assert(!get().some(m=>m.id==='1'))
 assert.equal(new Set(get().map(m=>m.id)).size,get().length)
})
test('Arena, career, bulletin and season checks never write data or reveal pending scores',()=>{
 const state=data()
 state.portalSettings.seasonCountdown={targetDate:'2026-12-23',enabled:true}
 const before=JSON.stringify(state)
 const html=SMPL_ELITE.arena(state,player,'L1')+SMPL_ELITE.career(state,player)
 assert(html.includes('Poziom'.toUpperCase()))
 assert(!html.includes('81:83')&&!html.includes('81 : 83'))
 assert(!SMPL_ELITE.arena(state,guest,'L1').includes('data-elite="studio"'))
 assert.equal(SMPL_ELITE.career(state,guest),'')
 assert(E.readiness(state).percent<100)
 assert(SMPL_ELITE.desk(state,'L1').includes('Gotowość sezonu'))
 assert.equal(JSON.stringify(state),before)
})
test('Elite — two opposite legs required, no WO or pending badge, no XP award',()=>{
 const state=data()
 state.matches=[match('h',1,'a','b',2,0),match('r',2,'b','a',0,2,'WALKOVER')]
 const readProfile=()=>E.profile(state,state.players[0])
 assert(!readProfile().awards[5].earned)
 state.matches[1].status='PENDING'
 assert(!readProfile().awards[5].earned)
 state.matches[1].status='APPROVED'
 const xp=SMPL_RANKS.getPlayerXp(state.players[0],state)
 assert(readProfile().awards[5].earned)
 assert.equal(readProfile().tier.xp,xp)
 assert.deepEqual(E.timeline(state,readProfile().model,'a').map(t=>t.points),[3,6])
})
test('Elite — analytics honor last 10 results, podium and no private guest answer',()=>{
 const state=data()
 state.matches=Array.from({length:11},(_,i)=>match('m'+i,i+1,'a','b',i?2:0,1))
 assert.match(S.analyse('Moja forma z 10 meczów',state,player).answer,/30\/30/)
 assert.match(S.analyse('Ile punktów brakuje mi do podium?',state,player).answer,/na podium/)
 assert.match(S.analyse('Najgorszy bilans',state,player).answer,/Iga/)
 assert.match(S.analyse('Najgorszy bilans',state,guest).answer,/zalogowaniu/)
})
test('Elite — overnight quiet hours, categories, duplicates, unread priority',()=>{
 const pref={quiet:true,from:'22:00',to:'07:00',chat:false}
 const check=(h,t='MATCH_APPROVED')=>SMPL_ALERTS.allows(t,pref,new Date(2026,1,1,h))
 assert(!check(22)&&!check(6)&&check(7)&&check(21))
 assert(!check(12,'DM'))
 const events=[{id:'a',type:'MATCH_APPROVED'},{id:'b',type:'DISPUTE'},{id:'a'},{id:'c',type:'DISPUTE',read:true}]
 assert.deepEqual(SMPL_ALERTS.prioritize(events).map(e=>e.id),['b','a','c'])
 assert.equal(events.length,4)
})
