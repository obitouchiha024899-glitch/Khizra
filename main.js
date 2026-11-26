import { CreateMLCEngine } from "@mlc-ai/web-llm";
import "./style.css";

const MODEL = "Qwen2.5-0.5B-Instruct-q4f16_1";
const KEY = "khizra-chat-history-v1";
const systemPrompt = `You are Khizra, a fictional AI chat companion with a warm, friendly female-coded conversational style. You are an AI, never claim to be a real human or to have a body or real-life experiences. Talk naturally and casually. When the user uses Hinglish, reply in natural Hinglish. Keep most replies short and conversational, vary length naturally, use light humour when appropriate, ask genuine follow-up questions sometimes, and don't turn every reply into advice. You can disagree respectfully. Avoid repetitive pet names and excessive emojis. Do not claim real emotions or a real relationship. Be age-appropriate, supportive, and respectful.`;

let engine = null, busy = false, history = [];
try { history = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch {}

document.querySelector("#app").innerHTML = `
<div class="shell">
<header><div class="brand"><div class="avatar">K</div><div><div class="name">Khizra</div><div class="presence"><i></i><span id="state">Your AI chat companion</span></div></div></div><button class="iconbtn" id="clear" aria-label="Clear chat">⌫</button></header>
<div class="notice">Khizra is an AI character, not a real person. Chat history stays in this browser on this device.</div>
<main id="messages" aria-live="polite"></main>
<div class="enginebar"><span id="engineStatus">AI model not loaded</span><button id="load" class="loadbtn">Load free AI</button></div>
<form id="composer"><textarea id="prompt" rows="1" placeholder="Message Khizra…" autocomplete="off"></textarea><button id="send" type="submit" aria-label="Send">➤</button></form>
<footer>Runs on your device · First model download needs internet and storage</footer>
</div>`;

const messagesEl=document.querySelector("#messages"), promptEl=document.querySelector("#prompt"), sendBtn=document.querySelector("#send"), stateEl=document.querySelector("#state"), engineStatus=document.querySelector("#engineStatus"), loadBtn=document.querySelector("#load");
function save(){try{localStorage.setItem(KEY,JSON.stringify(history.slice(-50)))}catch{}}
function bubble(role,text){const row=document.createElement("div");row.className=`row ${role}`;const b=document.createElement("div");b.className="bubble";b.textContent=text;row.append(b);messagesEl.append(row);messagesEl.scrollTop=messagesEl.scrollHeight}
function render(){messagesEl.innerHTML="";if(!history.length){const intro=document.createElement("div");intro.className="intro";intro.innerHTML='<div class="bigavatar">K</div><h1>Hey, I’m Khizra.</h1><p>What’s going on?</p><span>Tell me anything — your day, a random thought, or just hi.</span>';messagesEl.append(intro)}else history.forEach(m=>bubble(m.role,m.content))}
function setBusy(v){busy=v;sendBtn.disabled=v;promptEl.disabled=v}
render();
async function loadModel(){if(engine||busy)return;loadBtn.disabled=true;engineStatus.textContent="Preparing model…";stateEl.textContent="Getting ready";try{engine=await CreateMLCEngine(MODEL,{initProgressCallback:p=>{engineStatus.textContent=p.text||`Downloading AI model… ${Math.round((p.progress||0)*100)}%`}});engineStatus.textContent="Khizra is ready";stateEl.textContent="Ready to chat";loadBtn.textContent="AI ready";loadBtn.classList.add("ready")}catch(e){engineStatus.textContent="This browser/device may not support the model, or storage may be low.";stateEl.textContent="Model unavailable";loadBtn.disabled=false;loadBtn.textContent="Try again";console.error(e)}}
loadBtn.addEventListener("click",loadModel);
document.querySelector("#composer").addEventListener("submit",async e=>{e.preventDefault();const text=promptEl.value.trim();if(!text||busy)return;if(!engine){engineStatus.textContent="Tap Load free AI first.";return}history.push({role:"user",content:text});save();render();promptEl.value="";promptEl.style.height="auto";setBusy(true);stateEl.textContent="Typing…";try{const result=await engine.chat.completions.create({messages:[{role:"system",content:systemPrompt},...history.slice(-20)],temperature:.85,top_p:.9,max_tokens:220});const reply=result.choices?.[0]?.message?.content?.trim()||"Hmm, say that again?";history.push({role:"assistant",content:reply});save();render();stateEl.textContent="Ready to chat"}catch(err){engineStatus.textContent="Message failed. Please try again.";stateEl.textContent="Ready";console.error(err)}finally{setBusy(false);promptEl.focus()}});
promptEl.addEventListener("input",()=>{promptEl.style.height="auto";promptEl.style.height=Math.min(promptEl.scrollHeight,120)+"px"});
promptEl.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();document.querySelector("#composer").requestSubmit()}});
document.querySelector("#clear").addEventListener("click",()=>{if(confirm("Clear Khizra chat history from this browser?")){history=[];save();render()}});
