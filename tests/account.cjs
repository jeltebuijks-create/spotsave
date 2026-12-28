const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const assert=require('node:assert/strict');
const ts=require('node:module').stripTypeScriptTypes;
const source=ts(read('supabase/functions/delete-account/index.ts')).replace(/^import .*$/m,'');
let handler,active=true,removed=false,deleted=false,old=false,fail=false;
const mock={
 auth:{getUser:async()=>({data:{user:active?{id:'one'}:null}}),
 getClaims:async()=>({data:{claims:{sub:'one',amr:[{method:'password',timestamp:old?0:Date.now()/1000}]}}}),
 admin:{deleteUser:async id=>{assert.equal(id,'one');assert.ok(removed);deleted=true;return {}}}},
 rpc:async(name,args)=>{assert.equal(args.account_id,'one');return {data:removed?[]:[{bucket:'feed-photos',path:'one/test.jpg'}]}},
 storage:{from:()=>({remove:async()=>{if(fail)return{error:true};removed=true;return {}}})}
};
new Function('createClient','Deno',source)(()=>mock,{env:{get:()=>''},serve:fn=>{handler=fn}});
async function expectStatus(code,account='one'){
const result=await handler(new Request('https://local.invalid',{method:'POST',headers:{authorization:'Bearer test','content-type':'application/json'},body:JSON.stringify({confirm:'DELETE',account})}));
assert.equal(result.status,code);
}
(async()=>{
active=false;await expectStatus(401);active=true;old=true;await expectStatus(403);old=false;
await expectStatus(400,'other');fail=true;await expectStatus(503);assert.ok(!deleted);
fail=false;await expectStatus(200);assert.ok(deleted);console.log('Account function checks passed');
})().catch(err=>{console.error(err);process.exitCode=1;});
