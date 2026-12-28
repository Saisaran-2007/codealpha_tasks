const $=id=>document.getElementById(id), input=$('input'), output=$('output'), source=$('source'), target=$('target'), status=$('status'), button=$('translate');
const update=()=>{const n=new TextEncoder().encode(input.value).length;$('count').textContent=n+' / 500 bytes';$('count').classList.toggle('error',n>500);button.disabled=n>500||!input.value.trim()||button.dataset.busy==='yes'||!source.value||!target.value;};
fetch('/api/languages').then(r=>r.json()).then(data=>{for(const [code,name] of Object.entries(data)){source.add(new Option(name,code));target.add(new Option(name,code));}source.value='en';target.value='ta';update();}).catch(()=>status.textContent='Unable to load languages.');
input.addEventListener('input',()=>{output.value='';update();});source.onchange=target.onchange=()=>{output.value='';update();};$('swap').onclick=()=>{[source.value,target.value]=[target.value,source.value];if(output.value){input.value=output.value;output.value='';}update();};
$('clear').onclick=()=>{input.value=output.value='';status.textContent='Ready to translate.';update();input.focus();};
document.querySelectorAll('.sample').forEach(b=>b.onclick=()=>{input.value=b.textContent;source.value='en';output.value='';update();});
async function viaServer(body){
  const r=await fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await r.json();
  if(!r.ok)throw Error(data.error||'Translation service unavailable.');
  return data.translation;
}
async function translateText(body){
  if(body.source===body.target)return body.text;
  const url=new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q',body.text);
  url.searchParams.set('langpair',body.source+'|'+body.target);
  // MyMemory supports browser requests; retain the Python endpoint as a transport fallback.
  // Do not retry provider errors or quotas through the server.
  let response;
  try{response=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(12000)});}
  catch{status.textContent='Trying the server connection…';return viaServer(body);}
  if(!response.ok)throw Error('Translation provider unavailable (HTTP '+response.status+').');
  const data=await response.json();
  if(String(data.responseStatus)!=='200'||data.quotaFinished===true)throw Error('Translation provider unavailable or quota exceeded.');
  const result=data.responseData?.translatedText;
  if(typeof result!=='string'||!result.trim())throw Error('Provider returned no translation.');
  const decoder=document.createElement('textarea');
  decoder.innerHTML=result;
  return decoder.value;
}
button.onclick=async()=>{button.dataset.busy='yes';update();output.value='';status.textContent='Translating…';const body={text:input.value,source:source.value,target:target.value};try{const translation=await translateText(body);if(body.text===input.value&&body.source===source.value&&body.target===target.value){output.value=translation;status.textContent='Translation complete.';}else status.textContent='Input changed. Translate again.';}catch(e){status.textContent=e.message||'Translation failed.';}finally{button.dataset.busy='no';update();}};
$('copy').onclick=async()=>{if(!output.value)return;try{await navigator.clipboard.writeText(output.value);status.textContent='Copied to clipboard.';}catch{output.select();status.textContent='Select and copy the text manually.';}};
$('speak').onclick=()=>{if(!output.value)return;if(!('speechSynthesis' in window)){status.textContent='Speech is not available in this browser.';return;}const msg=new SpeechSynthesisUtterance(output.value);msg.lang=target.value;speechSynthesis.cancel();speechSynthesis.speak(msg);}; update();
