const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
(async()=>{const browser=await require('playwright-core').webkit.launch({headless:true});try{
const p=await browser.newPage({viewport:{width:375,height:812},reducedMotion:'reduce'});p.on('pageerror',e=>{console.error(e.message);process.exitCode=1;});
const refs=[];await p.route('**/*',r=>{const u=new URL(r.request().url());
if(u.hostname==='unpkg.com')return r.fulfill({path:require.resolve('leaflet/dist/'+u.pathname.split('/').pop()),headers:{'Access-Control-Allow-Origin':'*'}});
if(u.hostname==='tile.openstreetmap.org'){refs.push(r.request().headers().referer);return r.abort();}
if(u.pathname==='/')return r.fulfill({path:'index.html',headers:{'Referrer-Policy':'no-referrer'}});if(u.pathname==='/rest/v1/privacy_requests')return r.fulfill({status:201,headers:{'Access-Control-Allow-Origin':'*'}});
if(u.hostname!=='localhost')return r.abort();
const path=u.pathname.slice(1)||'index.html';
if(path==='app.js')return r.fulfill({contentType:'text/javascript',body:read(path).replace('  init();',()=>`
const user=location.search?{id:location.search.slice(1),email:'test@example.com'}:null;
const query=new Proxy({data:[],error:null,maybeSingle:async()=>({data:{id:user.id,username:'testname',display_name:'Test'}})},{get:(target,key)=>key==='then'?undefined:key in target?target[key]:(()=>query)});
window.calls=[];window.gps=[];Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(){gps.push('gps')},watchPosition(){gps.push('watch');return 2},clearWatch(){gps.push('stopped')}}});window.supabase={createClient:()=>({auth:{...Object.fromEntries(['signInWithPassword','signInWithOAuth','resetPasswordForEmail','signUp'].map(k=>[k,async()=>{calls.push(k);return {data:{session:null}}}])),onAuthStateChange(fn){window.emit=fn;return {data:{subscription:{unsubscribe(){}}}}},getSession:async()=>({data:{session:user?{user}:null}}),getUser:async()=>({data:{user}})},from:()=>query,channel:()=>query})};
if(user)localStorage.setItem("spotsave-tour-v2:"+user.id,"1");window.test={toggleFavorite,renderPlaces,applyLanguage,spinForDiscover,renderDiscover,profileLink,collectionEditor,openCollection,keepPlace,library,state,switchPage,renderSocialFeed,writeRecord,readRecords,PLACE_STORE,prepareSharedPhoto};init();`)});
return fs.existsSync(path)?r.fulfill({path}):r.abort()});
for(const id of ['alice']){
await p.goto('http://localhost:5517/?'+id);await p.waitForTimeout(1350);
if(!id)console.log('auth',await p.evaluate(async()=>{
const e=id=>document.querySelector('#'+id),wait=()=>new Promise(r=>setTimeout(r,150));
for(const mode of ['login','signup']){
test.state.authMode=mode;e('auth-email').value='test@example.org';e('auth-password').value=e('auth-confirm').value='test-password';e('auth-name').value='Test';e('auth-email-form').dispatchEvent(new Event('submit',{cancelable:true}));await wait()
}
e('auth-reset-email').value='test@example.org';e('auth-reset-form').dispatchEvent(new Event('submit',{cancelable:true}));await wait();e('auth-google').click();await wait();return calls;
}));console.log(id,await p.evaluate(async()=>{
const {state,writeRecord,readRecords,PLACE_STORE}=window.test;
if(!state.db)return ['no DB',document.body.className];
const rows=await readRecords(PLACE_STORE);
if(!rows.length&&location.search==='?alice')await writeRecord(PLACE_STORE,'add',{id:'1',name:'test',category:'Park',lat:1,lng:2,createdAt:Date.now(),photo:new Blob(['ok'],{type:'image/jpeg'})});
return [document.body.className,rows.length,await rows[0]?.photo?.text(),state.socialProfile?.username,state.authStatusMessage,state.authAccountLoading]}))}
await p.waitForTimeout(3800);
const snap=async()=>require('node:assert/strict').ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await snap('phone');
await p.evaluate(async()=>{
const {state,keepPlace,switchPage,library}=test;
for(let i=0;i<4;i++)await keepPlace({id:'location-'+i,name:'Walk '+i,address:'Utrecht',category:'Park',lat:52+i*.0001,lng:5});
switchPage('saved');
});
await snap('library');
const assert=require('node:assert/strict');

await p.evaluate(async()=>{
  await test.toggleFavorite(test.state.places[0].id);
  document.querySelector('#only-faves').checked=true;
  test.renderPlaces();
});
assert.equal(await p.locator('#saved-grid .place-card').count(),1);
await p.evaluate(()=>{
  document.querySelector('#only-faves').checked=false;
  for(const language of ['nl','en']){
    test.state.language=language;test.applyLanguage();
    if(document.documentElement.lang!==language)throw Error('Language');
  }
  test.renderPlaces();
});
assert.equal(await p.locator('#saved-grid .place-card').count(),4);
await p.evaluate(()=>test.collectionEditor(null,[test.state.places[0].id]));
await p.fill('#ss-dialog input[type=text]','Weekend');
await p.click('#ss-dialog .primary');
await p.waitForTimeout(250);
assert.equal(await p.evaluate(()=>test.library.collections.length),1);
await p.evaluate(()=>test.openCollection(test.library.collections[0]));
assert.equal(await p.locator('#saved-grid .place-card').count(),1);
await p.evaluate(()=>test.switchPage('home'));
await snap('filled');
await p.setViewportSize({width:1250,height:850});await p.waitForTimeout(350);await snap('wide');
await p.setViewportSize({width:375,height:812});
await p.evaluate(()=>{test.switchPage('discover');Object.assign(test.state,{discoverLoading:false,discoverKind:'all',discover:Array.from({length:8},(_,id)=>({id:String(id+1),name:'Spot '+id,lat:50,lng:5,category:'Park',kind:'park'}))});test.renderDiscover();void test.spinForDiscover()});
await p.waitForTimeout(150);
const frame=await p.evaluate(()=>document.querySelector('#activity-wheel').getAnimations()[0].effect.getKeyframes().at(-1).transform);
console.log(frame);assert.ok(parseFloat(frame.slice(7))>=2880);
await p.waitForTimeout(3400);assert.ok(await p.isVisible('#spin-result'));
await p.evaluate(()=>{test.switchPage('account');test.profileLink()});
assert.ok(await p.isVisible('#ss-dialog img'));console.log('QR OK');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;})