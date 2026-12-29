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
if(user)localStorage.setItem("spotsave-tour-v2:"+user.id,"1");window.test={loadOverview,toggleFavorite,renderPlaces,applyLanguage,applyAppStyle,applyDisplayMode,renderSpinWheel,spinForDiscover,renderDiscover,profileLink,collectionEditor,openCollection,keepPlace,library,state,switchPage,renderSocialFeed,writeRecord,readRecords,PLACE_STORE,prepareSharedPhoto};init();`)});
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
const themeAudit=await p.evaluate(()=>{
 const contrast=(a,b)=>{const lum=color=>{const rgb=color.match(/\d+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const result=[];
 for(const theme of ['navy','blue','sage','violet','sunset','jubon'])for(const mode of ['light','dark']){
  test.applyAppStyle(theme);test.applyDisplayMode(mode);
  const button=document.querySelector('#spin-discover-button');button.disabled=false;
  const style=getComputedStyle(button),ratio=contrast(style.color,style.backgroundColor);
  const searchStyle=getComputedStyle(document.querySelector('#discover-search-input'));
  const searchRatio=contrast(searchStyle.color,searchStyle.backgroundColor);
  const mapSearch=document.querySelector('#place-search'),mapSearchStyle=getComputedStyle(mapSearch);
  const mapSearchBackground=mapSearchStyle.backgroundColor==='rgba(0, 0, 0, 0)'?getComputedStyle(mapSearch.parentElement).backgroundColor:mapSearchStyle.backgroundColor;
  const mapSearchRatio=contrast(mapSearchStyle.color,mapSearchBackground);
  const authStyle=getComputedStyle(document.querySelector('#auth-email'));
  const authRatio=contrast(authStyle.color,authStyle.backgroundColor);
  test.renderSpinWheel(Array.from({length:8},(_,id)=>({id:String(id),name:'Spot '+id})));
  result.push({theme,mode,ratio,searchRatio,mapSearchRatio,authRatio,background:style.backgroundColor,wheel:getComputedStyle(document.querySelector('#activity-wheel')).backgroundImage,themeColor:document.querySelector('meta[name="theme-color"]').content});
 }
 test.applyAppStyle('navy');test.applyDisplayMode('dark');
 return result;
});
assert.equal(themeAudit.length,12);
for(const theme of themeAudit)assert.ok(theme.ratio>=4.5,`${theme.theme}/${theme.mode} button contrast ${theme.ratio}`);
for(const theme of themeAudit)assert.ok(theme.searchRatio>=4.5,`${theme.theme}/${theme.mode} Discover search contrast ${theme.searchRatio}`);
for(const theme of themeAudit)assert.ok(theme.mapSearchRatio>=4.5,`${theme.theme}/${theme.mode} map search contrast ${theme.mapSearchRatio}`);
for(const theme of themeAudit)assert.ok(theme.authRatio>=4.5,`${theme.theme}/${theme.mode} sign-in input contrast ${theme.authRatio}`);
for(const theme of themeAudit)assert.match(theme.wheel,/conic-gradient/);
assert.equal(themeAudit.find(x=>x.theme==='jubon'&&x.mode==='light').themeColor,'#f5f3ed');
assert.equal(themeAudit.find(x=>x.theme==='jubon'&&x.mode==='dark').themeColor,'#111b17');
assert.equal(themeAudit.find(x=>x.theme==='jubon'&&x.mode==='dark').background,'rgb(215, 184, 117)');
assert.equal(themeAudit.find(x=>x.theme==='jubon'&&x.mode==='light').background,'rgb(24, 35, 30)');
assert.match(await p.evaluate(()=>getComputedStyle(document.querySelector('#activity-wheel')).backgroundImage),/conic-gradient/);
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

await p.evaluate(()=>test.switchPage('home'));

// Two distinct conversations with the same person.
assert.match(await p.innerText('#ss-greeting'),/testname/);
assert.equal(await p.locator('#home-sections h3').count(),2);
assert.ok(await p.isVisible('#home-primary-save'));
await p.evaluate(()=>test.switchPage('friends'));await p.waitForTimeout(300);p.setDefaultTimeout(3000);
await p.evaluate(()=>{
 const {state,switchPage}=test;

 const profile={id:'bob',display_name:'Bob',username:'bob'};
 state.socialFriends=[{id:'ab',profile}];
 state.sharedMaps=[{id:'map',owner_id:'alice',name:'Trip',icon:'📍',members:[{user_id:'alice',profile:{id:'alice',display_name:'Alice',username:'alice'}},{user_id:'bob',profile}]}];
 const original=state.supabase.from;
 window.rows={direct_messages:[{sender_id:'bob',id:'dm',body:'Only us'}],shared_map_ideas:[],shared_map_places:[{id:'spot',added_by:'bob',place_name:'Utrecht',latitude:52,longitude:5}],posts:[]};
 state.supabase.from=table=>{
  if(!rows[table])return original(table);
  const q={select:()=>q,order:()=>q,eq:()=>q,or:()=>q,limit:()=>({data:rows[table].map(m=>({...m,created_at:new Date().toISOString()}))}),insert:m=>{rows[table].push({...m,id:'new'+rows[table].length});return {data:[]}}};
  return q;
 };
});
await p.click('#find-person');
assert.ok(await p.isVisible('#social-search-username'));
assert.equal(await p.isVisible('#chat-panel'),false);await p.click('#friends-back');
await p.click('#make-map');
assert.ok(await p.isVisible('#shared-map-name'));
assert.equal(await p.locator('#map-admin').evaluate(node=>node.open),false);
assert.equal(await p.isVisible('#shared-maps-card'),false);await p.click('#friends-back');
assert.equal(await p.locator('#page-friends [data-friend-panel],#inbox-tools').count(),0);
await p.evaluate(()=>{test.state.language='nl';test.applyLanguage()});
await p.setViewportSize({width:320,height:680});
await p.fill('#chat-filter','Bob');assert.equal(await p.locator('.thread-open').count(),1);await p.fill('#chat-filter','');
await p.evaluate(async()=>{
 const db=test.state.supabase;
 window.pending={bob:1,map:1};
 db.rpc=async(name,args)=>{
   if(name==='read_chat')pending[args.destination]=0;
   return {data:name==='chat_overview'?Object.entries(pending).map(([destination,unread])=>({destination,unread,is_room:destination==='map',preview:'Text',last_at:new Date().toISOString()})):[]};
 };
 await test.loadOverview();
});
const navBadge='.nav-item[data-page="friends"] .ss-badge';
assert.equal(await p.locator(navBadge).first().textContent(),'2');
await p.click('#chat-list button:has-text("Bob")',{timeout:2500});
await p.waitForSelector('#social-messages .social-message');
assert.match(await p.innerText('#social-messages'),/Only us/);
assert.ok(await p.isVisible('#social-map-settings'));
await p.click('#social-map-settings');
assert.equal(await p.locator('#ss-dialog input[type=file][accept="image/*"]').count(),1);
assert.equal(await p.locator('#ss-dialog input[type=checkbox]').count(),1);
await p.click('#ss-dialog .ss-head button');
await p.waitForFunction(()=>pending.bob===0);
assert.equal(await p.locator(navBadge).first().textContent(),'1');
await p.evaluate(()=>{
 const db=test.state.supabase,from=db.from;
 db.from=table=>{
  const q=from(table);
  if(table==='direct_messages'&&window.failOnce){
    q.insert=()=>{window.failOnce=false;return {error:{code:'PGRST204'}}};
  }
  return q;
 };
 window.failOnce=true;
});
await p.fill('#social-message-input','Privé test');
await p.click('#social-message-form button[type=submit]');
assert.match(await p.innerText('#send-status'),/chat-setup.sql/);
assert.equal(await p.inputValue('#social-message-input'),'Privé test');
await p.click('#social-message-form button[type=submit]');
await p.waitForSelector('#social-messages .own');
assert.match(await p.innerText('#social-messages'),/Privé test/);
assert.equal(await p.inputValue('#social-message-input'),'');
const addIdea=async text=>{
 assert.equal(await p.locator('#social-chat .thread-map,#shared-maps-card:visible,#ideas-inline').count(),0);
 await p.click('#chat-tools .chat-idea');
 await p.fill('.idea-input',text);await p.click('#ss-dialog .primary');
 await p.waitForSelector('#social-messages .idea-card');
 assert.match(await p.innerText('#social-messages'),new RegExp(text));
 await p.click('#chat-tools .chat-shared');
 assert.match(await p.innerText('#ss-dialog'),new RegExp(text));
 await p.click('#ss-dialog .shared-entry:has-text("'+text+'")');
};
await addIdea('Picnic Bob');
assert.equal(await p.evaluate(()=>rows.direct_messages[2].recipient_id),'bob');
await p.click('.chat-spot');
assert.ok(await p.isVisible('#ss-dialog'));
await p.click('#ss-dialog .ss-head button');
await p.fill('#social-message-input','draft');
await p.click('#social-close-chat');
await p.click('#chat-list button:has-text("Trip")');
assert.equal(await p.inputValue('#social-message-input'),'');
assert.doesNotMatch(await p.innerText('#social-messages'),/Only us|Privé test/);
await p.waitForFunction(()=>pending.map===0);
assert.ok(await p.isVisible('#social-map-settings'));
await p.click('#social-map-settings');
assert.equal(await p.locator('#ss-dialog input[type=text]').count(),2);
assert.equal(await p.locator('#ss-dialog input[type=file][accept="image/*"]').count(),1);
assert.equal(await p.locator('#ss-dialog input[type=checkbox]').count(),1);
assert.ok(await p.locator('#ss-dialog .ss-action:has-text("Verwijder voor mezelf")').count());
assert.ok(await p.locator('#ss-dialog .ss-action:has-text("Verwijder voor iedereen")').count());
await p.locator('#ss-dialog input[type=checkbox]').check();
await p.click('#ss-dialog .ss-head button');
assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('spotsave-muted-chats:alice')).includes('room:map')),true);
await p.click('#social-map-settings');
assert.equal(await p.locator('#ss-dialog input[type=checkbox]').isChecked(),true);
await p.click('#ss-dialog .ss-head button');
await p.waitForFunction(()=>Array.from(document.querySelectorAll('.nav-item[data-page="friends"] .ss-badge')).every(b=>b.hidden&&!b.textContent));
await p.click('#social-messages .chat-buttons .reply-tool',{timeout:2500});
await p.fill('#social-message-input','Nice!');
await p.click('#social-message-form button[type=submit]');
await p.waitForSelector('#social-messages .own',{timeout:2500});
assert.equal(await p.evaluate(()=>rows.shared_map_ideas[0].place_ref),'spot');
await p.click('#social-messages [data-item=spot] .chat-buttons .heart-tool');
assert.equal(await p.evaluate(()=>rows.shared_map_ideas[1].heart),true);
assert.equal(await p.evaluate(()=>rows.direct_messages.length),3);
await addIdea('Museum Trip');
assert.doesNotMatch(await p.innerText('#social-messages'),/Picnic Bob/);
assert.equal(await p.evaluate(()=>rows.shared_map_ideas[2].map_id),'map');
assert.equal(await p.evaluate(()=>rows.shared_map_ideas[2].chat),false);
await p.click('.chat-shared');
assert.match(await p.innerText('#ss-dialog'),/Utrecht/);
await p.click('#ss-dialog .shared-entry:has-text("Utrecht")');
await p.evaluate(()=>{
 const db=test.state.supabase;
 const original=db.from;
 db.from=table=>table==='chat_images'?{select(){return this},eq(){return this},single(){return {data:{jpeg:window.pic.picture}}}}:original(table);
 db.rpc=async(name,args)=>{
  if(name==='chat_photo'){
   window.pic=args;
   rows.shared_map_ideas.push({id:'photo',author_id:'alice',body:'📷',chat_images:{id:'pic'}});
  }
  return {data:[]};
 };
});
await p.waitForTimeout(250);
assert.ok(await p.evaluate(()=>{
 const button=document.querySelector('#social-message-form button[type=submit]').getBoundingClientRect();
 const chat=document.querySelector('#social-chat').getBoundingClientRect();
 const header=document.querySelector('#social-close-chat').getBoundingClientRect();
 return button.bottom<=innerHeight&&button.bottom>innerHeight-30&&button.right<=innerWidth&&header.top<25&&chat.width===innerWidth&&chat.height===innerHeight;
}));
await p.click('#chat-camera');
const bytes=await p.evaluate(()=>document.createElement('canvas').toDataURL('image/png').split(',')[1]);
await p.setInputFiles('#ss-dialog input[type=file]',{name:'photo.png',mimeType:'image/png',buffer:Buffer.from(bytes,'base64')});
await p.click('#ss-dialog .primary');
await p.waitForSelector('.chat-media img');
assert.ok(await p.evaluate(()=>pic.is_room&&pic.destination==='map'&&pic.picture.startsWith('/9j/')));

// The message list owns scrolling, including while the available height shrinks.
await p.evaluate(()=>{
 for(let i=0;i<24;i++)rows.shared_map_ideas.push({id:'extra'+i,author_id:'bob',body:'Message '+i,chat:true});
});
await p.click('#social-refresh-messages');
await p.waitForSelector('[data-item="extra23"]');
await p.locator('#social-messages').evaluate(list=>list.scrollTop=0);
await p.waitForSelector('#jump-chat');
assert.ok(await p.isHidden('.mobile-nav'));
await p.click('#jump-chat');
await p.waitForFunction(()=>{const list=document.querySelector('#social-messages');return list.scrollHeight-list.scrollTop-list.clientHeight<20});
await p.focus('#social-message-input');
for(const [width,height] of [[320,390],[1200,820],[320,680]]){
 await p.setViewportSize({width,height});
 await p.waitForFunction(()=>{const list=document.querySelector('#social-messages');return document.querySelector('#social-chat').clientHeight===innerHeight&&list.scrollHeight-list.clientHeight-list.scrollTop<2;});
 assert.ok(await p.evaluate(()=>{
   const r=id=>document.querySelector(id).getBoundingClientRect();
   return r('#social-close-chat').top>=0&&r('#social-message-form').bottom<=innerHeight&&r('#social-messages').height>70&&r('#social-chat').width===innerWidth;
 }));
}
console.log('Full-screen chat OK');
await p.click('#social-close-chat');
console.log('Chats OK');
// A map tap and a discovery can be sent without creating a local record.
const count=await p.evaluate(()=>{
 test.switchPage('map');
 test.state.map.fire('click',{latlng:{lat:52.123456,lng:5.234567}});
 return test.state.places.length;
});
await p.click('#map-send-point');
assert.ok(await p.isDisabled('#ss-dialog .send-point'));
await p.fill('#ss-dialog input[type=text]','Pin');
await p.click('.recipient:has-text("Bob")');
await p.click('.send-point');
await p.waitForSelector('#ss-dialog',{state:'hidden'});
assert.deepEqual(await p.evaluate(()=>{const r=rows.posts.at(-1);return [r.direct_to,r.latitude,r.longitude,r.place_name,r.caption,r.photo_path]}),['bob',52.123456,5.234567,'Pin','',null]);
await p.evaluate(()=>{
 test.switchPage('discover');
 Object.assign(test.state,{discoverLoading:false,discoverKind:'all',discoverView:'nearby',discover:[{id:'p',name:'Canal',lat:52,lng:5,category:'Park',kind:'park',note:'Private note',imageUrl:'https://example.com/image.jpg'}]});
 test.renderDiscover();
});
await p.click('#discover-grid .send-spot');
await p.click('.recipient:has-text("Trip")');
assert.match(await p.innerText('.point-notice'),/toekomstige/);
await p.click('.send-point');
await p.waitForSelector('#ss-dialog',{state:'hidden'});
assert.deepEqual(await p.evaluate(()=>{const r=rows.shared_map_places.at(-1);return [r.map_id,r.latitude,r.longitude,r.place_name,r.caption,r.photo_path]}),['map',52,5,'Canal','',null]);
assert.equal(await p.evaluate(()=>test.state.places.length),count);
console.log('Map and Discover sharing OK');

await p.evaluate(()=>{test.switchPage('account');test.profileLink()});
assert.ok(await p.isVisible('#ss-dialog img'));console.log('QR OK');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;})
