import { createClient } from 'npm:@supabase/supabase-js@2.121.0';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store'
};
const response = (status:number, result:string) => Response.json({result},{status,headers});

Deno.serve(async request=>{
  if(request.method==='OPTIONS')return new Response(null,{headers});
  if(request.method!=='POST'||!request.headers.get('content-type')?.startsWith('application/json'))return response(400,'invalid');
  const token=request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if(!token)return response(401,'login');
  try{
    const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      {auth:{persistSession:false,autoRefreshToken:false}});
    const {data:{user},error}=await admin.auth.getUser(token);
    if(error||!user||user.is_anonymous)return response(401,'login');
    const {data:claims,error:invalid}=await admin.auth.getClaims(token);
    if(invalid||!claims||claims.claims.sub!==user.id)return response(401,'login');
    const methods:unknown=claims.claims.amr;
    const now=Date.now()/1000;
    if(!Array.isArray(methods)||!methods.some(entry=>typeof entry==='object'&&entry&&
      ['password','oauth','otp'].includes(entry.method)&&entry.timestamp>=now-300&&entry.timestamp<=now+10))
      return response(403,'reauth');
    const input=await request.json();
    if(input?.confirm!=='DELETE'||input.account!==user.id)return response(400,'confirmation');
    // No hard delete until Storage confirms the inventory is empty.
    for(let page=0;page<50;page++){
      const {data:files,error:listError}=await admin.rpc('account_files',{account_id:user.id});
      if(listError||!Array.isArray(files))return response(503,'inventory');
      if(!files.length){
        const {error:deleteError}=await admin.auth.admin.deleteUser(user.id);
        return deleteError?response(503,'retry'):response(200,'deleted');
      }
      for(const bucket of ['feed-photos','shared-map-photos']){
        const paths=files.filter(file=>file.bucket===bucket).map(file=>file.path);
        if(paths.length){
          const {error:storageError}=await admin.storage.from(bucket).remove(paths);
          if(storageError)return response(503,'retry');
        }
      }
    }
    return response(503,'retry');
  }catch{return response(503,'retry');}
});
