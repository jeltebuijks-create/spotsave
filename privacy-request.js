const form=document.querySelector('#request');
const access=location.search==='?access'&&form.elements.namedItem('kind')?.tagName==='SELECT';
if(access)form.elements.namedItem('kind').value='access';
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const status=document.querySelector('#status'),button=form.querySelector('button');
  if(button.disabled)return;
  button.disabled=true;
  status.textContent='Verzoek versturen…';
  try {
    const {supabaseUrl,supabaseAnonKey}=window.SPOTSAVE_CONFIG;
    const values=Object.fromEntries(new FormData(form));
    const response=await fetch(supabaseUrl.replace(/\/$/,'')+'/rest/v1/privacy_requests',{
      method:'POST',headers:{apikey:supabaseAnonKey,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify(values)
    });
    if(!response.ok)throw Error();
    const next=values.kind==='delete'?'Je account is nog niet verwijderd. Eerst controleren we je identiteit.':values.kind==='access'?'Je krijgt geen automatische kopie. De beheerder behandelt je aanvraag.':'De beheerder behandelt je verzoek handmatig.';
    status.textContent='Verzonden naar SpotSave. '+next+' Vanaf het vierde verzoek per e-mailadres binnen één uur wordt een verzoek niet opgeslagen. Stuur het in dat geval na een uur opnieuw.';
    form.reset();
    if(access)form.elements.namedItem('kind').value='access';
  }catch{status.textContent='Verzending niet bevestigd. Controleer je verbinding en probeer het later opnieuw.';}
  finally{button.disabled=false;}
});