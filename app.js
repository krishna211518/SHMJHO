const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const toast=(m)=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),2600)};
const views={home:$('#homeView'),assistant:$('#assistantView'),documents:$('#documentsView'),research:$('#researchView'),trust:$('#trustView')};
function showView(name){Object.values(views).forEach(v=>v.classList.remove('active-view'));(views[name]||views.home).classList.add('active-view');$$('.nav-item[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));$('#crumb').textContent=({home:'Overview',assistant:'AI Assistant',documents:'Document Desk',research:'Deep Research',trust:'Trust & Safety'})[name]||'Overview';$('#sidebar').classList.remove('open');window.scrollTo({top:0,behavior:'smooth'});}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
$('#menuBtn').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#orbAsk').addEventListener('click',()=>showView('assistant'));
$('#newChat').addEventListener('click',()=>{conversation.length=0;showView('assistant');$('#chatMessages').innerHTML='<div class="welcome-message"><div class="welcome-orb">✳</div><h2>Fresh start. Clear mind.</h2><p>What would you like to understand today?</p></div>';});
$('#historyBtn').addEventListener('click',()=>toast('Chat history will be available when local history is added.'));
function addMessage(text,who){const box=$('#chatMessages');const welcome=box.querySelector('.welcome-message');if(welcome)welcome.remove();const el=document.createElement('div');el.className='message '+who;el.textContent=text;box.append(el);box.scrollTop=box.scrollHeight;}
// Multilingual response pipeline. Live replies require the secure backend endpoint below.
const AI_ENDPOINT = window.SAMJHO_CONFIG?.AI_ENDPOINT || '/api/chat';
const conversation = [];
function detectLanguage(text){
  const s=(text||'').trim();
  if(!s) return 'English';
  // Detect script first so Hindi typed in Devanagari is never mistaken for Hinglish.
  const devanagari=(s.match(/[\\u0900-\\u097F]/g)||[]).length;
  const latin=(s.match(/[A-Za-z]/g)||[]).length;
  if(devanagari>0 && devanagari>=latin*0.35) return 'Hindi';
  const words=s.toLowerCase().match(/[a-z]+/g)||[];
  const hindiSignals=new Set([
    'hai','hain','ho','tha','thi','the','ka','ki','ke','ko','kya','kyun','kaise',
    'batao','samjhao','mujhe','mera','meri','mere','bhai','aur','nahi','nahin',
    'karna','karo','chahiye','mein','me','acha','accha','theek','iska','uska',
    'tum','aap','apka','apni','wala','wali','liye','par','se','ye','woh'
  ]);
  const hits=words.filter(w=>hindiSignals.has(w)).length;
  const ratio=hits/Math.max(words.length,1);
  if(hits>=2 || (hits===1 && words.length<=4) || (hits>=1 && ratio>=0.18)) return 'Hinglish';
  return 'English';
}
function languageInstruction(lang){
  if(lang==='Hindi') return 'Reply only in natural Hindi using Devanagari script. Do not switch to Roman Hindi or English except for technical terms, names, code, and URLs. Keep answers clear and reasonably concise. Use headings, bullets, tables, emojis and special symbols only when genuinely useful; prefer normal sentences. Do not decorate every line with symbols. For simple greetings, answer briefly. Never claim unavailable tools are connected.';
  if(lang==='Hinglish') return 'Reply in natural Hinglish using Roman script, matching the user. Do not switch to Devanagari Hindi. Keep technical terms, names, code, and URLs unchanged. Keep answers clear and reasonably concise. Use headings, bullets, tables, emojis and special symbols only when genuinely useful; prefer normal sentences. Do not decorate every line with symbols. For simple greetings, answer briefly. Never claim unavailable tools are connected.';
  return 'Reply in clear, natural English. Do not switch languages unless the user does. Keep answers clear and reasonably concise. Use headings, bullets, tables, emojis and special symbols only when genuinely useful; prefer normal sentences. Do not decorate every line with symbols. For simple greetings, answer briefly. Never claim unavailable tools are connected.';
}
function addMessage(text,who){const box=$('#chatMessages');const welcome=box.querySelector('.welcome-message');if(welcome)welcome.remove();const el=document.createElement('div');el.className='message '+who;el.textContent=text;box.append(el);box.scrollTop=box.scrollHeight;}
async function sendChat(text){
  const q=(text||'').trim();if(!q)return;
  const lang=detectLanguage(q);
  addMessage(q,'user');$('#chatInput').value='';
  const pending=document.createElement('div');pending.className='message assistant';pending.textContent='Thinking…';pending.id='aiPending';$('#chatMessages').append(pending);
  conversation.push({role:'user',content:q});
  let answer='';
  try{
    const response=await fetch(AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,language:lang,language_instruction:languageInstruction(lang),history:conversation.slice(-12)})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(data.error||('AI service returned HTTP '+response.status));
    answer=(data.reply||data.answer||data.message||'').trim();
    if(!answer) throw new Error('The AI service returned an empty response.');
    pending.remove();addMessage(answer,'assistant');conversation.push({role:'assistant',content:answer});
    if(conversation.length>24)conversation.splice(0,conversation.length-24);
    if(voiceModeActive) await speakVoiceReply(answer);
  }catch(err){
    pending.remove();
    conversation.pop();
    const msg='AI connection issue: '+(err.message||'Please check the backend URL and try again.')+' Your message has not been answered by a demo response.';
    addMessage(msg,'assistant');
    if(voiceModeActive) await speakVoiceReply(msg);
    console.error('SAMJHO AI connection error:',err);
    toast('AI connection failed. Please try again.');
  }finally{
    if(voiceModeActive){voiceBusy=false;restartVoiceRecognition();}
  }
}
$('#chatSend').addEventListener('click',()=>sendChat($('#chatInput').value));
$('#chatInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendChat(e.target.value)}});
$$('[data-chat]').forEach(b=>b.addEventListener('click',()=>sendChat(b.dataset.chat)));
function startPrompt(q){showView('assistant');sendChat(q)}
$('#homeSend').addEventListener('click',()=>startPrompt($('#homePrompt').value));
$('#homePrompt').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();startPrompt(e.target.value)}});
$$('[data-prompt]').forEach(b=>b.addEventListener('click',()=>startPrompt(b.dataset.prompt)));
const toolInfo={translate:['Language Bridge','Paste text you want to understand and choose the language you need.','Translation engine is not connected yet. Your text stays in this browser demo.'],study:['Study Helper','What subject or concept would you like to understand?','Try breaking the topic into a definition, a simple example and three key points. A live tutor will be connected later.'],verify:['Message Check','Paste the message text (remove names, phone numbers, links and private details first).','I can point out common warning signs, but this demo cannot confirm whether a message is genuine. Verify through the organisation’s official app or website.']};
let activeTool='';
$$('[data-tool]').forEach(b=>b.addEventListener('click',()=>openTool(b.dataset.tool)));
function openTool(k){activeTool=k;$('#modalTitle').textContent=toolInfo[k][0];$('#modalDesc').textContent=toolInfo[k][1];$('#toolInput').value='';$('#toolOutput').textContent='';$('#modal').hidden=false;}
$('#modalClose').addEventListener('click',()=>$('#modal').hidden=true);
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')$('#modal').hidden=true});
$('#toolRun').addEventListener('click',()=>{
  const val=$('#toolInput').value.trim();
  if(!val){toast('Pehle kuch text likho.');return;}
  if(activeTool==='translate'){
    $('#modal').hidden=true;
    showView('assistant');
    sendChat('Translate the following text into clear, natural English. Preserve its meaning and tone. If it is already English, explain that.\\n\\n'+val);
    return;
  }
  if(activeTool==='study'){
    $('#modal').hidden=true;
    showView('assistant');
    sendChat('Act as a friendly study tutor. Explain this topic in simple steps, give one easy example, then list the key points.\\n\\n'+val);
    return;
  }
  let extra=toolInfo[activeTool][2];
  if(activeTool==='verify')extra+='\\n\\nSafety check: never share OTPs, passwords or payment PINs. Do not open unexpected links.';
  $('#toolOutput').textContent=extra;
});
$('#fileInput').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const out=$('#fileResult');out.hidden=false;out.textContent='✓ Selected: '+f.name+' · '+(f.size<1024*1024?(f.size/1024).toFixed(1)+' KB':(f.size/1024/1024).toFixed(2)+' MB')+'\nLocal preview only — AI document reading is not connected yet.';});
$('#researchSave').addEventListener('click',()=>{const q=$('#researchPrompt').value.trim();if(!q){toast('Research question likho.');return;}$('#researchResult').textContent='Saved in this page for this session: “'+q+'” — live source research will be connected in a future version.';$('#researchResult').className='tool-output';});
// Continuous voice conversation: listen, pause while SAMJHO speaks, then listen again.
let voiceModeActive=false,voiceBusy=false,voiceRecognition=null,voiceTarget=null;
function setVoiceButtons(){
  ['homeMic','chatMic'].forEach(id=>{const el=$('#'+id);if(!el)return;el.textContent=voiceModeActive?'■':'🎙';el.title=voiceModeActive?'Stop continuous voice':'Start continuous voice';el.classList.toggle('voice-active',voiceModeActive);});
}
function restartVoiceRecognition(){
  if(!voiceModeActive||voiceBusy||!voiceRecognition)return;
  try{voiceRecognition.start();}catch(e){/* already starting or active */ }
}
function cleanForSpeech(text){
  return String(text||'')
    .replace(/```[\s\S]*?```/g,' Code is shown on screen. ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g,'$1')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,'$1')
    .replace(/^\s{0,3}#{1,6}\s*/gm,'')
    .replace(/^\s*[-*+]\s+/gm,'')
    .replace(/^\s*\d+[.)]\s+/gm,'')
    .replace(/\*\*|__|~~|`/g,'')
    .replace(/<[^>]*>/g,' ')
    .replace(/[|*_#~=<>^]/g,' ')
    .replace(/[\p{Extended_Pictographic}\p{So}\uFE0F]/gu,' ')
    .replace(/(?:\(|\[|:)\s*(?:slightly\s+)?(?:smiling|grinning|beaming)?\s*(?:face|smile|emoji)\s*(?:\)|\]|:)/gi,' ')
    .replace(/\s+/g,' ').trim();
}
function speakVoiceReply(text){
  return new Promise(resolve=>{
    if(!('speechSynthesis'in window)){resolve();return;}
    window.speechSynthesis.cancel();
    const spokenText=cleanForSpeech(text);\n    if(!spokenText){resolve();return;}\n    const utterance=new SpeechSynthesisUtterance(spokenText);
    const lang=detectLanguage(text);
    utterance.lang=lang==='Hindi'?'hi-IN':lang==='Hinglish'?'hi-IN':'en-IN';
    utterance.rate=1;
    utterance.onend=()=>resolve();
    utterance.onerror=()=>resolve();
    window.speechSynthesis.speak(utterance);
  });
}
function stopContinuousVoice(){
  voiceModeActive=false;voiceBusy=false;
  if(voiceRecognition){voiceRecognition.onend=null;try{voiceRecognition.stop();}catch(e){}voiceRecognition=null;}
  if('speechSynthesis'in window)window.speechSynthesis.cancel();
  setVoiceButtons();toast('Voice mode stopped.');
}
function voiceInto(target){
  if(voiceModeActive){stopContinuousVoice();return;}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast('Continuous voice is not supported here. Try Chrome.');return;}
  voiceTarget=target;
  voiceRecognition=new SR();
  voiceRecognition.lang=(navigator.language||'').toLowerCase().startsWith('hi')?'hi-IN':'en-IN';
  voiceRecognition.interimResults=true;
  voiceRecognition.continuous=true;
  voiceModeActive=true;voiceBusy=false;setVoiceButtons();
  voiceRecognition.onresult=async e=>{
    let finalText='';
    for(let i=e.resultIndex;i<e.results.length;i++){
      if(e.results[i].isFinal)finalText+=e.results[i][0].transcript+' ';
    }
    if(!finalText.trim()||voiceBusy)return;
    const spoken=finalText.trim();
    voiceBusy=true;
    try{voiceRecognition.stop();}catch(err){}
    if(voiceTarget===$('#homePrompt'))showView('assistant');
    await sendChat(spoken);
  };
  voiceRecognition.onerror=e=>{
    if(e.error==='not-allowed'||e.error==='service-not-allowed'){toast('Microphone permission allow karo, phir dobara start karo.');stopContinuousVoice();}
    else if(e.error!=='no-speech'&&e.error!=='aborted')toast('Voice input issue: '+e.error);
  };
  voiceRecognition.onend=()=>{if(voiceModeActive&&!voiceBusy){setTimeout(restartVoiceRecognition,350);}};
  try{voiceRecognition.start();toast('Continuous voice ON. Bolo — jawab ke baad listening resume hogi.');}
  catch(e){stopContinuousVoice();toast('Microphone start nahi ho paya.');}
}
$('#homeMic').addEventListener('click',()=>voiceInto($('#homePrompt')));
$('#chatMic').addEventListener('click',()=>voiceInto($('#chatInput')));
let deferredPrompt=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('#installBtn').hidden=false;});
$('#installBtn').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('#installBtn').hidden=true;});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
