/* Independent navigation and JARVIS interface for DEV.BLUEPRINT. */
(function(){
"use strict";
const $=(s,r)=> (r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const style=document.createElement("style");
style.id="workspaceUXStyles";
style.textContent=String.raw`
.sidebar{position:fixed!important;top:16px!important;left:16px!important;bottom:16px!important;width:min(292px,calc(100vw - 32px))!important;height:auto!important;max-height:calc(100dvh - 32px)!important;overflow-y:auto!important;z-index:140!important;transform:translateX(calc(-100% - 24px));visibility:hidden;pointer-events:none;transition:transform .34s cubic-bezier(.2,.8,.2,1),visibility .34s!important;border:1px solid rgba(180,220,255,.27)!important;border-radius:20px!important;box-shadow:0 24px 80px rgba(0,12,52,.48)!important}
body.sidebar-open .sidebar{transform:translateX(0)!important;visibility:visible!important;pointer-events:auto!important}
.sidebar-backdrop{position:fixed!important;inset:0!important;display:block!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;z-index:130!important;transition:opacity .24s ease,visibility .24s!important;background:rgba(0,16,55,.56)!important;backdrop-filter:blur(5px)!important;-webkit-backdrop-filter:blur(5px)!important}
body.sidebar-open .sidebar-backdrop{visibility:visible!important;opacity:1!important;pointer-events:auto!important}
.sidebar-toggle{cursor:pointer!important;position:relative!important;z-index:2!important}
body.sidebar-open{overflow:hidden}
.mode-picker{position:fixed;inset:0;z-index:500;display:grid;place-items:center;padding:22px;background:rgba(2,12,39,.84);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);animation:modeFade .35s ease both}
.mode-picker[hidden]{display:none}
.mode-picker:before,.mode-picker:after{content:"";position:absolute;border-radius:50%;pointer-events:none}
.mode-picker:before{width:440px;height:440px;left:-160px;top:-210px;background:radial-gradient(circle,rgba(34,147,255,.25),transparent 68%);animation:modeFloat 11s ease-in-out infinite alternate}
.mode-picker:after{width:520px;height:520px;right:-210px;bottom:-260px;background:radial-gradient(circle,rgba(36,91,255,.2),transparent 68%);animation:modeFloat 13s ease-in-out infinite alternate-reverse}
.mode-picker-inner{position:relative;width:min(900px,100%);color:#fff}
.mode-picker-kicker{font:10px ui-monospace,monospace;letter-spacing:.24em;color:#a6dcff;text-transform:uppercase;margin-bottom:17px}
.mode-picker-title{font:700 clamp(32px,6vw,58px)/1.02 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:-.055em;max-width:720px}
.mode-picker-title span{color:#79d9ff;text-shadow:0 0 32px rgba(80,190,255,.4)}
.mode-picker-sub{color:rgba(228,243,255,.68);font:14px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;margin-top:16px;max-width:590px}
.mode-picker-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:36px}
.mode-choice{appearance:none;text-align:left;color:#fff;position:relative;min-height:220px;padding:23px;border:1px solid rgba(196,225,255,.22);border-radius:22px;background:linear-gradient(145deg,rgba(51,131,226,.22),rgba(4,31,91,.62));box-shadow:0 18px 54px rgba(0,9,39,.24),inset 0 1px rgba(255,255,255,.12);cursor:pointer;overflow:hidden;transition:transform .25s ease,border-color .25s ease,background .25s ease}
.mode-choice:hover,.mode-choice:focus-visible{transform:translateY(-5px);border-color:rgba(134,221,255,.68);background:linear-gradient(145deg,rgba(56,150,250,.34),rgba(4,31,91,.72));outline:none}
.mode-choice:focus-visible{box-shadow:0 0 0 3px rgba(111,216,255,.25),0 18px 54px rgba(0,9,39,.24)}
.mode-choice-icon{width:48px;height:48px;display:grid;place-items:center;border:1px solid rgba(191,230,255,.26);border-radius:15px;background:rgba(89,177,255,.14);color:#a8eaff;margin-bottom:25px}
.mode-choice-icon svg{width:24px;height:24px}
.mode-choice strong{display:block;font:700 20px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:-.025em}
.mode-choice small{display:block;color:rgba(230,243,255,.65);font:12px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;margin-top:7px;max-width:310px}
.mode-choice .mode-arrow{position:absolute;right:22px;bottom:20px;color:#95e2ff;font:20px ui-monospace,monospace}
.mode-picker-foot{display:flex;align-items:center;justify-content:space-between;gap:14px;color:rgba(222,239,255,.5);font:10px ui-monospace,monospace;letter-spacing:.08em;margin-top:22px}
.jarvis-shell{min-height:calc(100vh - 40px);width:100%;max-width:1440px;margin:0 auto;color:#eff8ff;display:flex;flex-direction:column;gap:15px;animation:jarvisEnter .5s cubic-bezier(.2,.8,.2,1) both}
.jarvis-shell[hidden]{display:none}
.jarvis-topbar{display:flex;align-items:center;gap:13px;min-height:60px;padding:10px 14px;border:1px solid rgba(158,209,255,.2);border-radius:17px;background:linear-gradient(115deg,rgba(5,37,93,.78),rgba(7,51,115,.52));backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
.jarvis-brand{display:flex;align-items:center;gap:10px;min-width:0;margin-right:auto}
.jarvis-brand-mark{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;color:#a8edff;border:1px solid rgba(129,223,255,.35);background:radial-gradient(circle at 35% 25%,rgba(126,220,255,.3),rgba(16,83,155,.25))}
.jarvis-brand-mark svg{width:21px;height:21px}
.jarvis-brand-copy strong{display:block;font:800 13px ui-monospace,monospace;letter-spacing:.18em}
.jarvis-brand-copy small{display:block;color:rgba(214,239,255,.52);font:9px ui-monospace,monospace;letter-spacing:.13em;margin-top:3px}
.jarvis-status{display:inline-flex;align-items:center;gap:7px;padding:7px 10px;border:1px solid rgba(142,220,255,.18);border-radius:999px;color:#b5eaff;background:rgba(18,95,159,.2);font:9px ui-monospace,monospace;letter-spacing:.09em}
.jarvis-status i{display:block;width:6px;height:6px;border-radius:50%;background:#54ecba;box-shadow:0 0 12px #54ecba}
.jarvis-top-action{min-height:36px;padding:0 12px;border:1px solid rgba(168,222,255,.24);border-radius:10px;color:#eaf7ff;background:rgba(255,255,255,.08);font:10px ui-monospace,monospace;cursor:pointer;transition:background .2s ease,transform .2s ease}
.jarvis-top-action:hover{background:rgba(102,190,255,.18);transform:translateY(-1px)}
.jarvis-layout{display:grid;grid-template-columns:76px minmax(0,1fr) 270px;gap:14px;flex:1;min-height:600px}
.jarvis-rail{display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:10px 8px;border:1px solid rgba(156,207,255,.18);border-radius:20px;background:rgba(3,28,74,.58);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.jarvis-nav{border:1px solid transparent;border-radius:13px;min-height:65px;padding:9px 3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:transparent;color:rgba(220,240,255,.6);font:9px ui-monospace,monospace;cursor:pointer;transition:background .2s ease,color .2s ease,border-color .2s ease,transform .2s ease}
.jarvis-nav svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.jarvis-nav:hover{color:#fff;background:rgba(91,170,255,.12);transform:translateY(-2px)}
.jarvis-launch-link{width:100%;margin:10px 0;border:1px solid rgba(119,205,255,.26)!important;border-radius:13px!important;background:linear-gradient(120deg,rgba(40,130,220,.25),rgba(14,64,133,.18))!important}.jarvis-nav.active{color:#c6f2ff;border-color:rgba(107,205,255,.24);background:linear-gradient(145deg,rgba(61,150,232,.25),rgba(24,83,151,.18))}
.jarvis-rail-spacer{flex:1}
.jarvis-center{min-width:0;display:flex;flex-direction:column;border:1px solid rgba(156,207,255,.2);border-radius:21px;overflow:hidden;background:linear-gradient(150deg,rgba(5,37,93,.72),rgba(3,20,58,.78));box-shadow:0 22px 65px rgba(0,10,46,.2)}
.jarvis-center-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 19px;border-bottom:1px solid rgba(179,218,255,.12)}
.jarvis-section-title{font:700 11px ui-monospace,monospace;letter-spacing:.13em;color:#dff5ff}
.jarvis-section-sub{font:10px ui-monospace,monospace;color:rgba(204,232,255,.45);margin-top:5px}
.jarvis-chat-scroll{flex:1;min-height:300px;max-height:calc(100vh - 330px);overflow:auto;padding:22px;display:flex;flex-direction:column;gap:15px;scrollbar-width:thin}
.jarvis-welcome{padding:17px;border:1px solid rgba(135,207,255,.17);border-radius:16px;background:radial-gradient(ellipse at 0 0,rgba(62,154,227,.16),transparent 72%),rgba(2,22,65,.36);animation:jarvisRise .5s ease both}
.jarvis-welcome-kicker{font:9px ui-monospace,monospace;letter-spacing:.18em;color:#8fdcff}
.jarvis-welcome h2{font:650 clamp(22px,3vw,32px)/1.08 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:-.045em;margin-top:12px}
.jarvis-welcome p{font:12px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:rgba(225,241,255,.62);max-width:520px;margin-top:10px}
.jarvis-suggestions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:17px}
.jarvis-suggestion{padding:11px 12px;text-align:left;border:1px solid rgba(152,208,255,.16);border-radius:12px;color:#dff5ff;background:rgba(58,125,192,.1);font:10px/1.4 ui-monospace,monospace;cursor:pointer;transition:background .2s ease,border-color .2s ease,transform .2s ease}
.jarvis-suggestion:hover{background:rgba(72,156,231,.2);border-color:rgba(147,222,255,.38);transform:translateY(-2px)}
.jarvis-message{max-width:min(86%,700px);padding:12px 14px;border:1px solid rgba(167,213,255,.16);border-radius:14px;background:rgba(3,24,67,.62);animation:jarvisRise .24s ease both}
.jarvis-message.user{align-self:flex-end;background:linear-gradient(145deg,rgba(29,104,183,.48),rgba(10,54,119,.5));border-color:rgba(118,201,255,.23)}
.jarvis-message.assistant{align-self:flex-start}
.jarvis-message-meta{display:flex;align-items:center;gap:8px;color:#9bdfff;font:9px ui-monospace,monospace;letter-spacing:.1em;margin-bottom:7px}
.jarvis-message-body{color:rgba(241,248,255,.9);font:13px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;white-space:pre-wrap;overflow-wrap:anywhere}
.jarvis-message-tools{display:flex;gap:6px;margin-top:9px}
.jarvis-message-tools button{border:1px solid rgba(165,216,255,.16);border-radius:7px;padding:5px 8px;background:rgba(255,255,255,.05);color:rgba(224,243,255,.65);font:9px ui-monospace,monospace;cursor:pointer}
.jarvis-typing{display:inline-flex;gap:4px;padding:7px 2px}
.jarvis-typing i{width:5px;height:5px;border-radius:50%;background:#83d9ff;animation:typingPulse .8s ease-in-out infinite alternate}
.jarvis-typing i:nth-child(2){animation-delay:.15s}.jarvis-typing i:nth-child(3){animation-delay:.3s}
.jarvis-composer{padding:14px 16px 15px;border-top:1px solid rgba(174,218,255,.13);background:rgba(1,16,48,.3)}
.jarvis-composer-row{display:flex;align-items:flex-end;gap:8px;padding:8px;border:1px solid rgba(165,216,255,.2);border-radius:15px;background:rgba(2,22,64,.7);transition:border-color .2s ease,box-shadow .2s ease}
.jarvis-composer-row:focus-within{border-color:rgba(116,211,255,.55);box-shadow:0 0 0 3px rgba(57,153,223,.1)}
.jarvis-input{flex:1;min-width:0;min-height:42px;max-height:120px;resize:vertical;border:0;outline:0;background:transparent;color:#fff;padding:10px 9px;font:13px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.jarvis-input::placeholder{color:rgba(207,231,255,.4)}
.jarvis-icon-btn{width:39px;height:39px;flex:none;display:grid;place-items:center;border:1px solid rgba(165,216,255,.18);border-radius:11px;background:rgba(255,255,255,.07);color:#dff5ff;cursor:pointer;transition:background .2s ease,transform .2s ease}
.jarvis-icon-btn svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.jarvis-icon-btn:hover{background:rgba(95,183,243,.2);transform:translateY(-1px)}
.jarvis-icon-btn:disabled{opacity:.4;cursor:not-allowed;transform:none}
.jarvis-send{background:linear-gradient(145deg,#a5ebff,#56baff);color:#00264f;border-color:rgba(193,241,255,.55)}
.jarvis-composer-note{display:flex;justify-content:space-between;gap:10px;color:rgba(194,222,250,.38);font:9px ui-monospace,monospace;margin:8px 3px 0}
.jarvis-sidepanel{display:flex;flex-direction:column;gap:12px;min-width:0}
.jarvis-panel-card{border:1px solid rgba(156,207,255,.18);border-radius:18px;background:rgba(3,29,75,.55);padding:14px;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.jarvis-reactor-card{min-height:205px;display:grid;place-items:center;position:relative;overflow:hidden}
.jarvis-reactor{width:142px;height:142px;position:relative;display:grid;place-items:center}
.jarvis-reactor:before,.jarvis-reactor:after{content:"";position:absolute;inset:4px;border-radius:50%;border:1px solid rgba(108,210,255,.33);box-shadow:0 0 28px rgba(71,169,255,.12),inset 0 0 25px rgba(89,181,255,.09);animation:reactorSpin 16s linear infinite}
.jarvis-reactor:after{inset:17px;border-style:dashed;border-color:rgba(143,220,255,.45);animation-direction:reverse;animation-duration:22s}
.jarvis-reactor-core{width:82px;height:82px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,#b8f4ff 0,#56b9f3 13%,rgba(12,96,171,.82) 42%,rgba(2,35,87,.2) 74%);box-shadow:0 0 30px rgba(72,186,255,.38),0 0 78px rgba(38,121,240,.16);animation:corePulse 3.4s ease-in-out infinite}
.jarvis-reactor-core svg{width:30px;height:30px;stroke:#e6fbff;fill:none;stroke-width:1.5}
.jarvis-reactor.listening .jarvis-reactor-core{animation:coreListen .8s ease-in-out infinite alternate}
.jarvis-reactor-label{position:absolute;bottom:0;left:0;right:0;text-align:center;color:rgba(208,236,255,.48);font:8px ui-monospace,monospace;letter-spacing:.18em}
.jarvis-panel-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;font:10px ui-monospace,monospace;letter-spacing:.12em;color:#dff5ff;margin-bottom:10px}
.jarvis-panel-muted{color:rgba(200,227,251,.48);font:10px/1.5 ui-monospace,monospace}
.jarvis-capability{display:flex;gap:9px;align-items:center;padding:9px 0;border-top:1px solid rgba(169,211,250,.1);font:10px ui-monospace,monospace;color:rgba(225,242,255,.72)}
.jarvis-capability i{width:6px;height:6px;border-radius:50%;background:#52e4b1;box-shadow:0 0 9px rgba(82,228,177,.55)}
.jarvis-visual-input{display:flex;gap:6px;margin-top:10px}
.jarvis-visual-input input{width:100%;min-width:0;border:1px solid rgba(161,210,255,.19);border-radius:9px;background:rgba(0,16,47,.5);color:#fff;padding:9px;font:10px ui-monospace,monospace;outline:0}
.jarvis-visual-input button{flex:none;border:1px solid rgba(135,211,255,.3);border-radius:9px;padding:0 10px;background:rgba(65,148,210,.22);color:#eaf8ff;font:9px ui-monospace,monospace;cursor:pointer}
.jarvis-image-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
.jarvis-image-result{min-width:0;display:block;overflow:hidden;border:1px solid rgba(167,214,255,.17);border-radius:10px;background:rgba(0,12,39,.55);color:#fff;text-decoration:none;transition:transform .2s ease,border-color .2s ease}
.jarvis-image-result:hover{transform:translateY(-2px);border-color:rgba(150,222,255,.5)}
.jarvis-image-result img{display:block;width:100%;aspect-ratio:1.2;object-fit:cover;background:rgba(255,255,255,.05)}
.jarvis-image-result span{display:block;padding:6px 7px;color:rgba(225,240,255,.62);font:8px/1.4 ui-monospace,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.jarvis-empty-images{grid-column:1/-1;color:rgba(207,230,250,.46);font:9px/1.5 ui-monospace,monospace;padding:10px 0}
.jarvis-connection-modal{position:fixed;inset:0;z-index:600;display:grid;place-items:center;padding:18px;background:rgba(0,9,30,.76);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.jarvis-connection-modal[hidden]{display:none}
.jarvis-connection-card{width:min(480px,100%);padding:22px;border:1px solid rgba(165,218,255,.28);border-radius:20px;background:linear-gradient(145deg,#0c397c,#061b45);box-shadow:0 25px 80px rgba(0,0,0,.4)}
.jarvis-connection-card h2{font:700 22px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:-.03em}
.jarvis-connection-card p{font:11px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:rgba(230,244,255,.67);margin-top:9px}
.jarvis-token-label{display:block;margin-top:17px;color:#bdeaff;font:9px ui-monospace,monospace;letter-spacing:.1em}
.jarvis-token-input{display:block;width:100%;margin-top:7px;padding:12px;border:1px solid rgba(165,218,255,.25);border-radius:10px;background:rgba(0,12,39,.6);color:#fff;font:12px ui-monospace,monospace;outline:0}
.jarvis-token-input:focus{border-color:#8ce0ff;box-shadow:0 0 0 3px rgba(86,180,239,.13)}
.jarvis-connection-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}
.jarvis-connection-actions button{min-height:38px;padding:0 13px;border:1px solid rgba(168,221,255,.24);border-radius:10px;color:#fff;background:rgba(255,255,255,.08);font:10px ui-monospace,monospace;cursor:pointer}
.jarvis-connection-actions .primary{background:linear-gradient(135deg,#9beaff,#52b7f1);color:#00264f;border-color:transparent;font-weight:800}
.jarvis-connection-warning{font:9px/1.5 ui-monospace,monospace!important;color:#ffd8a5!important;margin-top:12px!important}
.jarvis-hidden{display:none!important}
@keyframes modeFade{from{opacity:0}to{opacity:1}}
@keyframes modeFloat{from{transform:translate3d(0,0,0) scale(.95)}to{transform:translate3d(55px,35px,0) scale(1.08)}}
@keyframes jarvisEnter{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes jarvisRise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes reactorSpin{to{transform:rotate(360deg)}}
@keyframes corePulse{0%,100%{transform:scale(.94);filter:brightness(.92)}50%{transform:scale(1.04);filter:brightness(1.16)}}
@keyframes coreListen{to{transform:scale(1.16);filter:brightness(1.4)}}
@keyframes typingPulse{to{opacity:.2;transform:translateY(-3px)}}
@media(max-width:1100px){.jarvis-layout{grid-template-columns:68px minmax(0,1fr)}.jarvis-sidepanel{grid-column:2;display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.jarvis-reactor-card{min-height:170px}}
@media(max-width:700px){.mode-picker{padding:15px;overflow:auto}.mode-picker-cards{grid-template-columns:1fr;gap:11px;margin-top:25px}.mode-choice{min-height:160px;padding:17px}.mode-choice-icon{margin-bottom:14px}.mode-picker-foot{align-items:flex-start;flex-direction:column}.jarvis-shell{min-height:calc(100dvh - 20px)}.jarvis-topbar{gap:8px;padding:9px}.jarvis-brand-copy small{display:none}.jarvis-status{display:none}.jarvis-top-action{padding:0 8px;font-size:9px}.jarvis-layout{grid-template-columns:54px minmax(0,1fr);gap:8px;min-height:0}.jarvis-rail{padding:6px 4px;border-radius:15px}.jarvis-nav{min-height:58px;font-size:8px}.jarvis-nav svg{width:18px;height:18px}.jarvis-center{border-radius:16px;min-height:65vh}.jarvis-chat-scroll{max-height:none;min-height:340px;padding:14px}.jarvis-center-head{padding:13px}.jarvis-message{max-width:96%}.jarvis-suggestions{grid-template-columns:1fr}.jarvis-sidepanel{grid-column:1/-1;grid-template-columns:1fr}.jarvis-reactor-card{min-height:165px}.jarvis-composer{padding:10px}.jarvis-composer-note{font-size:8px}}
@media(prefers-reduced-motion:reduce){.mode-picker:before,.mode-picker:after,.jarvis-shell,.jarvis-welcome,.jarvis-message,.jarvis-reactor:before,.jarvis-reactor:after,.jarvis-reactor-core,.jarvis-typing i{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
document.head.appendChild(style);

const sidebar=$("#workspaceSidebar"),menu=$("#sidebarToggle"),close=$("#sidebarClose"),backdrop=$("#sidebarBackdrop");
function setSidebarOpen(open){
 if(!sidebar||!menu)return;
 document.body.classList.toggle("sidebar-open",!!open);
 menu.setAttribute("aria-expanded",String(!!open));
 menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");
 sidebar.setAttribute("aria-hidden",String(!open));
 if(open){sidebar.removeAttribute("inert");if(close)close.focus({preventScroll:true});}
 else sidebar.setAttribute("inert","");
}
if(sidebar)sidebar.setAttribute("inert","");
if(menu)menu.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();setSidebarOpen(!document.body.classList.contains("sidebar-open"));},true);
if(close)close.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();setSidebarOpen(false);if(menu)menu.focus({preventScroll:true});},true);
if(backdrop)backdrop.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();setSidebarOpen(false);if(menu)menu.focus({preventScroll:true});},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&document.body.classList.contains("sidebar-open"))setSidebarOpen(false);},true);
$$(".mode-link,.academy-link,[data-open='academy']").forEach(link=>link.addEventListener("click",()=>setSidebarOpen(false),true));
setSidebarOpen(false);

const workspace=$(".workspace"),dashboard=$("#dashboardView"),academy=$("#academyView");
if(!workspace||!dashboard)return;

const jarvis=document.createElement("section");
jarvis.id="jarvisView";jarvis.className="jarvis-shell";jarvis.hidden=true;jarvis.setAttribute("aria-label","Jarvis AI workspace");
jarvis.innerHTML=String.raw`
<header class="jarvis-topbar">
<button class="jarvis-top-action" id="jarvisMenu" type="button">☰ MENU</button>
<div class="jarvis-brand"><span class="jarvis-brand-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 19.8 7v10L12 21.2 4.2 17V7zM12 6v12M7.2 8.6l9.6 6.8M16.8 8.6l-9.6 6.8" stroke="currentColor" stroke-width="1.2" fill="none"/></svg></span><span class="jarvis-brand-copy"><strong>J.A.R.V.I.S.</strong><small>PERSONAL ASSISTANT INTERFACE</small></span></div>
<span class="jarvis-status"><i></i> BROWSER SESSION</span><button class="jarvis-top-action" id="jarvisConnect">CONNECT AI</button><button class="jarvis-top-action" id="jarvisSwitchMode">SWITCH MODE</button>
</header>
<div class="jarvis-layout">
<nav class="jarvis-rail" aria-label="Jarvis tools">
<button class="jarvis-nav active" type="button" data-jarvis-panel="assistant" aria-current="page"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4zM8 9h8M8 12h5"/></svg><span>CHAT</span></button>
<button class="jarvis-nav" type="button" data-jarvis-panel="visuals"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m4 17 5-4 3 2 4-5 4 7"/></svg><span>IMAGES</span></button>
<button class="jarvis-nav" type="button" data-jarvis-panel="voice"><svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8"/></svg><span>VOICE</span></button>
<button class="jarvis-nav" type="button" data-jarvis-panel="tools"><svg viewBox="0 0 24 24"><path d="m14 6 4 4M5 19l4-.8L19 8a2.8 2.8 0 0 0-4-4L5 14zM13 20h8"/></svg><span>TOOLS</span></button><span class="jarvis-rail-spacer"></span>
<button class="jarvis-nav" type="button" id="jarvisBackToStandard"><svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9h-6v-6h-4v6H4z"/></svg><span>DESK</span></button>
</nav>
<main class="jarvis-center">
<div class="jarvis-center-head"><div><div class="jarvis-section-title" id="jarvisPanelTitle">ASSISTANT // CONVERSATION</div><div class="jarvis-section-sub" id="jarvisPanelSubtitle">Ask a question or tell me what you want to explore.</div></div><span class="jarvis-panel-muted" id="jarvisModelStatus">AI NOT CONNECTED</span></div>
<div class="jarvis-chat-scroll" id="jarvisMessages" aria-live="polite">
<div class="jarvis-welcome"><div class="jarvis-welcome-kicker">SYSTEM READY / WAITING FOR INPUT</div><h2>At your service.</h2><p>Connect a Hugging Face model to start a conversation. You can also search public images and use voice input where your browser supports it.</p><div class="jarvis-suggestions"><button class="jarvis-suggestion" type="button" data-prompt="Help me plan my next coding project.">Plan a coding project ↗</button><button class="jarvis-suggestion" type="button" data-prompt="Explain a difficult programming concept simply.">Explain a concept ↗</button><button class="jarvis-suggestion" type="button" data-prompt="Give me a checklist to improve this dashboard UI.">Review dashboard ideas ↗</button><button class="jarvis-suggestion" type="button" data-prompt="Search images of futuristic blue glass interfaces.">Find interface inspiration ↗</button></div></div>
</div>
<form class="jarvis-composer" id="jarvisForm"><div class="jarvis-composer-row"><textarea id="jarvisInput" class="jarvis-input" rows="1" placeholder="Message Jarvis…" aria-label="Message Jarvis"></textarea><button class="jarvis-icon-btn" id="jarvisMic" type="button" aria-label="Start voice input" title="Voice input"><svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8"/></svg></button><button class="jarvis-icon-btn jarvis-send" id="jarvisSend" type="submit" aria-label="Send message"><svg viewBox="0 0 24 24"><path d="m4 4 17 8-17 8 3-8zM7 12h14"/></svg></button></div><div class="jarvis-composer-note"><span>ENTER TO SEND · SHIFT + ENTER FOR NEW LINE</span><span id="jarvisVoiceStatus">VOICE STANDBY · RIGHT CLICK MIC TO TOGGLE VOICE REPLIES</span></div></form>
</main>
<aside class="jarvis-sidepanel">
<section class="jarvis-panel-card jarvis-reactor-card"><div class="jarvis-reactor" id="jarvisReactor"><div class="jarvis-reactor-core"><svg viewBox="0 0 24 24"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9zM12 7v10M7 9.8l10 4.4M17 9.8 7 14.2"/></svg></div></div><div class="jarvis-reactor-label" id="jarvisReactorLabel">ASSISTANT IDLE</div></section>
<section class="jarvis-panel-card"><div class="jarvis-panel-heading"><span>SESSION STATUS</span><span>01</span></div><div class="jarvis-capability"><i></i><span>Workspace interface ready</span></div><div class="jarvis-capability"><i></i><span id="jarvisAiCapability">AI model not connected</span></div><div class="jarvis-capability"><i></i><span id="jarvisSpeechCapability">Checking voice support</span></div><p class="jarvis-panel-muted" style="margin-top:10px">This browser assistant cannot access your iPad or other accounts. It only uses the chat and page tools you activate.</p></section>
<section class="jarvis-panel-card"><div class="jarvis-panel-heading"><span>LIVE IMAGE SEARCH</span><span>02</span></div><p class="jarvis-panel-muted">Search public images and preview them here.</p><form class="jarvis-visual-input" id="jarvisImageForm"><input id="jarvisImageQuery" type="search" placeholder="e.g. aurora lights" aria-label="Search images"><button type="submit">SEARCH</button></form><div class="jarvis-image-grid" id="jarvisImageGrid"><div class="jarvis-empty-images">IMAGE RESULTS WILL APPEAR HERE.</div></div></section>
<section class="jarvis-panel-card jarvis-hidden" id="jarvisToolCard"><div class="jarvis-panel-heading"><span>QUICK TOOLS</span></div><button class="jarvis-suggestion" type="button" data-quick-tool="github">Open GitHub</button><button class="jarvis-suggestion" type="button" data-quick-tool="academy" style="margin-top:7px;width:100%">Open coding academy</button><button class="jarvis-suggestion" type="button" data-quick-tool="settings" style="margin-top:7px;width:100%">Workspace settings</button></section>
</aside></div>`;
workspace.appendChild(jarvis);

const picker=document.createElement("div");
picker.className="mode-picker";picker.id="workspaceModePicker";picker.setAttribute("role","dialog");picker.setAttribute("aria-modal","true");picker.setAttribute("aria-labelledby","modePickerTitle");
picker.innerHTML=String.raw`
<div class="mode-picker-inner"><div class="mode-picker-kicker">DEV.BLUEPRINT // SELECT YOUR INTERFACE</div><h1 class="mode-picker-title" id="modePickerTitle">Choose your <span>workspace.</span></h1><p class="mode-picker-sub">Start with the familiar developer dashboard or switch into the JARVIS assistant interface.</p>
<div class="mode-picker-cards">
<button class="mode-choice" type="button" data-start-mode="standard"><span class="mode-choice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5M7 14h4M7 17h7"/></svg></span><strong>Standard workspace</strong><small>The dashboard you already use: modes, GitHub tracking, developer tools and the coding academy.</small><span class="mode-arrow">↗</span></button>
<button class="mode-choice" type="button" data-start-mode="jarvis"><span class="mode-choice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m12 2 8 4.5v11L12 22l-8-4.5v-11zM12 6v12M7 8.8l10 6.4M17 8.8 7 15.2"/></svg></span><strong>JARVIS assistant</strong><small>AI chat, voice interaction and image results in a dedicated command interface.</small><span class="mode-arrow">↗</span></button>
</div><div class="mode-picker-foot"><span>BLUEPRINT SYSTEMS / BROWSER WORKSPACE</span><span>YOU CAN SWITCH MODES ANYTIME</span></div></div>`;
document.body.appendChild(picker);

const connectModal=document.createElement("div");
connectModal.className="jarvis-connection-modal";connectModal.hidden=true;connectModal.id="jarvisConnectionModal";
connectModal.innerHTML=String.raw`
<form class="jarvis-connection-card" id="jarvisConnectForm"><h2>Connect Hugging Face</h2><p>Use a token with Inference Providers permission. It is held in this page's memory and is not saved to localStorage or the repository.</p><label class="jarvis-token-label" for="jarvisToken">HUGGING FACE ACCESS TOKEN</label><input class="jarvis-token-input" id="jarvisToken" type="password" autocomplete="off" spellcheck="false" placeholder="Paste a new token for this session" required><label class="jarvis-token-label" for="jarvisModel">CHAT MODEL</label><input class="jarvis-token-input" id="jarvisModel" type="text" value="deepseek-ai/DeepSeek-V4.1-Flash:fastest" autocomplete="off" spellcheck="false"><p class="jarvis-connection-warning">A browser token can be inspected by someone with access to this browser session. For a public production site, use a server-side proxy and a server secret.</p><div class="jarvis-connection-actions"><button type="button" id="jarvisCancelConnect">CANCEL</button><button class="primary" type="submit">CONNECT SESSION</button></div></form>`;
document.body.appendChild(connectModal);

let hfToken="",modelName="deepseek-ai/DeepSeek-V4.1-Flash:fastest",busy=false,speechEnabled=true,recognition=null;
const supportsSpeech=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
const conversation=[{role:"system",content:"You are JARVIS, a precise and calm assistant inside a browser-based developer workspace. Be helpful and clear. Do not claim to control the user's device, see their screen, access their accounts, inspect files, or browse the entire internet. You can help with information the user provides and trigger the workspace image-search feature. Clearly state uncertainty. Keep responses age-appropriate."}];
const input=$("#jarvisInput"),messages=$("#jarvisMessages"),modelStatus=$("#jarvisModelStatus"),voiceStatus=$("#jarvisVoiceStatus"),reactor=$("#jarvisReactor"),reactorLabel=$("#jarvisReactorLabel"),connectButton=$("#jarvisConnect");

function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showPicker(){picker.hidden=false;jarvis.hidden=true;dashboard.hidden=false;dashboard.style.display="";if(academy)academy.hidden=true;const first=$('[data-start-mode="standard"]',picker);if(first)first.focus();}
function chooseMode(next){picker.hidden=true;if(next==="jarvis"){dashboard.hidden=true;dashboard.style.display="none";if(academy)academy.hidden=true;jarvis.hidden=false;document.body.classList.remove("sidebar-open");setSidebarOpen(false);input.focus({preventScroll:true});}else{jarvis.hidden=true;dashboard.hidden=false;dashboard.style.display="";if(academy)academy.hidden=true;}localStorage.setItem("bp26_last_mode",next);}
const launchJarvis=document.createElement("button");
launchJarvis.type="button";launchJarvis.className="side-link jarvis-launch-link";
launchJarvis.innerHTML='<span class="side-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m12 2 8 4.5v11L12 22l-8-4.5v-11zM12 6v12M7 8.8l10 6.4M17 8.8 7 15.2"/></svg></span><span class="side-link-copy"><strong>JARVIS assistant</strong><small>Open AI interface</small></span><span class="side-active-dot"></span>';
launchJarvis.addEventListener("click",()=>{setSidebarOpen(false);chooseMode("jarvis");});
const sidebarInsert=sidebar&&$(".sidebar-progress",sidebar);
if(sidebarInsert)sidebar.insertBefore(launchJarvis,sidebarInsert);else if(sidebar)sidebar.appendChild(launchJarvis);
picker.addEventListener("click",e=>{const b=e.target.closest("[data-start-mode]");if(b)chooseMode(b.dataset.startMode);});
$("#jarvisSwitchMode").addEventListener("click",showPicker);
$("#jarvisBackToStandard").addEventListener("click",()=>chooseMode("standard"));
$("#jarvisMenu").addEventListener("click",()=>{if(menu)menu.click();else setSidebarOpen(true);});
$$(".jarvis-nav[data-jarvis-panel]").forEach(b=>b.addEventListener("click",()=>{
 $$(".jarvis-nav[data-jarvis-panel]").forEach(x=>x.classList.toggle("active",x===b));
 const p=b.dataset.jarvisPanel;
 if(p==="assistant"){$("#jarvisPanelTitle").textContent="ASSISTANT // CONVERSATION";$("#jarvisPanelSubtitle").textContent="Ask a question or tell me what you want to explore.";$("#jarvisToolCard").classList.add("jarvis-hidden");input.focus();}
 if(p==="visuals"){$("#jarvisPanelTitle").textContent="VISUALS // IMAGE SEARCH";$("#jarvisPanelSubtitle").textContent="Search and preview public images without leaving this screen.";$("#jarvisImageQuery").focus();}
 if(p==="voice"){$("#jarvisPanelTitle").textContent="VOICE // HANDS-FREE MODE";$("#jarvisPanelSubtitle").textContent=supportsSpeech?"Tap the microphone and speak. Responses can be read aloud.":"Speech input is not available in this browser.";startVoice();}
 if(p==="tools"){$("#jarvisPanelTitle").textContent="TOOLS // WORKSPACE SHORTCUTS";$("#jarvisPanelSubtitle").textContent="Open connected areas of this dashboard."};$("#jarvisToolCard").classList.toggle("jarvis-hidden",p!=="tools");
}));
$$("[data-prompt]").forEach(b=>b.addEventListener("click",()=>{input.value=b.dataset.prompt||"";input.focus();}));

function setStatus(v){modelStatus.textContent=v;connectButton.textContent=hfToken?"DISCONNECT AI":"CONNECT AI";$("#jarvisAiCapability").textContent=hfToken?"Hugging Face connected for this session":"AI model not connected";}
function appendMessage(role,text,typing){
 const el=document.createElement("article");el.className="jarvis-message "+role;
 if(typing)el.innerHTML='<div class="jarvis-message-meta">JARVIS / THINKING</div><div class="jarvis-typing"><i></i><i></i><i></i></div>';
 else el.innerHTML='<div class="jarvis-message-meta">'+(role==="user"?"YOU":"JARVIS")+'</div><div class="jarvis-message-body">'+esc(text)+'</div>'+(role==="assistant"?'<div class="jarvis-message-tools"><button type="button" data-speak-message>READ ALOUD</button><button type="button" data-copy-message>COPY</button></div>':"");
 messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;
}
function setBusy(v){busy=v;$("#jarvisSend").disabled=v;reactor.classList.toggle("listening",v);reactorLabel.textContent=v?"PROCESSING REQUEST":"ASSISTANT IDLE";}

async function searchImages(query,showInChat){
 const q=String(query||"").trim(),grid=$("#jarvisImageGrid");if(!q){grid.innerHTML='<div class="jarvis-empty-images">ENTER A SEARCH TERM FIRST.</div>';return;}
 grid.innerHTML='<div class="jarvis-empty-images">SEARCHING PUBLIC IMAGE INDEX…</div>';
 try{
  const url="https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch="+encodeURIComponent(q)+"&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url&iiurlwidth=720&format=json&origin=*";
  const r=await fetch(url);if(!r.ok)throw new Error("Image search unavailable (HTTP "+r.status+").");
  const data=await r.json(),pages=Object.values((data.query&&data.query.pages)||{}).filter(p=>p.imageinfo&&p.imageinfo[0]&&(p.imageinfo[0].thumburl||p.imageinfo[0].url));
  grid.replaceChildren();if(!pages.length){grid.innerHTML='<div class="jarvis-empty-images">NO IMAGE RESULTS. TRY A DIFFERENT SEARCH.</div>';return;}
  pages.slice(0,8).forEach(p=>{const info=p.imageinfo[0],title=String(p.title||"Image").replace(/^File:/,""),a=document.createElement("a"),img=document.createElement("img"),cap=document.createElement("span");a.className="jarvis-image-result";a.href=info.descriptionurl||info.url;a.target="_blank";a.rel="noopener noreferrer";img.src=info.thumburl||info.url;img.loading="lazy";img.alt=title;cap.textContent=title;a.append(img,cap);grid.appendChild(a);});
  if(showInChat)appendMessage("assistant","I found "+pages.length+" public image results for “"+q+"”. They are displayed in the image panel.");
 }catch(err){grid.innerHTML='<div class="jarvis-empty-images">'+esc(err.message)+'</div>';}
}
$("#jarvisImageForm").addEventListener("submit",e=>{e.preventDefault();searchImages($("#jarvisImageQuery").value,false);});

async function sendMessage(value){
 const text=String(value||"").trim();if(!text||busy)return;
 const imageIntent=/\b(show|find|search|display|get)\b.*\b(images?|photos?|pictures?)\b|\b(images?|photos?|pictures?)\b.*\b(of|for|about)\b/i.test(text);
 if(imageIntent){
  input.value="";appendMessage("user",text);
  const q=text.replace(/^(please\s+)?(show|find|search|display|get)\s+(me\s+)?/i,"").replace(/\b(images?|photos?|pictures?)\b/ig,"").replace(/\b(of|for|about)\b/ig,"").trim()||text;
  await searchImages(q,true);
  if(!hfToken)return;
 }else{
  if(!hfToken){connectModal.hidden=false;$("#jarvisToken").focus();input.value=text;return;}
  input.value="";appendMessage("user",text);
 }
 conversation.push({role:"user",content:text});while(conversation.length>15)conversation.splice(1,1);
 setBusy(true);const typing=appendMessage("assistant","",true);
 try{
  const r=await fetch("https://router.huggingface.co/v1/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+hfToken,"Content-Type":"application/json"},body:JSON.stringify({model:modelName,messages:conversation,max_tokens:700,temperature:.65})});
  const d=await r.json().catch(()=>({}));if(!r.ok){const reason=d.error&&(typeof d.error==="string"?d.error:d.error.message)||d.message||("HTTP "+r.status);throw new Error(reason);}
  const answer=d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content;if(typeof answer!=="string"||!answer.trim())throw new Error("The model returned an empty response.");
  conversation.push({role:"assistant",content:answer});typing.remove();appendMessage("assistant",answer.trim());if(speechEnabled)speak(answer.trim());
 }catch(err){typing.remove();appendMessage("assistant","I could not complete that request. "+err.message+"\n\nCheck the token permission, selected model and Hugging Face inference credits.");}
 finally{setBusy(false);}
}
$("#jarvisForm").addEventListener("submit",e=>{e.preventDefault();sendMessage(input.value);});
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#jarvisForm").requestSubmit();}});
connectButton.addEventListener("click",()=>{if(hfToken){hfToken="";conversation.splice(1);setStatus("AI DISCONNECTED");return;}connectModal.hidden=false;$("#jarvisToken").focus();});
$("#jarvisCancelConnect").addEventListener("click",()=>{connectModal.hidden=true;$("#jarvisToken").value="";});
$("#jarvisConnectForm").addEventListener("submit",e=>{e.preventDefault();const t=$("#jarvisToken").value.trim(),m=$("#jarvisModel").value.trim();if(!t)return;hfToken=t;modelName=m||"deepseek-ai/DeepSeek-V4.1-Flash:fastest";$("#jarvisToken").value="";connectModal.hidden=true;setStatus("AI READY / SESSION ONLY");voiceStatus.textContent="AI CONNECTED · VOICE "+(supportsSpeech?"AVAILABLE":"UNAVAILABLE");});

function speak(text){if(!window.speechSynthesis||!text)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=1;u.pitch=1;window.speechSynthesis.speak(u);}
function startVoice(){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R){voiceStatus.textContent="SPEECH INPUT NOT SUPPORTED";reactorLabel.textContent="VOICE INPUT UNAVAILABLE";return;}
 if(recognition){try{recognition.stop();}catch(e){}recognition=null;return;}
 recognition=new R();recognition.lang="en-US";recognition.interimResults=false;recognition.maxAlternatives=1;
 recognition.onstart=()=>{voiceStatus.textContent="LISTENING… SPEAK NOW";reactorLabel.textContent="LISTENING";reactor.classList.add("listening");};
 recognition.onresult=e=>{const t=e.results&&e.results[0]&&e.results[0][0]&&e.results[0][0].transcript;if(t){input.value=t;sendMessage(t);}};
 recognition.onerror=e=>{voiceStatus.textContent="VOICE ERROR · "+e.error.toUpperCase();};
 recognition.onend=()=>{recognition=null;reactor.classList.remove("listening");if(!busy)reactorLabel.textContent="ASSISTANT IDLE";if(voiceStatus.textContent.indexOf("LISTENING")===0)voiceStatus.textContent="VOICE STANDBY";};
 try{recognition.start();}catch(e){voiceStatus.textContent="MICROPHONE START FAILED";}
}
$("#jarvisMic").addEventListener("click",startVoice);
$("#jarvisMic").addEventListener("contextmenu",e=>{e.preventDefault();speechEnabled=!speechEnabled;voiceStatus.textContent="VOICE REPLIES "+(speechEnabled?"ON":"OFF");});
$("#jarvisSpeechCapability").textContent=supportsSpeech?"Speech recognition available (microphone permission required)":"Speech recognition unavailable in this browser";
messages.addEventListener("click",e=>{const bubble=e.target.closest(".jarvis-message"),body=bubble&&$(".jarvis-message-body",bubble);if(!body)return;if(e.target.closest("[data-speak-message]"))speak(body.textContent);if(e.target.closest("[data-copy-message]")&&navigator.clipboard)navigator.clipboard.writeText(body.textContent).catch(()=>{});});
$$("[data-quick-tool]").forEach(b=>b.addEventListener("click",()=>{const a=b.dataset.quickTool;if(a==="github")window.open("https://github.com","_blank","noopener,noreferrer");if(a==="settings")window.location.href="settings.html";if(a==="academy"){chooseMode("standard");const l=$("[data-open='academy']");if(l)l.click();}}));
window.addEventListener("beforeunload",()=>{hfToken="";if(window.speechSynthesis)window.speechSynthesis.cancel();if(recognition)try{recognition.stop();}catch(e){}});
setStatus("AI NOT CONNECTED");
showPicker();
})();