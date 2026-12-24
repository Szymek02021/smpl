/* Optional visual smoke test. Run from the project root using Playwright with Chromium.
   Only local files and synthetic matches. No request goes to production. */
const p=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const root=process.cwd();
const artifacts=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'smpl-'));
console.log('Screenshots',artifacts);
const init=type=>{
  const db=window.SMPL_DB;
  const state=window.SMPL_SEED_DATA;
  state.leagues.L1.enabled=true;
  state.players=['Orzeł','Kamil','Biały Lew','Wiktoria','Rafał','Mateusz','Ola','Zawodnik z wyjątkowo długim nickiem'].map((name,i)=>({id:'demo'+i,name,nick:'gracz'+(i+1),leagueId:'L1',active:true,avatar:''}));
  state.matches=Array.from({length:4},(_,i)=>({id:'m'+i,round:1,leagueId:'L1',homeId:'demo'+i,awayId:'demo'+(7-i),status:'APPROVED',homeScore:[2,1,1,0][i],awayScore:[0,1,2,2][i]}))
  state.matches.push(...state.matches.map((m,i)=>({...m,id:'ret'+i,round:2,homeId:m.awayId,awayId:m.homeId,homeScore:i<2?88:null,awayScore:i<2?91:null,status:i<2?'PENDING':'SCHEDULED',screenshot:!i?'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=':''})))
  if(type==='player'){
    const rounds=[['demo1',2,1],['demo2',0,1],['demo3',1,1],['demo4',2,0],['demo5',2,1],['demo6',null,null]]
    state.matches.push(...rounds.map(([awayId,homeScore,awayScore],i)=>({id:'extra'+i,round:i+3,leagueId:'L1',homeId:'demo0',awayId,homeScore,awayScore,status:homeScore===null?'SCHEDULED':'APPROVED'})))
  }
  state.registrations=[];state.passwordRequests=[];
  state.portalSettings={...state.portalSettings,seasonCountdown:{season:56,enabled:true,targetDate:'2026-12-23',targetTime:'00:00',timeZone:'Europe/Warsaw'}};
  const session={linkMode:'PUBLIC',activePlayerId:'demo0',isPlayerAuthenticated:true,isGuest:false,isGateUnlocked:true};
  if (type==='master'||type==='admin') {
    Object.assign(session,{linkMode:type==='master'?'MASTER':'ADMIN_LINK',adminId:'demoadmin',adminRole:type==='master'?'MASTER_ADMIN':'CO_ADMIN',isAdminAuthenticated:true,adminName:'Organizator testowy',isPlayerAuthenticated:false,activePlayerId:null});
    state.admins=[{id:'demoadmin',name:session.adminName,status:'APPROVED',role:session.adminRole}];
  } else if(type==='guest') Object.assign(session,{isPlayerAuthenticated:false,activePlayerId:null,isGuest:true});
  window.SMPL_DB={...db,init(){},getState:()=>state,getSession:()=>session,pullIfStale(){},syncToBackend(){}};
};
(async()=>{
const browser=await p.chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-gpu','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
const errs=[];
page.on('pageerror',err=>{errs.push(err.message);console.error(err.stack?.slice(0,480))});
page.on('console',s=>{if(s.type()==='error' && !/Failed to load|net::ERR/.test(s.text())) console.log(s.text().slice(0,240))});
page.setDefaultTimeout(7500);page.setDefaultNavigationTimeout(30000);
let mode='guest';
await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.hostname!=='test.local' || route.request().method()!=='GET')return route.abort();
  const file=path.resolve(root,'.'+url.pathname);
  if (!file.startsWith(root+'/') || !/\.(html|js|css|webp|json|jpg|svg|png)$/.test(file) || !fs.existsSync(file)) return route.fulfill({status:404,body:'{}'});
  if(file.endsWith('app.js')&&mode!=='normal')return route.fulfill({contentType:'application/javascript',body:'('+init.toString()+')('+JSON.stringify(mode)+');\n'+fs.readFileSync(file,'utf8')});
  return route.fulfill({path:file})
});
const nav=async(type,filename='index.html')=>{
  mode=type;
  await page.goto('https://test.local/'+filename,{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(380);
  console.log(type, await page.evaluate(()=>[document.documentElement.dataset.portalTab,document.querySelector('#app-main-view')?.innerText.slice(0,45),window.__SMPL_BOOT_ERRORS?.join(' ').slice(0,110)]));
};
const shot=async(name,sel)=>{
  let el=page.locator(sel).first();
  await el.waitFor({state:'visible'});
  await el.evaluate(e=>e.scrollIntoView({block:'start'}));
  await page.waitForTimeout(450);
  A(await page.evaluate(()=>document.body.scrollWidth <= innerWidth+1),name);
  console.log(name, await page.evaluate(()=>({w:innerWidth,scroll:document.body.scrollWidth,over:[...document.querySelectorAll('.s90 *')].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+3 && el.tagName!=='INPUT').map(x=>x.tagName+'.'+x.className).slice(0,6)})));
  await page.screenshot({path:path.join(artifacts,name+'.jpg'),type:'jpeg',quality:81,timeout:20000});
};
const change=async id=>{await page.evaluate(id=>window.SMPL_APP.switchTab(id),id);await page.waitForTimeout(260)};
try{
if(!process.env.ONLY || process.env.ONLY==='admin'){
await nav('normal','PANEL-ADMINA.html');
A.equal(await page.locator('.s90-desk').count(),0);
await shot('admin-login','.smpl-admin-gate-card');
await nav('admin','PANEL-ADMINA.html');
await shot('admin','.s90-desk');
A.equal(await page.locator('.s90-warn').count(),1);
await page.fill('#queue-find','orzel');
A.equal(await page.locator('[data-queue-card]:visible').count(),1);
A(await page.locator('#queue-bulk').isDisabled());
await page.locator('[data-desk=reset]').click();
A(!(await page.locator('#queue-bulk').isDisabled()));
await page.selectOption('#queue-kind','missing');
A.equal(await page.locator('[data-queue-card]:visible').count(),1);
await page.selectOption('#desk-selector','recruitment');
A.equal(await page.locator('#admin-workspace h3').innerText(),'Zapisy i gracze');
A.equal(await page.locator('[data-desk="master_backup"]').count(),0);
await page.selectOption('#desk-selector','overview')
await shot('ready','section.elite.e-sheet')
await page.click('[data-elite=draft]')
await page.waitForSelector('.e-dialog textarea')
A.equal(await page.evaluate(()=>window.SMPL_DB.getState().competitions?.newsletter?.current?.id||null),null)
await page.keyboard.press('Escape')
await page.click('[data-elite=studio]')
await page.waitForSelector('#poster-save')
A.equal(await page.locator('#poster-type option').count(),13)
await page.keyboard.press('Escape')
await page.setViewportSize({width:1280,height:840});
await nav('master','MASTER-SZYMON-KOMENDA.html');
await shot('master','.s90-desk');
A.equal(await page.locator('[data-desk="master_backup"]').count(),1);
await page.click('.s90-navset [data-desk=moderation]');
await shot('moderate','#admin-workspace');
await page.evaluate(()=>localStorage.setItem('smpl_theme_pref','dark'));
await change('magazine');
A.equal(await page.locator('html').getAttribute('data-smpl-theme'),'dark');
await shot('wide','.s90-press');
await page.setViewportSize({width:320,height:720});
await shot('tiny','.s90-press');
await page.evaluate(()=>localStorage.setItem('smpl_theme_pref','light'));
await page.setViewportSize({width:390,height:844});
}
if(!process.env.ONLY || process.env.ONLY==='player'){
await nav('player');
A.equal(await page.locator('html').getAttribute('data-portal-tab'),'arena')
await page.evaluate(()=>localStorage.setItem('smpl_theme_pref','dark'))
await change('arena')
for(const width of [320,360,375,390,412,430,768,1440,844]){
  await page.setViewportSize({width,height:width===844?390:844})
  A(await page.evaluate(()=>document.body.scrollWidth <= innerWidth+1),'arena '+width)
  await page.evaluate(()=>window.scrollTo(0,0))
  if([390,1440].includes(width))await page.screenshot({path:path.join(artifacts,'arena'+width+'.jpg')})
}
await page.setViewportSize({width:390,height:844})
await page.click('[data-elite=match][data-ref=ret0]')
A(!/88|91/.test(await page.locator('.e-versus').innerText()))
await page.keyboard.press('Escape')
await page.click('.e-result[data-ref=extra4]')
await shot('duel','.e-versus')
await page.click('[data-elite=poster]')
await page.waitForSelector('#poster-save')
A.equal(await page.locator('#poster-type option').count(),6)
for(const [i,[w,h]] of [[1080,1080],[1080,1350],[1080,1920],[1920,1080]].entries()){
  await page.selectOption('#poster-format',String(i))
  A.deepEqual(await page.locator('canvas').last().evaluate(c=>[c.width,c.height]),[w,h])
}
await page.selectOption('#poster-format','1')
await shot('studio','dialog.e-dialog')
const downloaded=page.waitForEvent('download')
await page.click('#poster-save')
await (await downloaded).saveAs(path.join(artifacts,'wynik.png'))
await page.keyboard.press('Escape')
await page.click('[data-elite=prefs]')
await page.uncheck('[name=pref-chat]')
await page.click('.e-dialog .e-primary')
A.equal(await page.evaluate(()=>SMPL_ALERTS.allows('DM')),false)
await change('profile')
await page.selectOption('#e-period','10')
await page.selectOption('#e-rival','demo7')
await shot('charts','.elite .e-grid .e-sheet')
await page.click('[data-elite=award]')
await shot('award','.e-celebrate')
await page.keyboard.press('Escape')
await change('schedule')
await page.waitForSelector('[data-elite=match]')
await change('standings')
await shot('cup','dialog.s90-show');
await page.keyboard.press('Escape');
await change('standings');
A.equal(await page.locator('dialog.s90-show').count(),0);
await page.locator('.s90-rail [data-s90="intro"]').click();
A.match(await page.locator('#s90-title').innerText(),/SEZON 56/);
await page.keyboard.press('Escape');
await change('profile');
await shot('career','.s90-career');
await page.locator('.s90-career [data-s90="ask"]').first().click();
await page.waitForTimeout(350);
A((await page.locator('#smpl-ai-widget-root').innerText()).includes('Punkty z gry'));
await nav('guest');
A.equal(await page.locator('#smpl-season-countdown-banner').count(),0);
A(!(await page.locator('body').innerText()).includes('OFICJALNIE WYSTARTOWAŁ'));
await page.locator('#mobile-bottom-nav .open-league-menu').click();
await page.fill('#league-menu input','magazyn');
await page.click('#league-menu [data-section="magazine"]');
await shot('mag','.s90-press');
A(await page.evaluate(()=>{
  const t=document.querySelector('#main-tabs-nav [data-tab="magazine"]');
  const box=t.getBoundingClientRect();
  const bar=t.parentElement.getBoundingClientRect();
  return box.left>=bar.left-1 && box.right<=bar.right+1;
}),'selected tab stays on screen');
A((await page.locator('#issue-text').inputValue()).includes('Orzeł 2:0'));
await page.locator('[data-s90="copy"]').click();
await page.waitForFunction(()=>document.querySelector('#issue-status').textContent.length>0);
await page.selectOption('#issue-round','2');
await shot('pair','.s90-duel');
A(!((await page.locator('.s90-scores').innerText()).includes('88')));
await page.locator('[data-s90="compare"]').click();
A.equal(await page.locator('html').getAttribute('data-portal-tab'),'h2h');
await change('legends');
await shot('leg','.s90-museum');
await page.fill('#legends-find','S55');
A.equal(await page.locator('.s90-years button:visible').count(),1);
await page.locator('.s90-years button:visible').first().click();
A.equal(await page.locator('html').getAttribute('data-portal-tab'),'archive');
}
if(!process.env.ONLY || process.env.ONLY==='gate'){
await nav('normal');
await shot('gate','body');
await page.locator('#fullscreen-auth-gate .s90-link-info').first().click();
await page.locator('#smpl-connection[open]').waitFor();
A((await page.locator('#smpl-connection').innerText()).includes('HTTPS'));
await page.locator('#smpl-connection [data-close]').click();
await page.evaluate(()=>window.SMPL_APP.setGateMode('register'));
await shot('gatejoin','.auth-card-pro');
await nav('normal','REJESTRACJA.html');
await shot('registration','body');
}
A.deepEqual(errs,[]); console.log('PASS browser')
}catch(err){console.error(String(err).slice(0,800)); await page.screenshot({path:path.join(artifacts,'error.jpg'),type:'jpeg',timeout:18000});process.exitCode=1}
await browser.close();
})();
