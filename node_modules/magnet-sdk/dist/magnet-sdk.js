(()=>{var b={config:"/sdk/config",deals:"/sdk/deals"},M=[{key:"firstName",label:"What is your name?",type:"text",required:!0},{key:"email",label:"What is your email?",type:"email",required:!0},{key:"phone",label:"What is your phone number?",type:"tel",required:!1},{key:"requirement",label:"How can we help you?",type:"textarea",required:!1}];var z=(t={})=>{let e=t.primaryColor||"#2B60FF";if(document.getElementById("magnet-styles"))return;let a=document.createElement("style");a.id="magnet-styles",a.textContent=`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');

    /* \u2500\u2500 Variables \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

    :root {
      --magnet-primary:        ${e};
      --magnet-primary-hover:  color-mix(in srgb, ${e} 85%, #000);
      --magnet-primary-ring:   color-mix(in srgb, ${e} 20%, transparent);
      --magnet-header-bg:      ${e};
      --magnet-bg:             #FFFFFF;
      --magnet-bg-subtle:      #F8F9FB;
      --magnet-text:           #0D1117;
      --magnet-text-muted:     #6B7280;
      --magnet-agent-msg:      #F1F3F7;
      --magnet-user-msg:       ${e};
      --magnet-border:         #E5E8EF;
      --magnet-online:         #10B981;
      --magnet-shadow:         0 20px 48px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06);
      --magnet-ease-spring:    cubic-bezier(0.34, 1.56, 0.64, 1);
      --magnet-ease-smooth:    cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* \u2500\u2500 Launcher Button \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

    #magnet-widget-btn {
      position: fixed; bottom: 24px; right: 24px; z-index: 9999;
      background: var(--magnet-primary); color: #fff; border: none;
      border-radius: 50%; width: 56px; height: 56px; cursor: pointer;
      box-shadow: 0 4px 16px color-mix(in srgb, ${e} 40%, transparent);
      display: flex; align-items: center; justify-content: center;
      transition: transform 0.3s var(--magnet-ease-spring),
                  box-shadow 0.2s var(--magnet-ease-smooth);
      will-change: transform;
    }
    #magnet-widget-btn:hover {
      transform: scale(1.08);
      box-shadow: 0 6px 20px color-mix(in srgb, ${e} 50%, transparent);
    }
    #magnet-widget-btn:active { transform: scale(0.93); }
    #magnet-widget-btn.open { transform: rotate(360deg); }

    .magnet-btn-icon {
      position: absolute; width: 24px; height: 24px;
      display: flex; align-items: center; justify-content: center;
      transition: opacity 0.2s var(--magnet-ease-smooth),
                  transform 0.25s var(--magnet-ease-spring);
      will-change: transform, opacity;
    }
    .magnet-btn-icon svg { width: 100%; height: 100%; fill: white; }

    .magnet-btn-icon-launcher { opacity: 1; transform: scale(1); }
    .magnet-btn-icon-cancel   { opacity: 0; transform: scale(0.5) rotate(-45deg); }

    #magnet-widget-btn.open .magnet-btn-icon-launcher { opacity: 0; transform: scale(0.5) rotate(45deg); }
    #magnet-widget-btn.open .magnet-btn-icon-cancel   { opacity: 1; transform: scale(1) rotate(0deg); }

    /* \u2500\u2500 Widget Container \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

    #magnet-widget {
      position: fixed; bottom: 96px; right: 24px; z-index: 9999;
      width: 376px; height: 580px; max-height: calc(100vh - 116px);
      background: var(--magnet-bg); border-radius: 20px;
      border: 1px solid rgba(0,0,0,0.07);
      box-shadow: var(--magnet-shadow); overflow: hidden;
      display: none; flex-direction: column;
      font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      -webkit-font-smoothing: antialiased;
      transform: translateY(16px) scale(0.97); opacity: 0;
      transform-origin: bottom right;
      transition: transform 0.32s var(--magnet-ease-spring),
                  opacity  0.22s var(--magnet-ease-smooth);
      will-change: transform, opacity;
    }
    #magnet-widget.open {
      display: flex; transform: translateY(0) scale(1); opacity: 1;
    }

    /* \u2500\u2500 Header \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

    .magnet-header {
      background: var(--magnet-header-bg); color: #fff;
      padding: 14px 18px;
      display: flex; align-items: center; gap: 11px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      flex-shrink: 0;
    }
    .magnet-avatar-wrapper { position: relative; width: 38px; height: 38px; flex-shrink: 0; }
    .magnet-avatar {
      width: 100%; height: 100%; border-radius: 50%;
      background: rgba(255,255,255,0.08);
      border: 1.5px solid rgba(255,255,255,0.12);
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .magnet-avatar img { width: 100%; height: 100%; object-fit: cover; }

    .magnet-header-info { flex: 1; min-width: 0; }
    .magnet-header-name {
      font-weight: 600; font-size: 14px; color: #fff;
      letter-spacing: -0.01em;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .magnet-header-subtitle {
      font-size: 11px; color: rgba(255,255,255,0.7);
      margin-top: 1px; letter-spacing: 0.01em;
    }

    .magnet-header-close {
      width: 30px; height: 30px;
      border-radius: 7px; border: none; cursor: pointer;
      background: rgba(255,255,255,0.15);
      display: flex; align-items: center; justify-content: center;
      color: rgba(255,255,255,0.85);
      transition: background 0.15s var(--magnet-ease-smooth),
                  color     0.15s var(--magnet-ease-smooth);
    }
    .magnet-header-close:hover { background: rgba(255,255,255,0.25); color: #fff; }
    .magnet-header-close svg { width: 15px; height: 15px; fill: currentColor; }

    /* \u2500\u2500 Chat Body \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

    .magnet-body {
      flex: 1; overflow-y: auto; overflow-x: hidden;
      padding: 20px 18px 14px;
      display: flex; flex-direction: column; gap: 8px;
      background: #fff; scroll-behavior: smooth;
    }
    .magnet-body::-webkit-scrollbar { width: 4px; }
    .magnet-body::-webkit-scrollbar-track { background: transparent; }
    .magnet-body::-webkit-scrollbar-thumb { background: var(--magnet-border); border-radius: 99px; }
    .magnet-body { scrollbar-width: thin; scrollbar-color: var(--magnet-border) transparent; }

    /* \u2500\u2500 Messages \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

    .magnet-msg {
      max-width: 83%; line-height: 1.55; font-size: 13.5px;
      position: relative; display: flex;
      animation: magnet-msg-in 0.24s var(--magnet-ease-spring) both;
    }
    @keyframes magnet-msg-in {
      from { opacity: 0; transform: translateY(8px) scale(0.96); }
      to   { opacity: 1; transform: translateY(0)   scale(1); }
    }

    .magnet-msg-agent { align-self: flex-start; }
    .magnet-msg-agent .magnet-bubble {
      background: var(--magnet-agent-msg); color: var(--magnet-text);
      padding: 10px 14px; border-radius: 4px 14px 14px 14px;
    }
    .magnet-msg-user { align-self: flex-end; }
    .magnet-msg-user .magnet-bubble {
      background: var(--magnet-user-msg); color: #fff;
      padding: 10px 14px; border-radius: 14px 4px 14px 14px;
    }

    /* Typing indicator */
    .magnet-typing-indicator {
      display: flex; align-items: center; gap: 4px;
      padding: 10px 14px;
      background: var(--magnet-agent-msg);
      border-radius: 4px 14px 14px 14px;
      align-self: flex-start;
    }
    .magnet-typing-dot {
      width: 6px; height: 6px;
      border-radius: 50%; background: var(--magnet-text-muted);
      animation: magnet-typing 1.2s ease-in-out infinite;
    }
    .magnet-typing-dot:nth-child(2) { animation-delay: 0.15s; }
    .magnet-typing-dot:nth-child(3) { animation-delay: 0.30s; }
    @keyframes magnet-typing {
      0%,80%,100% { transform: translateY(0);    opacity: 0.4; }
      40%          { transform: translateY(-5px); opacity: 1; }
    }

    /* \u2500\u2500 Footer / Input \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

    .magnet-footer {
      padding: 10px 14px 18px;
      background: #fff; border-top: 1px solid var(--magnet-border);
      flex-shrink: 0;
    }
    .magnet-input-wrapper {
      display: flex; align-items: center;
      background: var(--magnet-bg-subtle);
      border: 1.5px solid var(--magnet-border); border-radius: 14px;
      padding: 6px 6px 6px 14px;
      transition: border-color 0.15s var(--magnet-ease-smooth),
                  box-shadow   0.15s var(--magnet-ease-smooth),
                  background   0.15s var(--magnet-ease-smooth);
    }
    .magnet-input-wrapper:focus-within {
      border-color: var(--magnet-primary);
      background: #fff;
      box-shadow: 0 0 0 3px var(--magnet-primary-ring);
    }
    .magnet-input {
      flex: 1; border: none; outline: none; padding: 6px 0;
      font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 13.5px; background: transparent;
      min-height: 20px; max-height: 96px; resize: none;
      color: var(--magnet-text); line-height: 1.5;
    }
    .magnet-input::placeholder { color: #9CA3AF; }

    .magnet-actions { display: flex; align-items: center; gap: 6px; }
    .magnet-action-btn {
      background: none; border: none; cursor: pointer; padding: 0;
      width: 34px; height: 34px; border-radius: 9px;
      display: flex; align-items: center; justify-content: center;
      color: var(--magnet-text-muted);
      transition: background 0.15s var(--magnet-ease-smooth),
                  color     0.15s var(--magnet-ease-smooth),
                  transform 0.15s var(--magnet-ease-spring);
    }
    .magnet-action-btn:hover { background: #F3F4F6; color: var(--magnet-text); }
    .magnet-action-btn-send {
      background: var(--magnet-primary); color: #fff; border-radius: 9px;
    }
    .magnet-action-btn-send:hover { background: var(--magnet-primary-hover); color: #fff; }
    .magnet-action-btn-send:active { transform: scale(0.9); }
    .magnet-action-btn-send:focus-visible {
      outline: 2px solid var(--magnet-primary); outline-offset: 2px;
    }
    .magnet-action-btn svg { width: 18px; height: 18px; }

    /* \u2500\u2500 Success \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

    .magnet-success {
      display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 14px;
      text-align: center; padding: 32px 24px;
      animation: magnet-msg-in 0.36s var(--magnet-ease-spring) both;
    }
    .magnet-success-icon {
      width: 56px; height: 56px; border-radius: 50%;
      background: rgba(16,185,129,0.1);
      display: flex; align-items: center; justify-content: center; font-size: 26px;
    }
    .magnet-success-title {
      font-size: 16px; font-weight: 600;
      color: var(--magnet-text); letter-spacing: -0.02em;
    }
    .magnet-success-sub {
      font-size: 13px; color: var(--magnet-text-muted);
      line-height: 1.55; max-width: 220px;
    }

    /* \u2500\u2500 Responsive \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

    @media (max-width: 480px) {
      #magnet-widget {
        width: 100%; height: 100svh;
        bottom: 0; right: 0; border-radius: 0; border: none; max-height: none;
      }
      #magnet-widget-btn { bottom: 16px; right: 16px; }
    }

    /* \u2500\u2500 Reduced Motion \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
    @media (prefers-reduced-motion: reduce) {
      #magnet-widget, #magnet-widget-btn,
      .magnet-msg, .magnet-success,
      .magnet-typing-dot {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }
  `,document.head.appendChild(a)};var T=(t,e)=>`${t}${e}`,B=(t,e={})=>({"x-api-key":t,...e}),A=async t=>{if(t.ok)return t.json();let e={};try{e=await t.json()}catch{}throw new Error(e?.message||`Request failed: ${t.status}`)},$=async(t,e)=>{let a=await fetch(t,e);return A(a)},C=(t,e)=>$(T(e,b.config),{headers:B(t)}),D=(t,e,a)=>$(T(a,b.deals),{method:"POST",headers:B(e,{"Content-Type":"application/json"}),body:JSON.stringify(t)});var L=`<svg viewBox="0 0 24 24">
    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/>
    <path d="M7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z"/>
</svg>`;var u=`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
</svg>`,I=`<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
</svg>`;var N=(t,e,a,g={})=>{let d={},c=0,l=(n,i={},s="")=>{let x=document.createElement(n);return Object.assign(x,i),s&&(x.innerHTML=s),x},m=l("div",{id:"magnet-widget"}),q=g.logoUrl||"./assets/roxiler_logo.png",y=g.agentName||"Kenneth",v=l("div",{className:"magnet-header"},`
    <div class="magnet-avatar-wrapper">
      <div class="magnet-avatar">
        <img src="${q}" alt="${y} avatar" />
      </div>
      <span class="magnet-status-dot" title="Online"></span>
    </div>
    <div class="magnet-header-info">
      <div class="magnet-header-name">${y}</div>
      <div class="magnet-header-subtitle">Online \xB7 Typically replies instantly</div>
    </div>
    <div class="magnet-header-close" role="button" tabindex="0">${u}</div>
  `),r=l("div",{className:"magnet-body"});r.setAttribute("aria-live","polite");let p=l("div",{className:"magnet-footer"},`
    <div class="magnet-input-wrapper">
      <textarea class="magnet-input" placeholder="Write a message\u2026" rows="1"></textarea>
      <div class="magnet-actions">
        <button class="magnet-action-btn magnet-action-btn-send">${I}</button>
      </div>
    </div>
  `);m.append(v,r,p);let o=p.querySelector(".magnet-input"),O=p.querySelector(".magnet-action-btn-send"),W=v.querySelector(".magnet-header-close"),w=()=>{r.scrollTop=r.scrollHeight},h=(n,i="agent")=>{let s=l("div",{className:`magnet-msg magnet-msg-${i}`},`<div class="magnet-bubble">${n}</div>`);r.appendChild(s),w()},k=()=>{let n=l("div",{className:"magnet-typing-indicator"},`
      <span class="magnet-typing-dot"></span>
      <span class="magnet-typing-dot"></span>
      <span class="magnet-typing-dot"></span>
    `);return r.appendChild(n),w(),()=>n.remove()},S=()=>{m.classList.remove("open");let n=document.getElementById("magnet-widget-btn");n&&n.classList.remove("open")},F=async()=>{if(c>=t.length){let s=k();try{await D(d,e,a),s(),r.innerHTML=`
          <div class="magnet-success">
            <div class="magnet-success-icon">\u2705</div>
            <div class="magnet-success-title">You're all set!</div>
            <div class="magnet-success-sub">We'll be in touch shortly.</div>
          </div>
        `,p.style.display="none"}catch{s(),h("Something went wrong. Please try again."),o.disabled=!1}return}let n=t[c],i=k();setTimeout(()=>{i(),h(n.label),o.placeholder=n.label,o.disabled=!1,o.focus()},600)},E=()=>{let n=o.value.trim();if(!n)return;let i=t[c].key;h(n,"user"),d[i]=n,o.value="",o.disabled=!0,c++,setTimeout(F,400)};return O.onclick=E,o.onkeydown=n=>{n.key==="Enter"&&!n.shiftKey&&(n.preventDefault(),E())},o.oninput=()=>{o.rows=Math.min(5,Math.floor(o.scrollHeight/20))},W.onclick=S,m.onkeydown=n=>{n.key==="Escape"&&S()},o.disabled=!0,setTimeout(()=>{h("I am your dedicated assistant for <strong>Magnet</strong> \u2014 a modern CRM designed to streamline your workflow."),setTimeout(F,800)},300),m};var H=t=>{let e=document.createElement("button");return e.id="magnet-widget-btn",e.innerHTML=`
    <div class="magnet-btn-icon magnet-btn-icon-launcher">${L}</div>
    <div class="magnet-btn-icon magnet-btn-icon-cancel">${u}</div>
  `,e.addEventListener("click",()=>{let a=t.classList.toggle("open");e.classList.toggle("open",a)}),e};var U="http://localhost:3000",f=!1,_=async(t,e)=>{try{let{flow:a}=await C(t,e);return a}catch(a){return console.error("[MagnetSDK] Config fetch failed. Using default.",a),M}},K=async({apiKey:t,baseUrl:e=U,branding:a={}}={})=>{if(f){console.warn("[MagnetSDK] Already initialized.");return}if(!t){console.error("[MagnetSDK] apiKey is required.");return}f=!0;try{z(a);let g=await _(t,e),d=N(g,t,e,a),c=H(d);document.body.append(d,c),console.log("[MagnetSDK] Initialized.")}catch(g){f=!1,console.error("[MagnetSDK] Init failed:",g)}};window.MagnetSDK={init:K};})();
