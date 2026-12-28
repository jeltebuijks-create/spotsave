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
if(user)localStorage.setItem("spotsave-tour-v2:"+user.id,"1");window.test={state,switchPage,renderSocialFeed,writeRecord,readRecords,PLACE_STORE,prepareSharedPhoto};init();`)});
return fs.existsSync(path)?r.fulfill({path}):r.abort()});
for(const id of ['','alice','bob','alice']){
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
if(!rows.length&&location.search==='?alice')await writeRecord(PLACE_STORE,'add',{id:'1',name:'test',lat:1,lng:2,createdAt:Date.now(),photo:new Blob(['ok'],{type:'image/jpeg'})});
return [document.body.className,rows.length,await rows[0]?.photo?.text(),state.socialProfile?.username,state.authStatusMessage,state.authAccountLoading]}))}
console.log('privacy',await p.evaluate(async()=>{
test.switchPage('map');test.switchPage('discover');test.switchPage('profile');
const click=id=>{
const el=document.querySelector('#'+id);
if(!el.getClientRects().length)throw Error('Hidden '+id);
el.click();
};
for(const id of ['erase-account','open-account','erase-profile']){
click(id);
if(id.startsWith('erase')){
if(!document.querySelector('#erase-dialog').open||!document.querySelector('#confirm-erase').disabled)throw Error('confirmation');
click('cancel-erase');
}
}
click('back-account');click('open-privacy');click('back-privacy');

const field=document.querySelector('#erase-check');
document.querySelector('#erase-account').click();field.value='VERWIJDER';field.dispatchEvent(new Event('input'));
const ok=!document.querySelector('#confirm-erase').disabled;
test.state.supabase.functions={invoke:async()=>({error:{context:{status:404}}})};
click('confirm-erase');await new Promise(r=>setTimeout(r,80));
if(!document.querySelector('#erase-result').textContent.includes('gepubliceerd')||field.disabled)throw Error('missing 404 message');
document.querySelector('#cancel-erase').click();
test.state.socialPosts=[{id:'one',author_id:'bob',likes:[],comments:[],latitude:1,longitude:1,created_at:new Date().toISOString()}];
test.renderSocialFeed();
return [gps,ok,document.querySelectorAll('.safe-action').length,document.querySelector('#open-privacy').getBoundingClientRect().width,document.body.scrollWidth]
}));
if(!refs.length||refs.some(ref=>ref!=='http://localhost:5517/'))throw Error('Incorrect map referrer');console.log('Map referrer OK');console.log('photo',await p.evaluate(async()=>{const f=await new Promise(r=>document.createElement('canvas').toBlob(r));return (await test.prepareSharedPhoto(f)).type}));await p.evaluate(()=>window.emit('SIGNED_OUT',null));await p.waitForTimeout(600);console.log('logout',await p.evaluate(()=>document.body.className))
for(const path of ['privacy','support','terms','delete-account','community-guidelines']){
await p.goto('http://localhost:5517/'+path+'.html');
if(path==='delete-account'||path==='support'){await p.fill('input[name=email]','test@example.org');await p.click('form button');await p.waitForTimeout(300);console.log(await p.textContent('#status'))}console.log(path,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('h1')?.textContent]))}
}finally{await browser.close()}})().catch(e=>{console.error(e.message);process.exitCode=1;})
