const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const toast=(m)=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),2600)};
const views={home:$('#homeView'),assistant:$('#assistantView'),documents:$('#documentsView'),research:$('#researchView'),audit:$('#auditView'),trust:$('#trustView')};
function showView(name){Object.values(views).forEach(v=>v.classList.remove('active-view'));(views[name]||views.home).classList.add('active-view');$$('.nav-item[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));$('#crumb').textContent=({home:'Overview',assistant:'AI Assistant',documents:'Document Desk',research:'Deep Research',audit:'Claim Audit',trust:'Trust & Safety'})[name]||'Overview';$('#sidebar').classList.remove('open');window.scrollTo({top:0,behavior:'smooth'});}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
$('#menuBtn').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#orbAsk').addEventListener('click',()=>showView('assistant'));
$('#newChat').addEventListener('click',()=>{conversation.length=0;showView('assistant');$('#chatMessages').innerHTML='<div class="welcome-message"><div class="welcome-orb">✳</div><h2>Fresh start. Clear mind.</h2><p>What would you like to understand today?</p></div>';});
$('#historyBtn').addEventListener('click',()=>toast('Chat history will be available when local history is added.'));
function addMessage(text,who){const box=$('#chatMessages');const welcome=box.querySelector('.welcome-message');if(welcome)welcome.remove();const el=document.createElement('div');el.className='message '+who;el.textContent=text;box.append(el);box.scrollTop=box.scrollHeight;}
function demoReply(q){const s=q.toLowerCase();if(/scam|suspicious|trust|message|otp|link|fraud/.test(s))return 'Let’s check it carefully.\n\n• Be cautious of urgent threats or prizes that demand quick action.\n• Never share an OTP, password or banking PIN.\n• Check the sender using an official website or app — not the link in the message.\n• Unexpected links and requests for payment are warning signs.\n\nI can help assess the wording, but this demo cannot verify a sender or link in real time. Don’t paste private details.';if(/study|homework|school|topic|explain|concept|interest|science|math/.test(s))return 'Let’s break it into smaller parts.\n\n1. Start with the main idea — what is it about?\n2. Connect it to a simple everyday example.\n3. Learn the important terms one by one.\n4. Try explaining it in your own words.\n\nThis is a demo response. Once the secure AI service is connected, I’ll be able to explain your exact topic and adapt the detail to your level.';if(/bill|notice|document|form|electricity/.test(s))return 'I can help you understand it in plain language.\n\nFor now, this version does not read document contents with AI. You can open Document Desk to select a file locally. Avoid sharing account numbers, addresses, or other sensitive details.\n\nA future secure document reader will summarise key points, dates, amounts and next steps.';if(/translate|meaning|hindi|english/.test(s))return 'I can help prepare a translation. Please include the text and tell me the target language. This demo does not yet use a live translation engine, so verify important legal or official translations.';return 'Thanks for asking. I’m currently running in demo mode, so I can show the workflow but can’t generate a live AI answer yet.\n\nThe secure AI connection is a next step. For now, try the Study Helper, Document Desk or Message Check to explore the interface.';}
const conversation=[];
async function requestAssistantReply(query){
  conversation.push({role:'user',content:query});
  const context=conversation.slice(-12);
  try{
    const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:context})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||'AI service is not available right now.');
    if(typeof data.reply!=='string'||!data.reply.trim())throw new Error('AI returned an empty response.');
    conversation.push({role:'assistant',content:data.reply});
    return data.reply.trim();
  }catch(error){
    conversation.pop();
    return 'AI connection issue: '+(error.message||'Please try again later.')+'\\n\\nYour message was not saved to a SAMJHO account.';
  }
}
async function sendChat(text){
  const q=(text||'').trim();if(!q)return;
  addMessage(q,'user');$('#chatInput').value='';
  const pending=document.createElement('div');pending.className='message assistant';pending.textContent='SAMJHO is thinking…';pending.setAttribute('aria-live','polite');$('#chatMessages').append(pending);
  const answer=await requestAssistantReply(q);
  pending.textContent=answer;
  $('#chatMessages').scrollTop=$('#chatMessages').scrollHeight;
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
$('#toolRun').addEventListener('click',()=>{const val=$('#toolInput').value.trim();if(!val){toast('Pehle kuch text likho.');return;}let extra=toolInfo[activeTool][2];if(activeTool==='verify')extra+='\n\nSafety check: never share OTPs, passwords or payment PINs. Do not open unexpected links.';$('#toolOutput').textContent=extra;});
$('#fileInput').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const out=$('#fileResult');out.hidden=false;out.textContent='✓ Selected: '+f.name+' · '+(f.size<1024*1024?(f.size/1024).toFixed(1)+' KB':(f.size/1024/1024).toFixed(2)+' MB')+'\nLocal preview only — AI document reading is not connected yet.';});
$('#researchSave').addEventListener('click',()=>{const q=$('#researchPrompt').value.trim();if(!q){toast('Research question likho.');return;}$('#researchResult').textContent='Saved in this page for this session: “'+q+'” — live source research will be connected in a future version.';$('#researchResult').className='tool-output';});
function voiceInto(target){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('Voice input is not supported in this browser. Try Chrome.');return;}const r=new SR();r.lang='en-IN';r.interimResults=false;r.onresult=e=>{target.value+=(target.value?' ':'')+e.results[0][0].transcript;target.focus()};r.onerror=()=>toast('Voice input could not start. Check microphone permission.');r.start();toast('Listening… speak now.');}
$('#homeMic').addEventListener('click',()=>voiceInto($('#homePrompt')));
$('#chatMic').addEventListener('click',()=>voiceInto($('#chatInput')));

