const $=id=>document.getElementById(id),messages=$('messages'),question=$('question'),send=$('send'),status=$('status');
let busy=false,revision=0,controller=null,questions=[],group='all',ready=false;
let localMode=location.hostname.endsWith('github.io')||location.hostname==='github.io';
function setStatus(text,error=false){status.textContent=text;status.classList.toggle('error',error);}
function setConnection(label,state){$('connection').textContent=label;$('connection-dot').className='signal-dot '+state;}
function updateControls(){send.disabled=busy||!ready||!question.value.trim();$('character-count').textContent=question.value.length+' / 500';document.querySelectorAll('.suggestion').forEach(b=>b.disabled=busy||!ready);}
function scrollLatest(){messages.scrollTop=messages.scrollHeight;}
function createRow(kind){const row=document.createElement('div');row.className='message-row '+kind;const avatar=document.createElement('span');avatar.className='message-avatar';avatar.textContent=kind==='bot'?'O':'YOU';avatar.setAttribute('aria-hidden','true');const bubble=document.createElement('div');bubble.className='bubble';row.append(avatar,bubble);return [row,bubble];}
function add(text,kind,meta=null){
  const [row,bubble]=createRow(kind),p=document.createElement('p');p.textContent=text;bubble.append(p);
  if(kind==='bot'&&meta){
    const tools=document.createElement('div');tools.className='bubble-tools';
    const match=document.createElement('span');match.className='match'+(meta.matched?'':' unmatched');
    if(meta.matched){const pct=Math.max(0,Math.min(100,Math.round(meta.score*100)));const track=document.createElement('span'),fill=document.createElement('i');track.className='match-track';track.setAttribute('aria-hidden','true');fill.style.width=pct+'%';track.append(fill);match.append(track,document.createTextNode('Match '+pct+'%'));match.title=meta.question||'';}
    else match.textContent='No reliable match';
    const copy=document.createElement('button');copy.type='button';copy.className='copy-msg';copy.textContent='Copy';copy.setAttribute('aria-label','Copy this response');copy.onclick=async()=>{try{await navigator.clipboard.writeText(text);copy.textContent='Copied!';setTimeout(()=>copy.textContent='Copy',1500);}catch{setStatus('Clipboard unavailable. Select and copy the response.',true);}};
    tools.append(match,copy);bubble.append(tools);
  }
  messages.append(row);scrollLatest();
}
function addTyping(){const [row,bubble]=createRow('bot');bubble.classList.add('typing');row.setAttribute('aria-label','Orbit is finding an answer');for(let i=0;i<3;i++)bubble.append(document.createElement('i'));messages.append(row);scrollLatest();return row;}
function reset(){revision++;controller?.abort();controller=null;busy=false;messages.replaceChildren();add('Welcome to Orbit! I can help you explore library membership, borrowing, opening hours and more. What would you like to know?','bot');question.value='';setStatus(ready?'Choose a topic or type your question.':'Loading FAQ topics…');updateControls();}
async function ask(value){
  const q=value.trim();
  if(busy||!ready||!q)return;
  if(q.length>500){setStatus('Use 500 characters or fewer.',true);return;}
  const current=revision;const request=new AbortController();controller=request;busy=true;add(q,'user');question.value='';setStatus('Finding the closest FAQ…');updateControls();const typing=addTyping();
  try{let data;
    if(localMode){data=OrbitFAQ.answer(q);}
    else{try{const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q}),signal:AbortSignal.any([request.signal,AbortSignal.timeout(4500)])});data=await response.json();if(!response.ok)throw Error(data.error||'Unable to retrieve an answer.');}
      catch(error){if(request.signal.aborted)throw error;localMode=true;setConnection('Local mode','online');data=OrbitFAQ.answer(q);}}
    await new Promise(resolve=>setTimeout(resolve,260));if(current===revision){typing.remove();add(data.answer,'bot',data);setStatus(data.matched?'Matched against the library FAQ collection.':'Try a more specific library question.');}}
  catch(e){if(current===revision&&e.name!=='AbortError'){typing.remove();add('I couldn’t retrieve an answer right now. Please try again.','bot');setStatus(e.message||'Try again.',true);}}
  finally{typing.remove();if(current===revision){busy=false;controller=null;updateControls();question.focus({preventScroll:true});}}
}
function category(q){if(/\b(member|membership|card|visitor)\b/i.test(q))return 'Membership';if(/borrow|renew|return|reserve an unavailable|loan/i.test(q))return 'Borrowing';return 'Services';}
function renderSuggestions(){const list=$('suggestions'),term=$('faq-search').value.trim().toLowerCase();const filtered=questions.filter(q=>(group==='all'||category(q)===group)&&q.toLowerCase().includes(term));list.replaceChildren();$('faq-count').textContent=filtered.length+(filtered.length===1?' FAQ':' FAQs');if(!filtered.length){const p=document.createElement('p');p.className='suggestions-empty';p.textContent=questions.length?'No questions match this filter.':'No suggestions available.';list.append(p);}filtered.forEach((q,i)=>{const b=document.createElement('button');b.type='button';b.className='suggestion';b.disabled=busy||!ready;const span=document.createElement('span'),arrow=document.createElement('b');span.textContent=q;arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');b.style.animationDelay=Math.min(i*20,160)+'ms';b.append(span,arrow);b.onclick=()=>ask(q);list.append(b);});}
$('form').onsubmit=e=>{e.preventDefault();ask(question.value);};
$('reset').onclick=()=>{reset();question.focus({preventScroll:true});};
$('scroll-bottom').onclick=()=>messages.scrollTo({top:messages.scrollHeight,behavior:'smooth'});
question.addEventListener('input',updateControls);$('faq-search').addEventListener('input',renderSuggestions);
$('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-group]');if(!b)return;group=b.dataset.group;document.querySelectorAll('#filters button').forEach(x=>{const selected=x===b;x.classList.toggle('active',selected);x.setAttribute('aria-pressed',String(selected));});renderSuggestions();});
questions=OrbitFAQ.questions;
ready=true;
setConnection(localMode?'Local mode':'Available','online');
reset();renderSuggestions();updateControls();
if(!localMode)fetch('/api/faqs',{signal:AbortSignal.timeout(3500)}).then(r=>{if(!r.ok)throw Error('Server unavailable');return r.json();}).then(data=>{if(Array.isArray(data)){questions=data;renderSuggestions();}}).catch(()=>{localMode=true;setConnection('Local mode','online');});

/* Use the actual photographic scene as a continuously moving, pointer-responsive background. */
(() => {
  const scene = document.querySelector('.cinematic'), toggle = scene?.querySelector('.motion-toggle');
  if (!scene || !toggle) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const reset = () => { scene.style.setProperty('--scene-x','0px'); scene.style.setProperty('--scene-y','0px'); };
  scene.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || reduce.matches || scene.classList.contains('motion-paused')) return;
    const r=scene.getBoundingClientRect();
    scene.style.setProperty('--scene-x',((e.clientX-r.left)/r.width-.5)*28+'px');
    scene.style.setProperty('--scene-y',((e.clientY-r.top)/r.height-.5)*20+'px');
  }, {passive:true});
  scene.addEventListener('pointerleave',reset,{passive:true});
  toggle.addEventListener('click',()=>{
    const paused=scene.classList.toggle('motion-paused');
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.setAttribute('aria-label',paused?'Resume background animation':'Pause background animation');
    toggle.innerHTML=paused?'<span aria-hidden="true">▶</span> Resume motion':'<span aria-hidden="true">Ⅱ</span> Pause motion';
    reset();
  });
})();
