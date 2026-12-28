const $=id=>document.getElementById(id);
const input=$('input'),output=$('output'),source=$('source'),target=$('target'),status=$('status'),button=$('translate');
const resultPane=$('result-pane'),resultLabel=$('result-label'),historyList=$('history-list');
const recent=[];
let languages={},busy=false,flipped=false;
function setStatus(text,error=false){status.textContent=text;status.classList.toggle('error',error);}
function setResultLabel(text,ready=false){resultLabel.replaceChildren();const dot=document.createElement('span');dot.className='live-dot';resultLabel.append(dot,document.createTextNode(text));resultLabel.classList.toggle('ready',ready);}
function update(){
  const n=new TextEncoder().encode(input.value).length;
  $('count').textContent=n+' / 500 bytes';$('count').classList.toggle('error',n>500);
  $('count-bar').style.width=Math.min(n/500*100,100)+'%';$('count').parentElement.classList.toggle('over-limit',n>500);
  button.disabled=busy||n>500||!input.value.trim()||!source.value||!target.value;
  $('copy').disabled=$('speak').disabled=!output.value;
  $('pair-label').textContent=languages[source.value]&&languages[target.value]?languages[source.value]+' → '+languages[target.value]:'Choose your languages';
}
function invalidate(){output.value='';resultPane.classList.remove('success');setResultLabel('Ready');update();}
fetch('/api/languages').then(r=>{if(!r.ok)throw Error('Unable to load languages.');return r.json();}).then(data=>{
  languages=data;
  for(const [code,name] of Object.entries(data)){source.add(new Option(name,code));target.add(new Option(name,code));}
  source.value='en';target.value='ta';update();
}).catch(()=>setStatus('Unable to load languages. Refresh to try again.',true));
input.addEventListener('input',invalidate);
source.onchange=target.onchange=invalidate;
$('swap').onclick=()=>{[source.value,target.value]=[target.value,source.value];if(output.value)input.value=output.value;flipped=!flipped;$('swap').classList.toggle('flipped',flipped);invalidate();setStatus('Languages swapped.');};
$('clear').onclick=()=>{input.value='';invalidate();setStatus('Ready to translate.');input.focus();};
$('paste').onclick=async()=>{try{input.value=await navigator.clipboard.readText();invalidate();setStatus('Text pasted.');}catch{setStatus('Clipboard unavailable. Paste directly into the text box.',true);}input.focus();};
document.querySelectorAll('.sample').forEach(b=>b.onclick=()=>{input.value=b.dataset.phrase;source.value='en';invalidate();setStatus('Sample loaded. Choose a language and translate.');$('translator').scrollIntoView({block:'nearest',behavior:'smooth'});input.focus({preventScroll:true});});
async function viaServer(body){
  const r=await fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await r.json();if(!r.ok)throw Error(data.error||'Translation service unavailable.');return data.translation;
}
async function translateText(body){
  if(body.source===body.target)return body.text;
  const url=new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q',body.text);url.searchParams.set('langpair',body.source+'|'+body.target);
  let response;
  try{response=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(12000)});}
  catch{setStatus('Trying the server connection…');return viaServer(body);}
  if(!response.ok)throw Error('Translation provider unavailable (HTTP '+response.status+').');
  const data=await response.json();
  if(String(data.responseStatus)!=='200'||data.quotaFinished===true)throw Error('Translation provider unavailable or quota exceeded.');
  const result=data.responseData?.translatedText;
  if(typeof result!=='string'||!result.trim())throw Error('Provider returned no translation.');
  const decoder=document.createElement('textarea');decoder.innerHTML=result;return decoder.value;
}
function renderHistory(){
  historyList.replaceChildren();$('clear-history').disabled=recent.length===0;
  if(!recent.length){const p=document.createElement('p');p.className='empty-history';p.textContent='Your completed translations will appear here.';historyList.append(p);return;}
  recent.forEach(item=>{const row=document.createElement('button');row.type='button';row.className='history-item';for(const [code,txt] of [[item.source,item.text],[item.target,item.translation]]){const group=document.createElement('span'),small=document.createElement('small'),label=document.createElement('strong');small.textContent=languages[code]||code;label.textContent=txt;group.append(small,label);row.append(group);}const arrow=document.createElement('b');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');row.append(arrow);row.onclick=()=>{source.value=item.source;target.value=item.target;input.value=item.text;output.value=item.translation;setResultLabel('Complete',true);setStatus('Translation restored from this session.');update();$('translator').scrollIntoView({behavior:'smooth'});};historyList.append(row);});
}
$('clear-history').onclick=()=>{recent.length=0;renderHistory();};
async function performTranslation(){
  if(button.disabled)return;
  busy=true;output.value='';resultPane.classList.remove('success');resultPane.classList.add('busy');setResultLabel('Translating');setStatus('Finding the right words…');button.querySelector('.translate-text').textContent='Translating';update();
  const body={text:input.value,source:source.value,target:target.value};
  try{
    const translation=await translateText(body);
    if(body.text===input.value&&body.source===source.value&&body.target===target.value){
      output.value=translation;setResultLabel('Complete',true);setStatus('Translation complete.');resultPane.classList.add('success');
      recent.unshift({...body,translation});recent.splice(8);renderHistory();
    }else{setResultLabel('Ready');setStatus('Input changed. Translate again.');}
  }catch(e){setResultLabel('Unavailable');setStatus(e.message||'Translation failed.',true);}
  finally{busy=false;resultPane.classList.remove('busy');button.querySelector('.translate-text').textContent='Translate';update();}
}
button.onclick=performTranslation;
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();performTranslation();}});
$('copy').onclick=async()=>{if(!output.value)return;try{await navigator.clipboard.writeText(output.value);setStatus('Copied to clipboard.');}catch{output.select();setStatus('Select and copy the text manually.');}};
$('speak').onclick=()=>{if(!output.value)return;if(!('speechSynthesis'in window)){setStatus('Speech is unavailable in this browser.',true);return;}const msg=new SpeechSynthesisUtterance(output.value);msg.lang=target.value;msg.onerror=()=>setStatus('Speech playback is unavailable for this voice.',true);speechSynthesis.cancel();speechSynthesis.speak(msg);};
function theme(dark){document.body.classList.toggle('dark',dark);$('theme-toggle').setAttribute('aria-pressed',String(dark));$('theme-toggle').setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');$('theme-icon').textContent=dark?'☀':'☾';document.querySelector('.theme-label').textContent=dark?'Light mode':'Dark mode';try{localStorage.setItem('voca-theme',dark?'dark':'light');}catch{}}
let saved='light';try{saved=localStorage.getItem('voca-theme')||'light';}catch{}theme(saved==='dark');$('theme-toggle').onclick=()=>theme(!document.body.classList.contains('dark'));
update();
