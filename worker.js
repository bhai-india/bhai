const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#6A0D1B">
<title>bhai — Your AI. Your World. One Place.</title>
<style>
:root{--wine:#6A0D1B;--orange:#FF7A00;--gold:#F9C74F;--ivory:#FFF9F2;--ink:#251c1c;--muted:#756b6b}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font-family:Inter,system-ui,Arial,sans-serif}
main{max-width:850px;min-height:100vh;margin:auto;padding:22px 18px;display:flex;flex-direction:column}
header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eadfd8;padding:4px 0 16px}
.brand{font-size:27px;font-weight:850;letter-spacing:-1.5px;color:var(--wine)}.brand b{color:var(--orange)}
.tag{font-size:12px;color:var(--muted)}
.hero{text-align:center;padding:52px 0 25px}.eyebrow{font-size:10px;font-weight:800;letter-spacing:2px;color:var(--orange)}
h1{font-size:clamp(34px,7vw,54px);line-height:1.08;letter-spacing:-2px;margin:14px 0}h1 span{color:var(--wine)}
.hero p,.empty p{color:var(--muted);font-size:14px;line-height:1.6}
.panel{flex:1;display:flex;flex-direction:column;width:100%;max-width:760px;margin:0 auto}
.empty{background:white;border:1px solid #eee2dc;border-radius:22px;padding:30px 20px;text-align:center;box-shadow:0 12px 40px #4b17100a}
.spark{font-size:28px;color:var(--orange)}h2{font-size:21px;margin:10px 0 4px}
.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:20px}
.chips button{background:#fffaf6;border:1px solid #eadfd8;border-radius:12px;padding:10px 12px;color:#493b3b;font-size:12px}
.thread{display:flex;flex-direction:column;gap:14px;padding:10px 2px 20px}
.msg{max-width:92%;padding:15px 17px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;font-size:14px}
.user{align-self:flex-end;background:#f1e3df}.assistant{align-self:flex-start;background:white;border:1px solid #eee2dc}
.who{font-size:10px;font-weight:800;letter-spacing:1px;color:var(--wine);margin-bottom:7px}
.composer{position:relative;margin-top:18px;background:white;border:1px solid #e9dcd5;border-radius:17px;padding:12px 58px 30px 15px;box-shadow:0 10px 35px #4b17100a}
textarea{width:100%;min-height:54px;max-height:180px;resize:vertical;border:0;outline:0;font:14px inherit;color:var(--ink)}
.send{position:absolute;right:12px;top:12px;width:40px;height:40px;border:0;border-radius:12px;background:var(--wine);color:white;font-size:23px}
.send:disabled{opacity:.4}.note{position:absolute;bottom:9px;left:16px;color:#9a8e8a;font-size:10px}
.status{padding:11px 13px;border-radius:10px;background:#fff0ed;color:#8a1b22;font-size:13px;margin-top:10px}
.typing{font-size:12px;color:var(--muted);padding:6px}
footer{text-align:center;color:#9a8e8a;font-size:11px;padding:22px 0 6px}
@media(max-width:560px){.tag{display:none}.hero{padding:40px 0 22px}.empty{padding:25px 13px}.chips{flex-direction:column}.chips button{text-align:left}.msg{max-width:97%}}
</style>
</head>
<body><main>
<header><div class="brand">bhai<b>.</b></div><div class="tag">Your AI. Your World. One Place.</div></header>
<section class="hero"><div class="eyebrow">ONE PLACE. MANY POSSIBILITIES.</div><h1>Ask anything.<br><span>Start with bhai.</span></h1><p>A simple first step toward a universal AI workspace.</p></section>
<section class="panel">
<div id="empty" class="empty"><div class="spark">✦</div><h2>What can I help you with?</h2><p>Ask a question, explore an idea, or get help planning your next step.</p>
<div class="chips"><button>Explain a complex topic simply</button><button>Help me plan a project</button><button>Improve an idea I have</button></div></div>
<div id="thread" class="thread" hidden></div><div id="status" hidden></div>
<form id="form" class="composer"><textarea id="prompt" maxlength="6000" rows="2" placeholder="Message bhai…"></textarea><button id="send" class="send" type="submit" aria-label="Send">↑</button><div class="note">Gemini free-tier availability and limits apply. No paid fallback.</div></form>
</section><footer>bhai · Built for everyone</footer>
</main>
<script>
const form=document.getElementById('form'),promptBox=document.getElementById('prompt'),thread=document.getElementById('thread'),empty=document.getElementById('empty'),statusBox=document.getElementById('status'),send=document.getElementById('send');
let history=[];
function add(role,text){const el=document.createElement('div');el.className='msg '+role;const who=document.createElement('div');who.className='who';who.textContent=role==='user'?'YOU':'BHAI';const body=document.createElement('div');body.textContent=text;el.append(who,body);thread.append(el);thread.hidden=false;empty.hidden=true;el.scrollIntoView({behavior:'smooth',block:'end'});}
document.querySelectorAll('.chips button').forEach(b=>b.addEventListener('click',()=>{promptBox.value=b.textContent;promptBox.focus()}));
form.addEventListener('submit',async e=>{e.preventDefault();const text=promptBox.value.trim();if(!text||send.disabled)return;statusBox.hidden=true;history.push({role:'user',content:text});add('user',text);promptBox.value='';send.disabled=true;const wait=document.createElement('div');wait.className='typing';wait.textContent='bhai is thinking…';thread.append(wait);
try{const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history})});const data=await res.json();wait.remove();if(!res.ok)throw new Error(data.error||'The AI service is temporarily unavailable.');history.push({role:'assistant',content:data.answer});add('assistant',data.answer);}
catch(err){wait.remove();history.pop();statusBox.textContent=err.message;statusBox.className='status';statusBox.hidden=false;}
finally{send.disabled=false;promptBox.focus();}
});
</script></body></html>`;

const buckets = new Map();
function limited(ip) {
  const now = Date.now();
  const current = buckets.get(ip);
  if (!current || now - current.start > 60_000) {
    buckets.set(ip, { start: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > 8;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/") {
      return new Response(HTML, {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }
      });
    }
    if (url.pathname !== "/api/chat") return new Response("Not found", { status: 404 });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
    if (!env.GEMINI_API_KEY) return json({ error: "bhai is not configured yet. The administrator must add the Gemini API secret in Cloudflare." }, 503);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (limited(ip)) return json({ error: "Too many requests from this connection. Please wait a minute and try again." }, 429);

    let raw;
    try { raw = await request.text(); } catch { return json({ error: "Invalid request." }, 400); }
    if (raw.length > 24_000) return json({ error: "This message history is too large. Start a new chat." }, 413);

    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON." }, 400); }
    const messages = body?.messages;
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12 ||
        messages.some(m => !["user", "assistant"].includes(m?.role) ||
          typeof m?.content !== "string" || !m.content.trim() || m.content.length > 6000)) {
      return json({ error: "Please send a valid conversation with no more than 12 messages." }, 400);
    }

    const contents = messages.map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));
    const model = env.GEMINI_MODEL || "gemini-4-hydrogen";
    let upstream;
    try {
      upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 1200 }
        })
      });
    } catch {
      return json({ error: "Could not reach the AI provider. Please try again later." }, 502);
    }

    let result;
    try { result = await upstream.json(); } catch { return json({ error: "The AI provider returned an unreadable response." }, 502); }
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : 502;
      const message = upstream.status === 429
        ? "Gemini's current quota or rate limit has been reached. bhai will not switch to a paid service. Please try later."
        : upstream.status === 403
        ? "Gemini denied this API request. Check the API key, project eligibility and model access in Google AI Studio."
        : upstream.status === 404
        ? "The configured Gemini model is not available to this project. Check the model ID and current model access."
        : "Gemini is temporarily unavailable. Please try again later.";
      return json({ error: message }, status);
    }
    const answer = result?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!answer) return json({ error: "Gemini returned no text for this request." }, 502);
    return json({ answer, provider: "Gemini" });
  }
};
