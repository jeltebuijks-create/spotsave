const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const {PGlite}=require('@electric-sql/pglite');(async()=>{const db=new PGlite(),run=q=>db.exec(q);await run("create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb);create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;grant usage on schema auth to authenticated; create schema storage;create table storage.buckets(id text primary key,name text, public boolean,file_size_limit bigint,allowed_mime_types text[]);create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security; grant usage on schema storage to authenticated;grant select,insert,delete on storage.objects to authenticated; create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$;"); await run(read('supabase/schema.sql').replace(/create extension if not exists pgcrypto[^;]*;/i,'')); await run(read('supabase/security.sql'));await run(read('supabase/privacy.sql'));await run(read('supabase/privacy.sql'));await run(read('supabase/retention.sql'));await run(read('supabase/retention.sql'));await run(read('supabase/social.sql'));await run(read('supabase/social.sql'));await run(read('supabase/chat.sql'));await run(read('supabase/chat.sql'));await run(read('supabase/friends.sql'));await run(read('supabase/friends.sql'));await run(read('supabase/chat-setup.sql'));console.log('schema OK');const a="11111111-1111-4111-8111-111111111111",b=a.replaceAll("1","2"),c=a.replaceAll("1","3"),login=id=>run("set role authenticated;set request.jwt.claim.sub='"+id+"'"),check=async(table,n)=>{const actual=(await db.query('select * from '+table)).rows.length;if(actual!==n)throw Error(table+' '+actual+' expected '+n);console.log(table,n)};
await run("insert into auth.users(id) values ('"+a+"'),('"+b+"'),('"+c+"')");await login(a);
await run(`insert into public.friendships(requester_id,addressee_id,status) values ('${a}','${b}','pending')`);await login(b);await run("update friendships set status='accepted'");await login(a);
const m=(await db.query(`insert into shared_maps(owner_id,name) values ('${a}','Test') returning id`)).rows[0].id;
await run(`insert into shared_map_members(map_id,user_id,added_by) values ('${m}','${b}','${a}');insert into direct_messages(sender_id,recipient_id,body) values ('${a}','${b}','test');insert into posts(id,author_id,place_name,latitude,longitude,photo_path) values ('${a}','${a}','test',1,2,'${a}/${a}.jpg');insert into storage.objects(bucket_id,name) values ('feed-photos','${a}/${a}.jpg')`);await login(b);
await run(`insert into shared_map_ideas(map_id,author_id,body) values ('${m}','${b}','test')`);

// Social expansion with A and B already friends.
const rejectWrite=async(statement,code='42501')=>{
  try{await run(statement)}catch(error){if(error.code===code)return;throw error}
  throw Error('Expected rejection: '+statement);
};
await login(a);
await check("inbox where kind='accepted'",1);
await rejectWrite(`insert into friendships(requester_id,addressee_id) values ('${a}','${b}')`,'23505');
await login(c);
await run("insert into social_options(requests) values(false)");
await login(a);
await rejectWrite(`insert into friendships(requester_id,addressee_id) values ('${a}','${c}')`);
await login(c);await run("update social_options set requests=true");
for(const decision of ['cancel','decline','accept']){
 await login(a);
 await run(`insert into friendships(requester_id,addressee_id) values ('${a}','${c}')`);
 await login(c);await check("inbox where kind='request'",1);
 if(decision==='cancel')await login(a);
 if(decision!=='accept')await run(`delete from friendships where addressee_id='${c}'`);
 else await run("update friendships set status='accepted'");
}

// A and C are friends too. C is not a member of AB's map.
await login(a);
const dm=(await db.query("select id from direct_messages")).rows[0].id;
const idea=(await db.query("select id from shared_map_ideas")).rows[0].id;
const other=(await db.query(`insert into shared_maps(owner_id,name) values ('${a}','Other') returning id`)).rows[0].id;
await rejectWrite(`insert into direct_messages(sender_id,recipient_id,body,reply_id) values ('${a}','${c}','wrong chat','${dm}')`,'P0001');
await rejectWrite(`insert into shared_map_ideas(map_id,author_id,body,chat,reply_id) values ('${other}','${a}','wrong map',true,'${idea}')`,'P0001');
await run(`delete from shared_maps where id='${other}';
 insert into shared_map_ideas(map_id,author_id,body,chat,reply_id) values ('${m}','${a}','reply',true,'${idea}')`);
await login(b);
await check('shared_map_ideas where chat',1);
const heart=`insert into direct_messages(sender_id,recipient_id,body,reply_id,heart) values ('${b}','${a}','♥','${dm}',true)`;
await run(heart);await rejectWrite(heart,'23505');
await login(c);
await check('shared_map_ideas',0);await check('direct_messages',0);
await rejectWrite(`insert into shared_map_ideas(map_id,author_id,body,chat) values ('${m}','${c}','private',true)`);
await login(b);await run('delete from direct_messages where heart');
await login(a);await run('delete from shared_map_ideas where chat');
await login(a);
await run(`insert into posts(id,author_id,direct_to,place_name,latitude,longitude,photo_path)
 values ('${b}','${a}','${b}','Private',1,2,'${a}/${b}.jpg');
 insert into storage.objects(bucket_id,name) values ('feed-photos','${a}/${b}.jpg')`);
await login(c);await check('posts',1);await check('storage.objects',1);
await rejectWrite(`insert into post_likes(post_id,user_id) values ('${b}','${c}')`);
await login(b);
await check('posts',2);await check('storage.objects',2);
await run(`insert into post_likes(post_id,user_id) values ('${b}','${b}');
 insert into post_comments(post_id,author_id,body) values ('${b}','${b}','hello');
 update post_comments set body='edited'`);
await login(a);
await check("inbox where kind='like'",1);await check("inbox where kind='comment'",1);
await run("update post_comments set body='not mine'");
await check("post_comments where body='edited'",1);
await login(c);await check("post_comments",0);await check("post_likes",0);await login(a);
await run(`insert into post_comments(post_id,parent_id,author_id,body) select post_id,id,'${a}','reply' from post_comments`);
await login(b);await check("inbox where kind='reply'",1);
await run("update inbox set seen=true");await check('inbox where not seen',0);
await run("delete from post_likes;delete from post_comments");await check('post_likes',0);await check('post_comments',1);
await run(`insert into hidden_maps(map_id) values ('${m}')`);await check('hidden_maps',1);
await run('delete from shared_maps');await check('shared_maps',1);
await login(a);await check('hidden_maps',0);await check('shared_map_ideas',1);
await run("insert into social_options(muted,share_feed) values(array['like'],false)");
await login(b);await check('posts',1);
await run(`insert into post_likes(post_id,user_id) values ('${b}','${b}')`);
await login(a);await check("inbox where kind='like'",1);
await run(`update social_options set share_feed=true;delete from storage.objects where name='${a}/${b}.jpg';delete from posts where id='${b}';delete from friendships where addressee_id='${c}'`);
await login(b);await run("delete from hidden_maps");
for(const id of [b,c]){await login(id);for(const t of ['shared_maps','shared_map_ideas','direct_messages','posts','storage.objects'])await check(t,id===b?1:0)}
await run('set role anon');try{await check('posts',0);throw Error('anonymous grant')}catch(e){if(e.code!=='42501')throw e}console.log('anon denied');await login(b);await run(`insert into storage.objects(bucket_id,name) values ('shared-map-photos','${m}/${b}/${b}.jpg');insert into shared_map_places(id,map_id,added_by,place_name,latitude,longitude,photo_path) values ('${b}','${m}','${b}','test',2,3,'${m}/${b}/${b}.jpg')`);await login(a);await check('storage.objects',2);await login(c);await check('storage.objects',0);
await login(a);
await run(`insert into shared_map_ideas(map_id,author_id,chat,place_ref,body) values ('${m}','${a}',true,'${b}','Nice!');
insert into shared_map_ideas(map_id,author_id,chat,place_ref,heart,body) values ('${m}','${a}',true,'${b}',true,'♥')`);
await login(b);await check("shared_map_ideas where chat",2);
await login(c);await check("shared_map_ideas where chat",0);
await login(a);await run(`insert into friendships(requester_id,addressee_id) values ('${a}','${c}')`);await login(c);await run("update friendships set status='accepted'");
await login(a);await run(`insert into shared_map_members(map_id,user_id,added_by) values ('${m}','${c}','${a}')`);
// Map and Discover send only the selected point. A map member is not a DM participant.
await run(`insert into posts(author_id,direct_to,place_name,place_address,latitude,longitude,caption,photo_path)
 values ('${a}','${b}','Pin AB','',52.123456,5.234567,'',null);
 insert into shared_map_places(map_id,added_by,place_name,place_address,latitude,longitude,caption,photo_path)
 values ('${m}','${a}','Canal ABC','',52.12,5.23,'',null)`);
await login(b);await check("posts where place_name='Pin AB' and direct_to=auth.uid()",1);
await check("shared_map_places where place_name='Canal ABC'",1);
await login(c);await check("posts where place_name='Pin AB'",0);
await check("shared_map_places where place_name='Canal ABC'",1);
await check("chat_overview() where not is_room",0);
await check("chat_overview() where is_room and preview like '%Canal ABC'",1);

await login(c);await check("shared_map_ideas where chat",2);await check("direct_messages",0);
await login(a);await run(`delete from shared_map_members where user_id='${c}' and map_id='${m}'`);
await login(c);await check("shared_map_ideas where chat",0);
await check("shared_map_places where place_name='Canal ABC'",0);
await check("chat_overview() where is_room",0);
await rejectWrite(`insert into shared_map_places(map_id,added_by,place_name,latitude,longitude) values ('${m}','${c}','Gone',52,5)`);
await login(a);await run("delete from posts where place_name='Pin AB';delete from shared_map_places where place_name='Canal ABC'");

await login(a);await run(`delete from friendships where addressee_id='${c}'`);
await login(b);
const photo=Buffer.from([255,216,255,...Array(24).fill(0),255,217]).toString('base64');
await run(`select chat_photo('${a}',false,'${photo}');select chat_photo('${m}',true,'${photo}');insert into friend_cards(presence,avatar) values (true,'${photo}');select chat_presence(true)`);
await login(a);await check('chat_images',2);await check('friend_cards where active_at is not null',1);
await check('chat_overview() where unread>0',2);
await run(`select read_chat('${m}',true,now());select read_chat('${b}',false,now())`);await check('chat_overview() where unread>0',0);
await check("inbox where not seen and kind in ('map','message')",0);
await login(b);
await run(`insert into direct_messages(sender_id,recipient_id,body) values ('${b}','${a}','New DM');insert into shared_map_ideas(map_id,author_id,chat,body) values ('${m}','${b}',true,'New group message')`);
await login(a);await check("chat_overview() where unread=1",2);
await run(`select read_chat('${b}',false,now())`);await check("inbox where not seen and kind='message'",0);await check("inbox where not seen and kind='map'",1);
await check("chat_overview() where unread>0",1);
await run(`select read_chat('${m}',true,now())`);await check("chat_overview() where unread>0",0);
await login(c);await check('chat_images',0);await check('chat_overview()',0);await check('friend_cards',0);
await rejectWrite(`select chat_photo('${m}',true,'${photo}')`);
await login(b);
const denied=async sql=>{
 try{await run(sql);}catch(e){if(['42501','23514'].includes(e.code))return;throw e}
 throw Error('Expected request to be denied');
};
await denied("select * from safety_reports");
await denied("select * from privacy_requests");
await denied("insert into shared_map_ideas(map_id,author_id,body) values ('"+m+"','"+b+"','send me your password')");
await run("reset role;insert into safety_limits values ('"+b+"',now()+interval '1 hour','test')");
await login(b);await check('posts',0);await check('storage.objects',0);
await run("reset role;delete from safety_limits");await login(b);
await run(`insert into safety_reports(subject,kind,item,reason) values ('${a}','post','${a}','test');
insert into safety_blocks(blocked,label) values ('${a}','Alice')`);for(const t of ['posts','storage.objects','friendships','direct_messages','shared_maps'])await check(t,0);
await run("set role anon;insert into privacy_requests(kind,email) values ('delete','test@example.org');reset role");await check('privacy_requests',1);await check('safety_reports',1);
await run("update privacy_requests set status='closed';update safety_reports set status='resolved'");
await check('spotsave_retention_review',2);
await check("spotsave_retention_review where erase_by=closed_at+interval '30 days'",2);
await login(c);
await denied('select * from spotsave_retention_review');
await run("reset role;update privacy_requests set status='verifying';update safety_reports set status='reviewing'");
await check('spotsave_retention_review',0);
await check('privacy_requests where closed_at is null',1);
await check('safety_reports where closed_at is null',1);
await check("account_files('"+a+"')",2);await run("delete from auth.users where id='"+a+"'");await check('shared_maps',0);await check('profiles',2);await check('chat_images',0);await db.close()})().catch(e=>{process.exitCode=1;console.log(e.message,e.position,e.stack.slice(0,350))})