const voiceState={active:false,recognition:null,speaking:false,restartTimer:null};
function setVoiceStatus(message){const el=$('#voiceStatus');if(el)el.textContent=message;}
function stopVoiceChat(){
  voiceState.active=false;
  if(voiceState.restartTimer)clearTimeout(voiceState.restartTimer);
  if(voiceState.recognition){voiceState.recognition.onend=null;try{voiceState.recognition.stop()}catch(_){}voiceState.recognition=null;}
  if('speechSynthesis'in window)window.speechSynthesis.cancel();
  voiceState.speaking=false;
  const btn=$('#voiceToggle');btn.textContent='🎙 Start voice chat';btn.setAttribute('aria-pressed','false');
  setVoiceStatus('Voice mode off');
}
function speakVoiceReply(message){
  if(!voiceState.active||!('speechSynthesis'in window)){if(voiceState.active)startVoiceListening();return;}
  const utterance=new SpeechSynthesisUtterance(message);
  utterance.lang='hi-IN';utterance.rate=1;utterance.pitch=1;
  voiceState.speaking=true;setVoiceStatus('SAMJHO is speaking…');
  utterance.onend=()=>{voiceState.speaking=false;if(voiceState.active)startVoiceListening();};
  utterance.onerror=()=>{voiceState.speaking=false;if(voiceState.active)startVoiceListening();};
  window.speechSynthesis.speak(utterance);
}
function startVoiceListening(){
  if(!voiceState.active||voiceState.speaking)return;
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){setVoiceStatus('Speech recognition unavailable in this browser.');stopVoiceChat();return;}
  const recognition=new SR();voiceState.recognition=recognition;
  recognition.lang='hi-IN';recognition.continuous=false;recognition.interimResults=true;
  let finalText='';
  recognition.onstart=()=>setVoiceStatus('Listening… ab bolo');
  recognition.onresult=e=>{
    let interim='';
    for(let i=e.resultIndex;i<e.results.length;i++){
      const part=e.results[i][0].transcript;
      if(e.results[i].isFinal)finalText+=part+' ';else interim+=part;
    }
    if(interim)setVoiceStatus('Sun raha hoon: '+interim);
  };
  recognition.onerror=e=>{
    if(e.error==='not-allowed'||e.error==='service-not-allowed'){setVoiceStatus('Microphone permission allow karo.');stopVoiceChat();}
    else if(e.error!=='no-speech'&&voiceState.active)setVoiceStatus('Voice input issue: '+e.error);
  };
  recognition.onend=()=>{
    if(voiceState.recognition===recognition)voiceState.recognition=null;
    const query=finalText.trim();
    if(!voiceState.active)return;
    if(query){
      addMessage(query,'user');
      setVoiceStatus('SAMJHO is thinking…');
      requestAssistantReply(query).then(answer=>{
        if(!voiceState.active)return;
        addMessage(answer,'assistant');
        speakVoiceReply(answer);
      });
    }else if(voiceState.active){
      voiceState.restartTimer=setTimeout(startVoiceListening,350);
    }
  };
  try{recognition.start();}catch(_){if(voiceState.active)voiceState.restartTimer=setTimeout(startVoiceListening,700);}
}
$('#voiceToggle').addEventListener('click',()=>{
  if(voiceState.active){stopVoiceChat();return;}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR||!('speechSynthesis'in window)){toast('Is browser mein complete voice chat support nahi hai. Chrome try karo.');return;}
  voiceState.active=true;
  const btn=$('#voiceToggle');btn.textContent='■ Stop voice chat';btn.setAttribute('aria-pressed','true');
  setVoiceStatus('Connecting microphone…');
  startVoiceListening();
});
window.addEventListener('pagehide',stopVoiceChat);

let deferredPrompt=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('#installBtn').hidden=false;});
$('#installBtn').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('#installBtn').hidden=true;});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
