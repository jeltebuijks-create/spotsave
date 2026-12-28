if(location.pathname.startsWith('/support')&&location.search==='?access')document.querySelector('select[name=kind]').value='access';
const form=document.querySelector('#request');
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const status=document.querySelector('#status'),button=form.querySelector('button');
  button.disabled=true;
  status.textContent='Even geduld…';
  try {
    const {supabaseUrl,supabaseAnonKey}=window.SPOTSAVE_CONFIG;
    const response=await fetch(supabaseUrl.replace(/\/$/,'')+'/rest/v1/privacy_requests',{
      method:'POST',headers:{apikey:supabaseAnonKey,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    if(!response.ok)throw Error();
    status.textContent='Verzoek verstuurd. Bij meerdere verzoeken binnen een uur kan de limiet bereikt zijn. Bewaar je eigen kopie.';
    form.reset();
  }catch{status.textContent='Versturen mislukt. Controleer je verbinding en probeer later opnieuw.';}
  finally{button.disabled=false;}
});