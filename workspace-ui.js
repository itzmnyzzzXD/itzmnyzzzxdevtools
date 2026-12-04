/* Compact Jarvis: Gemini chat, no-token image search and local workspace shortcuts. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const workspace = $(".workspace"), dashboard = $("#dashboardView"), academy = $("#academyView");
  const sidebar = $("#workspaceSidebar"), menu = $("#sidebarToggle"), close = $("#sidebarClose"), backdrop = $("#sidebarBackdrop");
  if (!workspace || !dashboard) return;

  const style = document.createElement("style");
  style.id = "workspaceUXStyles";
  style.textContent = [
    '.sidebar{position:fixed!important;top:16px!important;left:16px!important;bottom:16px!important;width:min(292px,calc(100vw - 32px))!important;height:auto!important;max-height:calc(100dvh - 32px)!important;overflow-y:auto!important;z-index:140!important;transform:translateX(calc(-100% - 24px));visibility:hidden;pointer-events:none;transition:transform .34s ease,visibility .34s!important;border:1px solid rgba(180,220,255,.27)!important;border-radius:20px!important;box-shadow:0 24px 80px rgba(0,12,52,.48)!important}',
    'body.sidebar-open .sidebar{transform:translateX(0)!important;visibility:visible!important;pointer-events:auto!important}',
    '.sidebar-backdrop{position:fixed!important;inset:0!important;display:block!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;z-index:130!important;background:rgba(0,16,55,.56)!important;backdrop-filter:blur(5px)!important}',
    'body.sidebar-open .sidebar-backdrop{visibility:visible!important;opacity:1!important;pointer-events:auto!important}',
    'body.sidebar-open{overflow:hidden}',
    '.mode-picker{position:fixed;inset:0;z-index:500;display:grid;place-items:center;padding:22px;background:rgba(2,12,39,.86);backdrop-filter:blur(24px);animation:modeFade .3s ease both}',
    '.mode-picker[hidden],.jarvis-shell[hidden],.jarvis-modal[hidden]{display:none!important}',
    '.mode-picker:before,.mode-picker:after{content:"";position:absolute;border-radius:50%;pointer-events:none}',
    '.mode-picker:before{width:440px;height:440px;left:-160px;top:-210px;background:radial-gradient(circle,rgba(34,147,255,.25),transparent 68%)}',
    '.mode-picker:after{width:520px;height:520px;right:-210px;bottom:-260px;background:radial-gradient(circle,rgba(36,91,255,.2),transparent 68%)}',
    '.mode-picker-inner{position:relative;z-index:2;width:min(760px,100%);color:#fff;pointer-events:auto}',
    '.mode-picker-cards,.mode-choice{position:relative;z-index:3;pointer-events:auto}',
    '.mode-choice{touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
    '.mode-picker{pointer-events:auto}',
    '.mode-picker[hidden]{pointer-events:none}',
    '.mode-picker-kicker{font:10px ui-monospace,monospace;letter-spacing:.22em;color:#a6dcff;margin-bottom:15px}',
    '.mode-picker-title{font:700 clamp(32px,6vw,56px)/1.02 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:-.055em}',
    '.mode-picker-title span{color:#79d9ff}',
    '.mode-picker-sub{color:rgba(228,243,255,.68);font:14px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;margin-top:14px;max-width:570px}',
    '.mode-picker-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:30px}',
    '.mode-choice{appearance:none;text-align:left;color:#fff;min-height:180px;padding:21px;border:1px solid rgba(196,225,255,.22);border-radius:20px;background:linear-gradient(145deg,rgba(51,131,226,.22),rgba(4,31,91,.62));cursor:pointer;transition:transform .2s ease,border-color .2s ease}',
    '.mode-choice:hover,.mode-choice:focus-visible{transform:translateY(-3px);border-color:rgba(134,221,255,.68);outline:none}',
    '.mode-choice-icon{width:43px;height:43px;display:grid;place-items:center;border:1px solid rgba(191,230,255,.26);border-radius:13px;background:rgba(89,177,255,.14);color:#a8eaff;margin-bottom:20px}',
    '.mode-choice-icon svg{width:22px;height:22px}',
    '.mode-choice strong{display:block;font:700 18px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}',
    '.mode-choice small{display:block;color:rgba(230,243,255,.65);font:12px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;margin-top:7px}',
    '.mode-picker-foot{display:flex;justify-content:space-between;gap:12px;color:rgba(222,239,255,.48);font:9px ui-monospace,monospace;margin-top:20px}',
    '.jarvis-shell{position:relative;min-height:calc(100vh - 40px);width:100%;max-width:1120px;margin:0 auto;color:#eff8ff;display:flex;flex-direction:column;gap:12px;animation:jarvisEnter .35s ease both}',
    '.jarvis-topbar{position:relative;display:flex;align-items:center;gap:10px;min-height:54px;padding:8px 12px;border:1px solid rgba(158,209,255,.2);border-radius:15px;background:linear-gradient(115deg,rgba(5,37,93,.78),rgba(7,51,115,.52));backdrop-filter:blur(20px)}',
    '.jarvis-brand{display:flex;align-items:center;gap:9px;min-width:0;margin-right:auto}',
    '.jarvis-brand-mark{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;color:#a8edff;border:1px solid rgba(129,223,255,.35);background:rgba(16,83,155,.25)}',
    '.jarvis-brand-mark svg{width:20px;height:20px}',
    '.jarvis-brand-copy strong{display:block;font:800 12px ui-monospace,monospace;letter-spacing:.18em}',
    '.jarvis-brand-copy small{display:block;color:rgba(214,239,255,.5);font:8px ui-monospace,monospace;letter-spacing:.1em;margin-top:3px}',
    '.jarvis-top-action{min-height:34px;padding:0 11px;border:1px solid rgba(168,222,255,.24);border-radius:9px;color:#eaf7ff;background:rgba(255,255,255,.08);font:9px ui-monospace,monospace;cursor:pointer}',
    '.jarvis-top-action:hover{background:rgba(102,190,255,.18)}',
    '.jarvis-status{display:inline-flex;align-items:center;gap:7px;color:rgba(220,240,255,.62);font:9px ui-monospace,monospace}',
    '.jarvis-status i{width:6px;height:6px;border-radius:50%;background:#54ecba;box-shadow:0 0 10px #54ecba}',
    '.jarvis-chat{width:min(850px,100%);margin:0 auto;display:flex;flex-direction:column;flex:1;min-height:0;border:1px solid rgba(156,207,255,.2);border-radius:19px;overflow:hidden;background:linear-gradient(150deg,rgba(5,37,93,.62),rgba(3,20,58,.76));box-shadow:0 22px 65px rgba(0,10,46,.18)}',
    '.jarvis-chat-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 17px;border-bottom:1px solid rgba(179,218,255,.12)}',
    '.jarvis-section-title{font:700 10px ui-monospace,monospace;letter-spacing:.13em;color:#dff5ff}',
    '.jarvis-section-sub{font:9px ui-monospace,monospace;color:rgba(204,232,255,.45);margin-top:4px}',
    '.jarvis-usage{font:9px ui-monospace,monospace;color:rgba(205,231,255,.55);text-align:right;white-space:nowrap}',
    '.jarvis-messages{flex:1;min-height:380px;max-height:calc(100dvh - 310px);overflow:auto;padding:20px;display:flex;flex-direction:column;gap:13px;scrollbar-width:thin}',
    '.jarvis-welcome{max-width:680px;margin:10px auto 8px;text-align:center;padding:16px 14px 10px}',
    '.jarvis-welcome-kicker{font:9px ui-monospace,monospace;letter-spacing:.18em;color:#8fdcff}',
    '.jarvis-welcome h2{font:650 clamp(24px,4vw,38px)/1.08 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:-.05em;margin-top:10px}',
    '.jarvis-welcome p{font:12px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:rgba(225,241,255,.61);max-width:520px;margin:9px auto 0}',
    '.jarvis-suggestions{display:flex;justify-content:center;flex-wrap:wrap;gap:7px;margin-top:17px}',
    '.jarvis-suggestion{padding:8px 10px;border:1px solid rgba(152,208,255,.16);border-radius:999px;color:#dff5ff;background:rgba(58,125,192,.1);font:9px ui-monospace,monospace;cursor:pointer}',
    '.jarvis-suggestion:hover{background:rgba(72,156,231,.2);border-color:rgba(147,222,255,.38)}',
    '.jarvis-message{max-width:min(86%,720px);padding:11px 13px;border:1px solid rgba(167,213,255,.16);border-radius:13px;background:rgba(3,24,67,.62);animation:jarvisRise .2s ease both}',
    '.jarvis-message.user{align-self:flex-end;background:linear-gradient(145deg,rgba(29,104,183,.48),rgba(10,54,119,.5));border-color:rgba(118,201,255,.23)}',
    '.jarvis-message.assistant{align-self:flex-start}',
    '.jarvis-message-meta{color:#9bdfff;font:8px ui-monospace,monospace;letter-spacing:.1em;margin-bottom:6px}',
    '.jarvis-message-body{color:rgba(241,248,255,.91);font:12px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;white-space:pre-wrap;overflow-wrap:anywhere}',
    '.jarvis-message-tools{display:flex;gap:6px;margin-top:8px}',
    '.jarvis-message-tools button{border:1px solid rgba(165,216,255,.16);border-radius:7px;padding:4px 7px;background:rgba(255,255,255,.05);color:rgba(224,243,255,.65);font:8px ui-monospace,monospace;cursor:pointer}',
    '.jarvis-typing{display:inline-flex;gap:4px;padding:7px 2px}',
    '.jarvis-typing i{width:5px;height:5px;border-radius:50%;background:#83d9ff;animation:typingPulse .8s ease-in-out infinite alternate}',
    '.jarvis-typing i:nth-child(2){animation-delay:.15s}.jarvis-typing i:nth-child(3){animation-delay:.3s}',
    '.jarvis-image-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;width:100%;margin:4px 0 8px}',
    '.jarvis-image-result{min-width:0;display:block;overflow:hidden;border:1px solid rgba(167,214,255,.17);border-radius:10px;background:rgba(0,12,39,.55);color:#fff;text-decoration:none}',
    '.jarvis-image-result img{display:block;width:100%;aspect-ratio:1.35;object-fit:cover;background:rgba(255,255,255,.05)}',
    '.jarvis-image-result span{display:block;padding:7px;color:rgba(225,240,255,.68);font:8px/1.4 ui-monospace,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.jarvis-image-empty{grid-column:1/-1;color:rgba(207,230,250,.55);font:9px/1.5 ui-monospace,monospace;padding:10px;border:1px dashed rgba(167,214,255,.18);border-radius:10px}',
    '.jarvis-composer{padding:11px 13px 12px;border-top:1px solid rgba(174,218,255,.13);background:rgba(1,16,48,.3)}',
    '.jarvis-mode-row{display:flex;align-items:center;gap:5px;margin:0 0 9px}',
    '.jarvis-mode{min-height:27px;padding:0 11px;border:1px solid transparent;border-radius:8px;color:rgba(218,239,255,.55);background:transparent;font:8px ui-monospace,monospace;letter-spacing:.08em;cursor:pointer}',
    '.jarvis-mode.active{border-color:rgba(116,211,255,.28);background:rgba(65,148,210,.19);color:#dff6ff}',
    '.jarvis-mode-help{margin-left:auto;color:rgba(194,222,250,.38);font:8px ui-monospace,monospace}',
    '.jarvis-composer-row{display:flex;align-items:flex-end;gap:7px;padding:7px;border:1px solid rgba(165,216,255,.2);border-radius:14px;background:rgba(2,22,64,.78)}',
    '.jarvis-composer-row:focus-within{border-color:rgba(116,211,255,.55);box-shadow:0 0 0 3px rgba(57,153,223,.1)}',
    '.jarvis-input{flex:1;min-width:0;min-height:42px;max-height:140px;resize:vertical;border:0;outline:0;background:transparent;color:#fff;padding:10px 8px;font:12px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}',
    '.jarvis-input::placeholder{color:rgba(207,231,255,.4)}',
    '.jarvis-icon-btn{width:37px;height:37px;flex:none;display:grid;place-items:center;border:1px solid rgba(165,216,255,.18);border-radius:10px;background:rgba(255,255,255,.07);color:#dff5ff;cursor:pointer}',
    '.jarvis-icon-btn svg{width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    '.jarvis-send{background:linear-gradient(145deg,#a5ebff,#56baff);color:#00264f;border-color:rgba(193,241,255,.55)}',
    '.jarvis-composer-foot{display:flex;justify-content:space-between;gap:10px;color:rgba(194,222,250,.36);font:8px ui-monospace,monospace;margin:7px 3px 0}',
    '.jarvis-attachment{display:none;align-items:center;gap:8px;margin:7px 3px 0;color:#d8f0ff;font:9px ui-monospace,monospace}',
    '.jarvis-attachment.visible{display:flex}.jarvis-attachment img{width:32px;height:32px;border-radius:7px;object-fit:cover}.jarvis-attachment button{border:0;background:transparent;color:#ffcfda;cursor:pointer}',
    '.jarvis-tools-pop{display:none;position:absolute;right:0;top:46px;z-index:20;width:min(420px,calc(100vw - 28px));padding:12px;border:1px solid rgba(168,222,255,.24);border-radius:15px;background:rgba(4,29,75,.97);box-shadow:0 20px 60px rgba(0,0,0,.35);backdrop-filter:blur(18px)}',
    '.jarvis-tools-pop.open{display:block}.jarvis-tools-head{display:flex;justify-content:space-between;gap:8px;margin-bottom:9px;color:#dff5ff;font:9px ui-monospace,monospace}',
    '.jarvis-tools-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}',
    '.jarvis-tool-link{padding:10px;border:1px solid rgba(167,214,255,.14);border-radius:10px;text-align:left;background:rgba(255,255,255,.045);color:#e5f5ff;cursor:pointer}',
    '.jarvis-tool-link strong{display:block;font:9px ui-monospace,monospace}.jarvis-tool-link small{display:block;margin-top:4px;color:rgba(211,233,255,.48);font:8px/1.4 ui-monospace,monospace}',
    '.jarvis-tool-link:hover{background:rgba(85,165,230,.16);border-color:rgba(150,220,255,.3)}',
    '.jarvis-modal{position:fixed;inset:0;z-index:600;display:grid;place-items:center;padding:17px;background:rgba(0,9,30,.76);backdrop-filter:blur(18px)}',
    '.jarvis-modal-card{width:min(470px,100%);padding:21px;border:1px solid rgba(165,218,255,.28);border-radius:18px;background:linear-gradient(145deg,#0c397c,#061b45);box-shadow:0 25px 80px rgba(0,0,0,.4)}',
    '.jarvis-modal-card h2{font:700 21px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.jarvis-modal-card p{font:11px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:rgba(230,244,255,.67);margin-top:8px}',
    '.jarvis-key-label{display:block;margin-top:15px;color:#bdeaff;font:8px ui-monospace,monospace}',
    '.jarvis-key-input{display:block;width:100%;margin-top:6px;padding:11px;border:1px solid rgba(165,218,255,.25);border-radius:9px;background:rgba(0,12,39,.6);color:#fff;font:11px ui-monospace,monospace;outline:0}',
    '.jarvis-modal-actions{display:flex;gap:8px;justify-content:flex-end;align-items:center;margin-top:15px;flex-wrap:wrap}',
    '.jarvis-modal-actions button,.jarvis-modal-actions a{min-height:35px;padding:0 11px;border:1px solid rgba(168,221,255,.24);border-radius:9px;color:#fff;background:rgba(255,255,255,.08);font:8px ui-monospace,monospace;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}',
    '.jarvis-modal-actions .primary{background:linear-gradient(135deg,#9beaff,#52b7f1);color:#00264f;border-color:transparent;font-weight:800}',
    '.jarvis-modal-note{font:8px/1.5 ui-monospace,monospace!important;color:#ffd8a5!important;margin-top:11px!important}',
    '@keyframes modeFade{from{opacity:0}to{opacity:1}}@keyframes jarvisEnter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes jarvisRise{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}@keyframes typingPulse{to{opacity:.2;transform:translateY(-3px)}}',
    '@media(max-width:700px){.mode-picker{padding:14px;overflow:auto}.mode-picker-cards{grid-template-columns:1fr;gap:10px;margin-top:22px}.mode-choice{min-height:140px;padding:16px}.mode-picker-foot{flex-direction:column}.jarvis-shell{min-height:calc(100dvh - 16px);gap:8px}.jarvis-topbar{padding:7px 8px;gap:6px}.jarvis-brand-copy small,.jarvis-status{display:none}.jarvis-top-action{padding:0 8px;font-size:8px}.jarvis-chat{border-radius:15px}.jarvis-chat-head{padding:10px 12px}.jarvis-messages{min-height:350px;max-height:calc(100dvh - 250px);padding:12px}.jarvis-message{max-width:96%}.jarvis-image-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.jarvis-composer{padding:8px}.jarvis-mode-help{display:none}.jarvis-composer-foot{font-size:7px}.jarvis-tools-pop{right:-4px}}',
    '@media(prefers-reduced-motion:reduce){.mode-picker:before,.mode-picker:after,.jarvis-shell,.jarvis-message,.jarvis-typing i{animation:none!important;transition:none!important}}',
    '#jarvisView,.jarvis-shell{background:transparent!important;background-image:none!important;box-shadow:none!important;color:#fff!important}',
    '.jarvis-topbar{background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;padding-left:0!important;padding-right:0!important}',
    '.jarvis-brand-mark{color:#fff!important;background:transparent!important;border-color:rgba(255,255,255,.28)!important}',
    '.jarvis-brand-copy strong,.jarvis-brand-copy small,.jarvis-status,.jarvis-section-title,.jarvis-section-sub,.jarvis-usage,.jarvis-welcome-kicker,.jarvis-welcome h2,.jarvis-welcome p,.jarvis-mode-help,.jarvis-composer-foot{color:#fff!important}',
    '.jarvis-top-action{color:#fff!important;background:rgba(0,0,0,.82)!important;border-color:rgba(255,255,255,.28)!important}',
    '.jarvis-chat{background:#000!important;background-image:none!important;border:1px solid rgba(255,255,255,.2)!important;box-shadow:none!important}',
    '.jarvis-chat-head,.jarvis-composer{background:#000!important;border-color:rgba(255,255,255,.16)!important}',
    '.jarvis-messages{background:#000!important}',
    '.jarvis-message.user{background:#000!important;border:1px solid rgba(255,255,255,.5)!important;color:#fff!important}',
    '.jarvis-message.user .jarvis-message-meta,.jarvis-message.user .jarvis-message-body{color:#fff!important}',
    '.jarvis-message.assistant{background:#fff!important;border:1px solid #fff!important;color:#000!important}',
    '.jarvis-message.assistant .jarvis-message-meta,.jarvis-message.assistant .jarvis-message-body{color:#000!important}',
    '.jarvis-message.assistant .jarvis-message-tools button{background:#fff!important;color:#000!important;border-color:rgba(0,0,0,.2)!important}',
    '.jarvis-message.user .jarvis-message-tools button{background:#000!important;color:#fff!important;border-color:rgba(255,255,255,.3)!important}',
    '.jarvis-mode{color:rgba(255,255,255,.7)!important}',
    '.jarvis-mode.active{background:#fff!important;color:#000!important;border-color:#fff!important}',
    '.jarvis-composer-row{background:#000!important;border-color:rgba(255,255,255,.42)!important;box-shadow:none!important}',
    '.jarvis-input,.jarvis-input::placeholder{color:#fff!important}',
    '.jarvis-icon-btn{background:#000!important;color:#fff!important;border-color:rgba(255,255,255,.35)!important}',
    '.jarvis-send{background:#fff!important;color:#000!important;border-color:#fff!important}',
    '.jarvis-tools-pop,.jarvis-modal-card{background:#000!important;background-image:none!important;color:#fff!important;border:1px solid rgba(255,255,255,.3)!important;box-shadow:0 18px 55px rgba(0,0,0,.55)!important}',
    '.jarvis-tools-head,.jarvis-tool-link,.jarvis-modal-card h2,.jarvis-modal-card p,.jarvis-key-label{color:#fff!important}',
    '.jarvis-tool-link,.jarvis-key-input{background:#080808!important;color:#fff!important;border-color:rgba(255,255,255,.22)!important}',
    '.jarvis-modal-actions button,.jarvis-modal-actions a{background:#080808!important;color:#fff!important;border-color:rgba(255,255,255,.3)!important}',
    '.jarvis-modal-actions .primary{background:#fff!important;color:#000!important;border-color:#fff!important}',
    '.jarvis-typing i{background:#000!important}',
    '.mode-picker{background:rgba(0,0,0,.96)!important}',
    '.mode-picker:before,.mode-picker:after{display:none!important}',
    '.mode-picker-kicker,.mode-picker-title,.mode-picker-title span,.mode-picker-sub,.mode-picker-foot{color:#fff!important}',
    '.mode-choice{background:#050505!important;color:#fff!important;border-color:rgba(255,255,255,.24)!important}',
    '.mode-choice-icon{background:#000!important;color:#fff!important;border-color:rgba(255,255,255,.3)!important}',
    '.mode-choice small{color:rgba(255,255,255,.68)!important}',
    'html{background:#000!important}',
    'body.jarvis-active{background:transparent!important;background-image:none!important;padding:0!important;min-height:100dvh!important}',
    'body.jarvis-active:before,body.jarvis-active:after{display:none!important;background:none!important;content:none!important}',
    'body.jarvis-active .crosshair,body.jarvis-active .ch-tl,body.jarvis-active .ch-tr,body.jarvis-active .ch-bl,body.jarvis-active .ch-br{display:none!important}',
    'body.jarvis-active .workspace{padding:0!important;min-height:100dvh!important;width:100%!important}',
    'body.jarvis-active .jarvis-shell{min-height:100dvh!important;padding:16px!important}',
    '@media(max-width:700px){body.jarvis-active .jarvis-shell{padding:10px!important}}',
  ].join("\n");
  document.head.appendChild(style);
  const adaptiveStyle = document.createElement("style");
  adaptiveStyle.id = "jarvisAdaptiveStyles";
  adaptiveStyle.textContent = "#jarvisView.jarvis-shell{height:100dvh!important;min-height:100dvh!important;max-width:1540px!important;width:100%!important;padding:16px clamp(10px,2vw,28px)!important;gap:14px!important;overflow:hidden!important}\n#jarvisView .jarvis-topbar{flex:none;min-height:58px;padding:8px 14px!important;border:1px solid rgba(255,255,255,.22)!important;border-radius:17px!important;background:rgba(7,7,9,.72)!important;backdrop-filter:blur(28px) saturate(150%)!important;-webkit-backdrop-filter:blur(28px) saturate(150%)!important;box-shadow:0 12px 50px rgba(0,0,0,.35),inset 0 1px rgba(255,255,255,.1)!important}\n#jarvisView .jarvis-brand-mark{width:36px;height:36px;border-radius:12px;background:linear-gradient(145deg,#fff,rgba(255,255,255,.64))!important;color:#000!important;box-shadow:0 0 26px rgba(255,255,255,.16)}\n#jarvisView .jarvis-brand-copy strong{letter-spacing:.24em;font-size:13px}\n#jarvisView .jarvis-status{padding:8px 11px;border:1px solid rgba(255,255,255,.12);border-radius:999px;background:rgba(255,255,255,.035)}\n#jarvisView .jarvis-context-chip{display:inline-flex;align-items:center;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:7px 10px;border:1px solid rgba(255,255,255,.13);border-radius:999px;color:rgba(255,255,255,.72);font:8px ui-monospace,monospace;letter-spacing:.1em}\n#jarvisView .jarvis-layout{display:grid;grid-template-columns:72px minmax(0,1fr);gap:14px;flex:1;min-height:0}\n#jarvisView .jarvis-rail{display:flex;flex-direction:column;align-items:center;gap:9px;padding:10px 7px;border:1px solid rgba(255,255,255,.16);border-radius:19px;background:rgba(255,255,255,.025);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px)}\n#jarvisView .jarvis-rail-button{width:100%;min-height:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:1px solid transparent;border-radius:13px;background:transparent;color:rgba(255,255,255,.48);font:700 7px ui-monospace,monospace;letter-spacing:.1em;cursor:pointer;transition:background .25s,border-color .25s,color .25s,transform .25s}\n#jarvisView .jarvis-rail-button:hover{background:rgba(255,255,255,.07);color:#fff;transform:translateY(-2px)}\n#jarvisView .jarvis-rail-button.active{background:linear-gradient(145deg,rgba(255,255,255,.18),rgba(255,255,255,.045));border-color:rgba(255,255,255,.24);color:#fff;box-shadow:inset 0 1px rgba(255,255,255,.12),0 8px 25px rgba(0,0,0,.22)}\n#jarvisView .jarvis-rail-icon{font:22px/1 -apple-system,BlinkMacSystemFont,sans-serif}\n#jarvisView .jarvis-rail-button small{font:7px ui-monospace,monospace;opacity:.42}\n#jarvisView .jarvis-rail-bottom{margin-top:auto;color:rgba(255,255,255,.28);font:7px/1.65 ui-monospace,monospace;text-align:center;letter-spacing:.15em}\n#jarvisView .jarvis-deck{display:flex;gap:14px;min-width:0;min-height:0;height:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-behavior:smooth;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}\n#jarvisView .jarvis-deck::-webkit-scrollbar{display:none}\n#jarvisView .jarvis-panel{position:relative;flex:0 0 100%;width:100%;height:100%;min-width:0;min-height:0;overflow-y:auto;overflow-x:hidden;scroll-snap-align:start;scroll-snap-stop:always;border:1px solid rgba(255,255,255,.17);border-radius:22px;background:radial-gradient(ellipse at 50% -20%,rgba(255,255,255,.07),transparent 54%),rgba(4,4,6,.88);box-shadow:inset 0 1px rgba(255,255,255,.065),0 18px 55px rgba(0,0,0,.3);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);transition:filter .32s ease,opacity .32s ease,transform .32s ease}\n#jarvisView .jarvis-panel:before{content:\"\";position:absolute;inset:0;pointer-events:none;opacity:.11;background-image:linear-gradient(rgba(255,255,255,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.14) 1px,transparent 1px);background-size:48px 48px;mask-image:linear-gradient(to bottom,black,transparent 75%)}\n#jarvisView .jarvis-panel-chat{overflow:hidden}\n#jarvisView .jarvis-chat{position:relative;width:100%!important;max-width:none!important;height:100%!important;min-height:0!important;border:0!important;border-radius:0!important;background:#000!important;box-shadow:none!important}\n#jarvisView .jarvis-chat-head{background:rgba(255,255,255,.018)!important}\n#jarvisView .jarvis-messages{max-height:none!important;min-height:0!important;background:transparent!important}\n#jarvisView .jarvis-message{backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}\n#jarvisView .jarvis-composer{background:rgba(0,0,0,.72)!important;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px)}\n#jarvisView .jarvis-panel-scroll{position:relative;z-index:1;width:min(100%,1080px);min-height:100%;margin:0 auto;padding:clamp(20px,3vw,42px);display:flex;flex-direction:column;gap:22px}\n#jarvisView .jarvis-panel-eyebrow,#jarvisView .jarvis-micro-label{color:rgba(255,255,255,.46);font:8px ui-monospace,monospace;letter-spacing:.2em}\n#jarvisView .jarvis-panel-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:18px}\n#jarvisView .jarvis-panel-heading h2{margin-top:8px;color:#fff;font:650 clamp(27px,4vw,42px)/1.04 -apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:-.06em}\n#jarvisView .jarvis-panel-heading p{margin-top:9px;color:rgba(255,255,255,.52);font:12px/1.6 -apple-system,BlinkMacSystemFont,sans-serif}\n#jarvisView .jarvis-live-pill,#jarvisView .jarvis-private-pill{flex:none;margin-top:5px;padding:8px 11px;border:1px solid rgba(255,255,255,.16);border-radius:999px;color:rgba(255,255,255,.7);font:8px ui-monospace,monospace;letter-spacing:.1em}\n#jarvisView .jarvis-live-pill i{display:inline-block;width:6px;height:6px;margin-right:7px;border-radius:50%;background:#fff;box-shadow:0 0 12px #fff}\n#jarvisView .jarvis-context-card{position:relative;display:flex;align-items:center;gap:20px;padding:25px;border:1px solid rgba(255,255,255,.2);border-radius:19px;background:linear-gradient(110deg,rgba(255,255,255,.085),rgba(255,255,255,.018));overflow:hidden}\n#jarvisView .jarvis-context-card:after{content:\"\";position:absolute;width:240px;height:240px;right:-80px;top:-120px;border-radius:50%;background:rgba(255,255,255,.08);filter:blur(48px)}\n#jarvisView .jarvis-context-orbit{width:68px;height:68px;flex:none;display:grid;place-items:center;border:1px solid rgba(255,255,255,.3);border-radius:50%;box-shadow:0 0 38px rgba(255,255,255,.08),inset 0 0 24px rgba(255,255,255,.08)}\n#jarvisView .jarvis-context-orbit span{position:absolute;width:82px;height:82px;border:1px dashed rgba(255,255,255,.2);border-radius:50%;animation:jarvisOrbit 16s linear infinite}\n#jarvisView .jarvis-context-orbit b{font:700 24px ui-monospace,monospace}\n#jarvisView .jarvis-context-card h3,#jarvisView .jarvis-signal-card h3,#jarvisView .jarvis-memory-hero h3{margin-top:7px;color:#fff;font:650 19px -apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:-.03em}\n#jarvisView .jarvis-context-card p,#jarvisView .jarvis-memory-hero p,#jarvisView .jarvis-signal-card p{margin-top:6px;max-width:620px;color:rgba(255,255,255,.53);font:11px/1.65 -apple-system,BlinkMacSystemFont,sans-serif}\n#jarvisView .jarvis-context-index{margin-left:auto;align-self:flex-start;color:rgba(255,255,255,.33);font:9px ui-monospace,monospace;letter-spacing:.18em}\n#jarvisView .jarvis-metric-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}\n#jarvisView .jarvis-metric{padding:18px;border:1px solid rgba(255,255,255,.14);border-radius:16px;background:rgba(255,255,255,.025)}\n#jarvisView .jarvis-metric span{display:block;color:rgba(255,255,255,.45);font:8px ui-monospace,monospace;letter-spacing:.14em}\n#jarvisView .jarvis-metric strong{display:block;margin-top:10px;color:#fff;font:650 27px ui-monospace,monospace}\n#jarvisView .jarvis-metric small{display:block;margin-top:4px;color:rgba(255,255,255,.38);font:9px ui-monospace,monospace}\n#jarvisView .jarvis-section-row{display:flex;justify-content:space-between;align-items:end;gap:12px}\n#jarvisView .jarvis-section-row h3{margin-top:6px;color:#fff;font:600 17px -apple-system,BlinkMacSystemFont,sans-serif}\n#jarvisView .jarvis-subtle{color:rgba(255,255,255,.35);font:8px ui-monospace,monospace;letter-spacing:.12em}\n#jarvisView .jarvis-launch-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}\n#jarvisView .jarvis-launch-card{min-height:112px;padding:15px;text-align:left;border:1px solid rgba(255,255,255,.13);border-radius:15px;background:rgba(255,255,255,.025);color:#fff;cursor:pointer;transition:transform .2s,border-color .2s,background .2s}\n#jarvisView .jarvis-launch-card:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.4);background:rgba(255,255,255,.07)}\n#jarvisView .jarvis-launch-card>span{display:block;margin-bottom:13px;font:20px ui-monospace,monospace}\n#jarvisView .jarvis-launch-card strong{display:block;font:600 11px -apple-system,BlinkMacSystemFont,sans-serif}\n#jarvisView .jarvis-launch-card small{display:block;margin-top:5px;color:rgba(255,255,255,.42);font:9px ui-monospace,monospace}\n#jarvisView .jarvis-hub-foot{display:flex;justify-content:space-between;gap:12px;margin-top:auto;padding-top:15px;border-top:1px solid rgba(255,255,255,.1);color:rgba(255,255,255,.32);font:8px ui-monospace,monospace;letter-spacing:.1em}\n#jarvisView .jarvis-memory-hero{display:flex;align-items:center;gap:18px;padding:23px;border:1px solid rgba(255,255,255,.16);border-radius:17px;background:rgba(255,255,255,.035)}\n#jarvisView .jarvis-memory-symbol{width:56px;height:56px;flex:none;display:grid;place-items:center;border:1px solid rgba(255,255,255,.27);border-radius:17px;font:28px ui-monospace,monospace}\n#jarvisView .jarvis-setting-row{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:17px 0;border-bottom:1px solid rgba(255,255,255,.1)}\n#jarvisView .jarvis-setting-row strong{display:block;color:#fff;font:600 12px -apple-system,BlinkMacSystemFont,sans-serif}\n#jarvisView .jarvis-setting-row small{display:block;margin-top:5px;color:rgba(255,255,255,.42);font:10px/1.5 ui-monospace,monospace}\n#jarvisView .jarvis-switch{position:relative;width:44px;height:25px;flex:none}\n#jarvisView .jarvis-switch input{position:absolute;opacity:0;width:1px;height:1px}\n#jarvisView .jarvis-switch span{position:absolute;inset:0;border:1px solid rgba(255,255,255,.25);border-radius:99px;background:#141414;cursor:pointer;transition:.2s}\n#jarvisView .jarvis-switch span:before{content:\"\";position:absolute;width:17px;height:17px;left:3px;top:3px;border-radius:50%;background:#777;transition:.2s}\n#jarvisView .jarvis-switch input:checked+span{background:#eee}\n#jarvisView .jarvis-switch input:checked+span:before{transform:translateX(19px);background:#000}\n#jarvisView .jarvis-switch input:focus-visible+span{outline:2px solid #fff;outline-offset:3px}\n#jarvisView .jarvis-select{min-width:130px;padding:9px 11px;border:1px solid rgba(255,255,255,.22);border-radius:10px;background:#080808;color:#fff;font:10px ui-monospace,monospace}\n#jarvisView .jarvis-memory-list{padding:17px;border:1px solid rgba(255,255,255,.13);border-radius:15px;background:rgba(255,255,255,.025)}\n#jarvisView .jarvis-learning-summary{margin-top:12px;color:rgba(255,255,255,.75);font:11px/1.8 ui-monospace,monospace}\n#jarvisView .jarvis-privacy-actions{display:flex;align-items:center;gap:14px;flex-wrap:wrap}\n#jarvisView .jarvis-outline-button{min-height:38px;padding:0 13px;border:1px solid rgba(255,255,255,.25);border-radius:10px;background:transparent;color:#fff;font:8px ui-monospace,monospace;letter-spacing:.1em;cursor:pointer}\n#jarvisView .jarvis-privacy-actions>span{color:rgba(255,255,255,.36);font:9px ui-monospace,monospace}\n#jarvisView .jarvis-signal-card{padding:24px;border:1px solid rgba(255,255,255,.17);border-radius:17px;background:linear-gradient(120deg,rgba(255,255,255,.075),rgba(255,255,255,.02))}\n#jarvisView .jarvis-signal-bars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));align-items:end;gap:10px;height:120px;margin-top:24px}\n#jarvisView .jarvis-signal-bar{display:flex;flex-direction:column;align-items:center;justify-content:end;height:100%;gap:7px;color:rgba(255,255,255,.5);font:8px ui-monospace,monospace}\n#jarvisView .jarvis-signal-bar i{display:block;width:min(28px,70%);height:var(--bar-height,8%);min-height:3px;border-radius:5px 5px 2px 2px;background:linear-gradient(to top,#777,#fff);box-shadow:0 0 18px rgba(255,255,255,.12)}\n#jarvisView .jarvis-recent-patterns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}\n#jarvisView .jarvis-pattern-chip{padding:13px;border:1px solid rgba(255,255,255,.13);border-radius:12px;background:rgba(255,255,255,.025);color:rgba(255,255,255,.72);font:9px ui-monospace,monospace}\n#jarvisView .jarvis-empty-state{padding:18px;border:1px dashed rgba(255,255,255,.16);border-radius:12px;color:rgba(255,255,255,.42);font:10px ui-monospace,monospace}\n#jarvisView .jarvis-signal-note{display:flex;gap:12px;align-items:center;padding:14px;border-radius:12px;background:rgba(255,255,255,.035);color:rgba(255,255,255,.45)}\n#jarvisView .jarvis-signal-note>span{font-size:22px;color:#fff}\n#jarvisView .jarvis-signal-note p{font:10px/1.6 ui-monospace,monospace}\n#jarvisView .jarvis-deck.is-shifting .jarvis-panel{filter:blur(8px);opacity:.7;transform:scale(.988)}\n@keyframes jarvisOrbit{to{transform:rotate(360deg)}}\n@media(max-width:800px){#jarvisView.jarvis-shell{padding:9px!important;gap:9px!important}#jarvisView .jarvis-layout{grid-template-columns:56px minmax(0,1fr);gap:8px}#jarvisView .jarvis-rail{padding:7px 4px;gap:6px;border-radius:15px}#jarvisView .jarvis-rail-button{min-height:59px;font-size:6px}#jarvisView .jarvis-rail-icon{font-size:19px}#jarvisView .jarvis-topbar{gap:7px;padding:7px 9px!important}#jarvisView .jarvis-context-chip{display:none}#jarvisView .jarvis-status{display:none}#jarvisView .jarvis-panel-heading{flex-direction:column}#jarvisView .jarvis-launch-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#jarvisView .jarvis-metric-grid{gap:7px}#jarvisView .jarvis-metric{padding:12px}#jarvisView .jarvis-metric strong{font-size:20px}#jarvisView .jarvis-panel-scroll{padding:20px 15px}#jarvisView .jarvis-hub-foot{font-size:7px}}\n@media(max-width:430px){#jarvisView .jarvis-brand-copy small{display:none}#jarvisView .jarvis-top-action{min-height:30px;padding:0 7px;font-size:7px}#jarvisView .jarvis-layout{grid-template-columns:50px minmax(0,1fr)}#jarvisView .jarvis-rail-button{min-height:55px}#jarvisView .jarvis-context-card{gap:12px;padding:17px}#jarvisView .jarvis-context-orbit{width:48px;height:48px}#jarvisView .jarvis-context-orbit span{width:60px;height:60px}}\n@media(prefers-reduced-motion:reduce){#jarvisView .jarvis-context-orbit span{animation:none}#jarvisView .jarvis-panel{transition:none}#jarvisView .jarvis-deck{scroll-behavior:auto}#jarvisView .jarvis-deck.is-shifting .jarvis-panel{filter:none;transform:none;opacity:1}}";
  adaptiveStyle.textContent += "\n#jarvisView .jarvis-rail-icon svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}\n#jarvisView .jarvis-rail-button{min-height:70px}\n#jarvisView .jarvis-rail-button:focus-visible{outline:2px solid #fff;outline-offset:2px}";
  document.head.appendChild(adaptiveStyle);

  function setSidebarOpen(open) {
    if (!sidebar || !menu) return;
    document.body.classList.toggle("sidebar-open", !!open);
    menu.setAttribute("aria-expanded", String(!!open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    sidebar.setAttribute("aria-hidden", String(!open));
    if (open) { sidebar.removeAttribute("inert"); if (close) close.focus({ preventScroll: true }); }
    else sidebar.setAttribute("inert", "");
  }
  if (sidebar) sidebar.setAttribute("inert", "");
  if (menu) menu.addEventListener("click", function (e) { e.preventDefault(); e.stopImmediatePropagation(); setSidebarOpen(!document.body.classList.contains("sidebar-open")); }, true);
  if (close) close.addEventListener("click", function (e) { e.preventDefault(); e.stopImmediatePropagation(); setSidebarOpen(false); }, true);
  if (backdrop) backdrop.addEventListener("click", function (e) { e.preventDefault(); e.stopImmediatePropagation(); setSidebarOpen(false); }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("sidebar-open")) setSidebarOpen(false); }, true);
  setSidebarOpen(false);

  const jarvis = document.createElement("section");
  jarvis.id = "jarvisView";
  jarvis.className = "jarvis-shell";
  jarvis.hidden = true;
  jarvis.setAttribute("aria-label", "Jarvis AI workspace");
  jarvis.innerHTML = [
    '<header class="jarvis-topbar">',
    '<div class="jarvis-brand"><span class="jarvis-brand-mark"><svg viewBox="0 0 24 24"><path d="M12 2.8 19.8 7v10L12 21.2 4.2 17V7zM12 6v12M7.2 8.6l9.6 6.8M16.8 8.6l-9.6 6.8" stroke="currentColor" stroke-width="1.2" fill="none"/></svg></span><span class="jarvis-brand-copy"><strong>J.A.R.V.I.S.</strong><small>DEV.BLUEPRINT ASSISTANT</small></span></div>',
    '<span class="jarvis-status"><i></i><span id="jarvisStatus">LOCAL MODE READY</span></span>',
    '<span class="jarvis-context-chip" id="jarvisIntentPill">AUTO / READY</span>',
    '<button class="jarvis-top-action" id="jarvisToolsToggle" type="button" aria-expanded="false">TOOLS +</button>',
    '<button class="jarvis-top-action" id="jarvisConnect" type="button">CONNECT AI</button>',
    '<button class="jarvis-top-action" id="jarvisSwitchMode" type="button">WORKSPACE</button>',
    '<div class="jarvis-tools-pop" id="jarvisToolsPop"><div class="jarvis-tools-head"><span>WORKSPACE SHORTCUTS</span><span>LOCAL · NO AI TOKENS</span></div><div class="jarvis-tools-grid">',
    '<button class="jarvis-tool-link" data-tool-action="tasks"><strong>Scratchpad</strong><small>View or add your tasks</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="github"><strong>GitHub tracker</strong><small>Repositories, commits and builds</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="api"><strong>API Lab</strong><small>Send and inspect HTTP requests</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="toolbox"><strong>Developer toolbox</strong><small>JSON, JWT, URL and diff tools</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="academy"><strong>Code Academy</strong><small>Lessons and learning progress</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="snippets"><strong>Snippet vault</strong><small>Your saved code snippets</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="markdown"><strong>Markdown editor</strong><small>Write and preview Markdown</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="sandbox"><strong>HTML / CSS sandbox</strong><small>Preview your page locally</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="contrast"><strong>Color contrast</strong><small>Check accessible colors</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="github-home"><strong>Open GitHub</strong><small>Visit github.com</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="settings"><strong>Settings</strong><small>Configure this workspace</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="launchers"><strong>Quick launchers</strong><small>Your saved website shortcuts</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="new-chat"><strong>New conversation</strong><small>Start with a clean chat</small></button>',
    '<button class="jarvis-tool-link" data-tool-action="export-chat"><strong>Export conversation</strong><small>Save this chat as a text file</small></button>',
    '</div></div></header>',
    '<div class="jarvis-layout"><nav class="jarvis-rail" aria-label="Jarvis spaces">',
    '<button class="jarvis-rail-button active" type="button" data-jarvis-destination="chat" aria-label="Chat"><span class="jarvis-rail-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-8.5A7.5 7.5 0 0 1 10.5 5h2A7.5 7.5 0 0 1 20 11.5Z"/><path d="M8 11h8M8 14h5"/></svg></span><span>CHAT</span><small>01</small></button>',
    '<button class="jarvis-rail-button" type="button" data-jarvis-destination="hub" aria-label="Command center"><span class="jarvis-rail-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></span><span>HUB</span><small>02</small></button>',
    '<button class="jarvis-rail-button" type="button" data-jarvis-destination="memory" aria-label="Personalization"><span class="jarvis-rail-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3M23 12h-3M12 23v-3M1 12h3"/></svg></span><span>MEMORY</span><small>03</small></button>',
    '<button class="jarvis-rail-button" type="button" data-jarvis-destination="signals" aria-label="Activity"><span class="jarvis-rail-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h3l3-7 5 14 3-7h6"/></svg></span><span>SIGNALS</span><small>04</small></button>',
    '<span class="jarvis-rail-bottom">SYS<br>ONLINE</span></nav><div class="jarvis-deck" id="jarvisDeck" tabindex="0" aria-label="Jarvis panels; scroll horizontally">',
    '<section class="jarvis-panel jarvis-panel-chat" data-jarvis-panel="chat"><main class="jarvis-chat"><div class="jarvis-chat-head"><div><div class="jarvis-section-title" id="jarvisPanelTitle">CHAT // READY</div><div class="jarvis-section-sub" id="jarvisPanelSubtitle">Ask something, or use a local command.</div></div><div class="jarvis-usage" id="jarvisUsage">0 AI requests · 0 tokens</div></div>',
    '<div class="jarvis-messages" id="jarvisMessages" aria-live="polite"><div class="jarvis-welcome" id="jarvisWelcome"><div class="jarvis-welcome-kicker">SYSTEM READY / LOCAL ROUTER ACTIVE</div><h2>What are we working on?</h2><p>One prompt bar for chat, image search and creating things. Existing workspace tools run directly without calling Gemini.</p><div class="jarvis-suggestions"><button class="jarvis-suggestion" type="button" data-prompt="Show my tasks">Show my tasks</button><button class="jarvis-suggestion" type="button" data-prompt="Help me plan a project">Plan a project</button><button class="jarvis-suggestion" type="button" data-prompt="Review this code and find bugs">Review code</button><button class="jarvis-suggestion" type="button" data-prompt="Explain this concept step by step">Learn a concept</button><button class="jarvis-suggestion" type="button" data-prompt="Open the GitHub tracker">Open GitHub tracker</button><button class="jarvis-suggestion" type="button" data-prompt="Format JSON: {&quot;ready&quot;:true,&quot;version&quot;:1}">Format JSON locally</button><button class="jarvis-suggestion" type="button" data-prompt="What tools are available?">What tools are available?</button></div></div></div>',
    '<div class="jarvis-composer"><div class="jarvis-mode-row" role="tablist" aria-label="Assistant mode"><button class="jarvis-mode active" type="button" data-jarvis-mode="chat" role="tab" aria-selected="true">CHAT</button><button class="jarvis-mode" type="button" data-jarvis-mode="image" role="tab" aria-selected="false">IMAGE</button><button class="jarvis-mode" type="button" data-jarvis-mode="create" role="tab" aria-selected="false">CREATE</button><span class="jarvis-mode-help" id="jarvisModeHelp">CHAT · LOCAL COMMANDS RUN FIRST</span></div>',
    '<form id="jarvisForm"><div class="jarvis-composer-row"><input type="file" id="jarvisFile" accept="image/*" hidden><button class="jarvis-icon-btn" id="jarvisAttach" type="button" title="Attach an image" aria-label="Attach an image"><svg viewBox="0 0 24 24"><path d="m8 12.5 7.1-7.1a3 3 0 0 1 4.2 4.2l-9 9a5 5 0 0 1-7.1-7.1l9.2-9.2"/></svg></button><textarea id="jarvisInput" class="jarvis-input" rows="1" placeholder="Message Jarvis…" aria-label="Message Jarvis"></textarea><button class="jarvis-icon-btn" id="jarvisMic" type="button" title="Voice input" aria-label="Start voice input"><svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8"/></svg></button><button class="jarvis-icon-btn jarvis-send" id="jarvisSend" type="submit" aria-label="Send prompt"><svg viewBox="0 0 24 24"><path d="m4 4 17 8-17 8 3-8zM7 12h14"/></svg></button></div>',
    '<div class="jarvis-attachment" id="jarvisAttachment"><img id="jarvisAttachmentPreview" alt=""><span id="jarvisAttachmentName"></span><button id="jarvisRemoveAttachment" type="button">REMOVE</button></div><div class="jarvis-composer-foot"><span id="jarvisComposerHint">ENTER TO SEND · SHIFT + ENTER FOR A NEW LINE</span><span id="jarvisProviderHint">LOCAL TOOLS FIRST · GEMINI OPTIONAL</span></div></form></div></main></section>',
    '<section class="jarvis-panel jarvis-panel-hub" data-jarvis-panel="hub"><div class="jarvis-panel-scroll">',
    '<div class="jarvis-panel-eyebrow">01 / CONTROL SURFACE</div><div class="jarvis-panel-heading"><div><h2>Command center</h2><p>Your workspace, adjusted to the task in front of you.</p></div><span class="jarvis-live-pill"><i></i> LIVE CONTEXT</span></div>',
    '<div class="jarvis-context-card"><div class="jarvis-context-orbit"><span></span><b>J</b></div><div><div class="jarvis-micro-label">CURRENT TASK SIGNATURE</div><h3 id="jarvisAutoContext">General workspace</h3><p id="jarvisAutoContextHint">Jarvis will recognize broad task types locally as you work.</p></div><span class="jarvis-context-index">AUTO</span></div>',
    '<div class="jarvis-metric-grid"><article class="jarvis-metric"><span>AI REQUESTS</span><strong id="jarvisHubRequests">0</strong><small>Gemini calls this session</small></article><article class="jarvis-metric"><span>LOCAL ACTIONS</span><strong id="jarvisHubLocal">0</strong><small>Handled without AI</small></article><article class="jarvis-metric"><span>LEARNED SIGNALS</span><strong id="jarvisHubSignals">0</strong><small>Broad patterns on this device</small></article></div>',
    '<div class="jarvis-section-row"><div><div class="jarvis-micro-label">QUICK ACCESS</div><h3>Jump into a tool</h3></div><span class="jarvis-subtle">LOCAL FIRST</span></div>',
    '<div class="jarvis-launch-grid">',
    '<button class="jarvis-launch-card jarvis-tool-link" type="button" data-tool-action="tasks"><span>▤</span><strong>Scratchpad</strong><small>Tasks and notes</small></button>',
    '<button class="jarvis-launch-card jarvis-tool-link" type="button" data-tool-action="github"><span>⌘</span><strong>GitHub tracker</strong><small>Projects and builds</small></button>',
    '<button class="jarvis-launch-card jarvis-tool-link" type="button" data-tool-action="api"><span>↗</span><strong>API Lab</strong><small>Request inspector</small></button>',
    '<button class="jarvis-launch-card jarvis-tool-link" type="button" data-tool-action="toolbox"><span>{ }</span><strong>Dev toolbox</strong><small>Format and decode</small></button>',
    '<button class="jarvis-launch-card jarvis-tool-link" type="button" data-tool-action="snippets"><span>⌘</span><strong>Snippet vault</strong><small>Saved code</small></button>',
    '<button class="jarvis-launch-card jarvis-tool-link" type="button" data-tool-action="sandbox"><span>◫</span><strong>HTML sandbox</strong><small>Live page preview</small></button>',
    '<button class="jarvis-launch-card jarvis-tool-link" type="button" data-tool-action="markdown"><span>¶</span><strong>Markdown editor</strong><small>Write and preview</small></button>',
    '<button class="jarvis-launch-card jarvis-tool-link" type="button" data-tool-action="academy"><span>⌁</span><strong>Code Academy</strong><small>Guided learning</small></button>',
    '<button class="jarvis-launch-card jarvis-tool-link" type="button" data-tool-action="contrast"><span>◐</span><strong>Contrast check</strong><small>Accessible colors</small></button>',
    '</div><div class="jarvis-hub-foot"><span>VERTICAL DOCK / SWITCH SPACES</span><span>SWIPE LEFT OR RIGHT →</span></div></div></section>',
    '<section class="jarvis-panel jarvis-panel-memory" data-jarvis-panel="memory"><div class="jarvis-panel-scroll">',
    '<div class="jarvis-panel-eyebrow">02 / ADAPTIVE PROFILE</div><div class="jarvis-panel-heading"><div><h2>Personalization</h2><p>Jarvis can learn your workflow without keeping your messages.</p></div><span class="jarvis-private-pill">DEVICE ONLY</span></div>',
    '<div class="jarvis-memory-hero"><div class="jarvis-memory-symbol">◎</div><div><div class="jarvis-micro-label">LOCAL LEARNING</div><h3>Your workflow, not your private content.</h3><p>Only broad task categories, selected modes and tool-use counts are saved in this browser. Prompts and message contents are not added to this profile.</p></div></div>',
    '<div class="jarvis-setting-row"><div><strong>Adaptive learning</strong><small>Remember broad usage patterns on this device.</small></div><label class="jarvis-switch"><input id="jarvisLearningToggle" type="checkbox" checked><span></span></label></div>',
    '<div class="jarvis-setting-row"><div><strong>Response style</strong><small>Choose how Jarvis should format its answers.</small></div><select id="jarvisResponseStyle" class="jarvis-select"><option value="balanced">Balanced</option><option value="concise">Concise</option><option value="detailed">Detailed</option></select></div>',
    '<div class="jarvis-memory-list"><div class="jarvis-micro-label">WHAT IT HAS LEARNED</div><div id="jarvisLearningSummary" class="jarvis-learning-summary">No patterns recorded yet.</div></div>',
    '<div class="jarvis-privacy-actions"><button class="jarvis-outline-button" id="jarvisClearLearning" type="button">CLEAR LEARNED PATTERNS</button><span>Saved usage counters stay on this device.</span></div></div></section>',
    '<section class="jarvis-panel jarvis-panel-signals" data-jarvis-panel="signals"><div class="jarvis-panel-scroll">',
    '<div class="jarvis-panel-eyebrow">03 / WORKFLOW TELEMETRY</div><div class="jarvis-panel-heading"><div><h2>Activity signals</h2><p>A lightweight view of how you use this workspace.</p></div><span class="jarvis-live-pill"><i></i> LOCAL</span></div>',
    '<div class="jarvis-signal-card"><div class="jarvis-micro-label">MOST USED WORKFLOW</div><h3 id="jarvisMostUsed">Waiting for activity</h3><p id="jarvisMostUsedHint">As you work, broad categories will appear here.</p><div id="jarvisSignalBars" class="jarvis-signal-bars"></div></div>',
    '<div class="jarvis-section-row"><div><div class="jarvis-micro-label">RECENT PATTERNS</div><h3>What you have been doing</h3></div><span class="jarvis-subtle">NO PROMPT LOG</span></div>',
    '<div id="jarvisRecentPatterns" class="jarvis-recent-patterns"><div class="jarvis-empty-state">No activity recorded yet.</div></div>',
    '<div class="jarvis-signal-note"><span>◈</span><p>Signals are summarized locally. This panel never displays or stores the text of your prompts.</p></div></div></section>',
    '</div></div>'  ].join("");
  workspace.appendChild(jarvis);

  const picker = document.createElement("div");
  picker.className = "mode-picker";
  picker.id = "workspaceModePicker";
  picker.setAttribute("role", "dialog");
  picker.setAttribute("aria-modal", "true");
  picker.innerHTML = '<div class="mode-picker-inner"><div class="mode-picker-kicker">DEV.BLUEPRINT // SELECT YOUR INTERFACE</div><h1 class="mode-picker-title">Choose your <span>workspace.</span></h1><p class="mode-picker-sub">Open your developer dashboard or use the compact Jarvis prompt workspace.</p><div class="mode-picker-cards"><button class="mode-choice" type="button" data-start-mode="standard"><span class="mode-choice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5M7 14h4M7 17h7"/></svg></span><strong>Standard workspace</strong><small>Dashboard, GitHub tracking, API Lab, developer tools and coding academy.</small></button><button class="mode-choice" type="button" data-start-mode="jarvis"><span class="mode-choice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m12 2 8 4.5v11L12 22l-8-4.5v-11zM12 6v12M7 8.8l10 6.4M17 8.8 7 15.2"/></svg></span><strong>JARVIS</strong><small>One prompt bar, one chat, three modes and direct access to existing tools.</small></button></div><div class="mode-picker-foot"><span>BLUEPRINT SYSTEMS / BROWSER WORKSPACE</span><span>SWITCH AT ANY TIME</span></div></div>';
  document.body.appendChild(picker);

  const modal = document.createElement("div");
  modal.className = "jarvis-modal";
  modal.hidden = true;
  modal.innerHTML = '<form class="jarvis-modal-card" id="jarvisConnectForm"><h2>Connect Google AI Studio</h2><p>Paste a Gemini API key from Google AI Studio. The key stays in this page memory and is not written to local storage.</p><label class="jarvis-key-label" for="jarvisKey">GEMINI API KEY</label><input class="jarvis-key-input" id="jarvisKey" type="password" autocomplete="off" spellcheck="false" placeholder="Paste your API key" required><label class="jarvis-key-label" for="jarvisModel">TEXT MODEL</label><input class="jarvis-key-input" id="jarvisModel" type="text" value="gemini-3.5-flash-lite" autocomplete="off" spellcheck="false"><p class="jarvis-modal-note">This is a static website, so the key is visible to the browser while requests run. Do not use a key with billing enabled on a public site. AI Studio free-tier models still have rate limits.</p><div class="jarvis-modal-actions"><a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">GET API KEY ↗</a><button type="button" id="jarvisCancelConnect">CANCEL</button><button class="primary" type="submit">CONNECT</button></div></form>';
  document.body.appendChild(modal);

  const input = $("#jarvisInput"), messages = $("#jarvisMessages"), connectButton = $("#jarvisConnect");
  const statusLabel = $("#jarvisStatus"), usageLabel = $("#jarvisUsage"), toolsPop = $("#jarvisToolsPop"), toolsToggle = $("#jarvisToolsToggle");
  const modeHelp = $("#jarvisModeHelp"), fileInput = $("#jarvisFile"), attachment = $("#jarvisAttachment");
  let apiKey = "", modelName = "gemini-3.5-flash-lite", currentMode = "chat", busy = false, pendingImage = null, recognition = null;
  let requestCount = 0, tokenCount = 0, speechReplies = false;
  const history = [], apiHistory = [], historyKey = "devblueprint_jarvis_history_v2";
  const learningKey = "devblueprint_jarvis_learning_v1";
  const emptyLearningProfile = () => ({ enabled: true, responseStyle: "balanced", lastMode: "chat", categories: {}, modes: {}, features: {}, recent: [] });
  function loadLearningProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(learningKey) || "null");
      if (!saved || typeof saved !== "object") return emptyLearningProfile();
      const base = emptyLearningProfile();
      ["categories","modes","features"].forEach(key => {
        if (saved[key] && typeof saved[key] === "object" && !Array.isArray(saved[key])) Object.keys(saved[key]).slice(0,20).forEach(name => {
          const count = Number(saved[key][name]);
          if (/^[a-z-]{1,32}$/.test(name) && Number.isFinite(count) && count > 0) base[key][name] = Math.min(9999,Math.floor(count));
        });
      });
      base.enabled = saved.enabled !== false;
      base.responseStyle = ["balanced","concise","detailed"].includes(saved.responseStyle) ? saved.responseStyle : "balanced";
      base.lastMode = ["chat","image","create"].includes(saved.lastMode) ? saved.lastMode : "chat";
      base.recent = Array.isArray(saved.recent) ? saved.recent.filter(x => /^[a-z-]{1,32}$/.test(x)).slice(0,8) : [];
      return base;
    } catch (e) { return emptyLearningProfile(); }
  }
  const learningProfile = loadLearningProfile();
  let lastDetectedIntent = "general", localActionCount = 0;
  const intentNames = { coding:"Development", writing:"Writing", design:"Design", learning:"Learning", research:"Research", planning:"Planning", images:"Image search", workspace:"Workspace tools", general:"General" };
  function detectIntent(value) {
    const t = String(value || "").toLowerCase();
    if (/\b(image|images|photo|photos|picture|pictures|wallpaper|visual reference)\b/.test(t) && /\b(find|search|show|look|browse)\b/.test(t)) return "images";
    if (/\b(css|html|javascript|typescript|swift|python|luau|react|next\.js|api|bug|debug|compiler|code|coding|function|component|website|app|build|deploy|git|github|repository|error|script)\b/.test(t)) return "coding";
    if (/\b(design|layout|interface|ui|ux|animation|motion|prototype|visual|style|theme)\b/.test(t)) return "design";
    if (/\b(write|rewrite|draft|email|memo|story|description|document|copy|caption)\b/.test(t)) return "writing";
    if (/\b(learn|teach|explain|lesson|study|practice|quiz|understand|how does|what is)\b/.test(t)) return "learning";
    if (/\b(research|compare|sources|evidence|latest|investigate|analyze|analysis)\b/.test(t)) return "research";
    if (/\b(plan|roadmap|schedule|organize|prioritize|workflow|steps|strategy)\b/.test(t)) return "planning";
    if (/\b(open|show|launch|go to|switch|settings|toolbox|scratchpad|tracker|academy)\b/.test(t)) return "workspace";
    return "general";
  }
  function saveLearningProfile() { try { localStorage.setItem(learningKey,JSON.stringify(learningProfile)); } catch (e) {} }
  function topLearningCategory() { return Object.entries(learningProfile.categories).sort((a,b)=>b[1]-a[1])[0] || null; }
  function renderLearningPanels() {
    const toggle = $("#jarvisLearningToggle"), styleSelect = $("#jarvisResponseStyle");
    if (toggle) toggle.checked = learningProfile.enabled;
    if (styleSelect) styleSelect.value = learningProfile.responseStyle;
    const total = Object.values(learningProfile.categories).reduce((a,b)=>a+b,0);
    const featureTotal = Object.values(learningProfile.features).reduce((a,b)=>a+b,0), top = topLearningCategory();
    const summary = $("#jarvisLearningSummary");
    if (summary) summary.textContent = !learningProfile.enabled ? "Learning is paused. No new patterns will be saved." : total
      ? "Most frequent: " + intentNames[top[0]] + " (" + top[1] + ") · " + total + " task signals · " + featureTotal + " tool launches. No prompt text stored."
      : "No patterns recorded yet. Use Jarvis normally and broad workflow categories will appear here.";
    const hubSignals = $("#jarvisHubSignals"); if (hubSignals) hubSignals.textContent = learningProfile.enabled ? String(total) : "OFF";
    const recent = $("#jarvisRecentPatterns");
    if (recent) recent.innerHTML = learningProfile.enabled && learningProfile.recent.length
      ? learningProfile.recent.map(name => '<div class="jarvis-pattern-chip">' + (intentNames[name] || "Workspace") + '</div>').join("")
      : '<div class="jarvis-empty-state">' + (learningProfile.enabled ? "No activity recorded yet." : "Learning is paused.") + '</div>';
    const most = $("#jarvisMostUsed"), hint = $("#jarvisMostUsedHint");
    if (most) most.textContent = top ? intentNames[top[0]] : "Waiting for activity";
    if (hint) hint.textContent = top ? top[1] + " signals recorded on this device." : "As you work, broad categories will appear here.";
    const bars = $("#jarvisSignalBars");
    if (bars) {
      const ranked = Object.entries(learningProfile.categories).sort((a,b)=>b[1]-a[1]).slice(0,7), max = Math.max(1,...ranked.map(x=>x[1]));
      bars.innerHTML = ranked.length ? ranked.map(([name,count]) => '<div class="jarvis-signal-bar"><i style="--bar-height:' + Math.max(5,Math.round(count/max*100)) + '%"></i><span>' + (intentNames[name] || name) + '</span></div>').join("") : '<div class="jarvis-empty-state">Signals will appear after you start using Jarvis.</div>';
    }
    const orderMap = {
      coding:["toolbox","github","api","sandbox","snippets","tasks","academy","markdown","contrast"],
      design:["sandbox","contrast","markdown","snippets","toolbox","api","github","academy","tasks"],
      writing:["markdown","snippets","tasks","academy","toolbox","github","api","contrast","sandbox"],
      learning:["academy","tasks","markdown","toolbox","github","api","snippets","sandbox","contrast"],
      planning:["tasks","github","api","toolbox","markdown","academy","snippets","sandbox","contrast"],
      research:["api","github","toolbox","markdown","tasks","academy","snippets","sandbox","contrast"],
      images:["sandbox","markdown","snippets","contrast","toolbox","api","github","tasks","academy"],
      workspace:["tasks","github","api","toolbox","snippets","sandbox","markdown","academy","contrast"],
      general:["tasks","toolbox","github","api","sandbox","snippets","markdown","academy","contrast"]
    };
    const launchOrder = orderMap[lastDetectedIntent] || orderMap.general;
    $$(".jarvis-launch-card").forEach(card => {
      const position = launchOrder.indexOf(card.dataset.toolAction);
      card.style.order = String(position < 0 ? 99 : position);
    });
    const hubReq = $("#jarvisHubRequests"); if (hubReq) hubReq.textContent = String(requestCount);
    const hubLocal = $("#jarvisHubLocal"); if (hubLocal) hubLocal.textContent = String(localActionCount);
  }
  function recordLearning(intent, mode) {
    lastDetectedIntent = intent || "general";
    const pill = $("#jarvisIntentPill"), context = $("#jarvisAutoContext"), hint = $("#jarvisAutoContextHint");
    if (pill) pill.textContent = "AUTO / " + (intentNames[lastDetectedIntent] || "GENERAL").toUpperCase();
    if (context) context.textContent = intentNames[lastDetectedIntent] || "General workspace";
    if (hint) hint.textContent = "Context detected locally. Suggestions adapt without storing your message.";
    if (learningProfile.enabled) {
      learningProfile.categories[lastDetectedIntent] = (learningProfile.categories[lastDetectedIntent] || 0) + 1;
      learningProfile.modes[mode] = (learningProfile.modes[mode] || 0) + 1;
      learningProfile.recent.unshift(lastDetectedIntent); learningProfile.recent = learningProfile.recent.slice(0,8);
      saveLearningProfile();
    }
    renderLearningPanels();
  }
  function recordFeature(name) {
    localActionCount++;
    if (learningProfile.enabled) { learningProfile.features[name] = (learningProfile.features[name] || 0) + 1; saveLearningProfile(); }
    renderLearningPanels();
  }

  const jarvisDeck = $("#jarvisDeck");
  let jarvisScrollTimer = 0;
  function setActiveJarvisPanel(name) {
    $$(".jarvis-rail-button").forEach(button => {
      const active = button.dataset.jarvisDestination === name;
      button.classList.toggle("active",active); button.setAttribute("aria-current",active ? "page" : "false");
    });
  }
  function navigateJarvisPanel(name) {
    const panel = $('.jarvis-panel[data-jarvis-panel="' + name + '"]',jarvisDeck);
    if (!panel || !jarvisDeck) return;
    jarvisDeck.classList.add("is-shifting");
    const deckRect = jarvisDeck.getBoundingClientRect(), panelRect = panel.getBoundingClientRect();
    jarvisDeck.scrollTo({ left: jarvisDeck.scrollLeft + panelRect.left - deckRect.left, behavior: "smooth" });
    setActiveJarvisPanel(name);
    window.setTimeout(() => jarvisDeck.classList.remove("is-shifting"),430);
  }
  $$(".jarvis-rail-button").forEach(button => button.addEventListener("click",() => navigateJarvisPanel(button.dataset.jarvisDestination)));
  if (jarvisDeck) {
    jarvisDeck.addEventListener("scroll",function(){
      jarvisDeck.classList.add("is-shifting"); window.clearTimeout(jarvisScrollTimer);
      jarvisScrollTimer = window.setTimeout(function(){
        jarvisDeck.classList.remove("is-shifting");
        const panels = $$(".jarvis-panel",jarvisDeck), deckRect = jarvisDeck.getBoundingClientRect(), center = deckRect.left + deckRect.width * .5;
        let closest = panels[0], distance = Infinity;
        panels.forEach(panel => {
          const panelRect = panel.getBoundingClientRect();
          const nextDistance = Math.abs(center - (panelRect.left + panelRect.width * .5));
          if (nextDistance < distance) { distance = nextDistance; closest = panel; }
        });
        if (closest) setActiveJarvisPanel(closest.dataset.jarvisPanel);
      },150);
    },{passive:true});
    jarvisDeck.addEventListener("wheel",function(e){
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || e.target.closest(".jarvis-messages,textarea,input,select,button,a,[data-vertical-scroll]")) return;
      e.preventDefault(); jarvisDeck.scrollLeft += e.deltaY;
    },{passive:false});
    jarvisDeck.addEventListener("keydown",function(e){
      if (!["ArrowLeft","ArrowRight"].includes(e.key) || e.target.matches("input,textarea,select,button")) return;
      e.preventDefault(); const names = ["chat","hub","memory","signals"], active = $(".jarvis-rail-button.active"), current = Math.max(0,names.indexOf(active && active.dataset.jarvisDestination)); navigateJarvisPanel(names[Math.max(0,Math.min(names.length-1,current + (e.key === "ArrowRight" ? 1 : -1)))]);
    });
  }
  const learningToggle = $("#jarvisLearningToggle"), responseStyle = $("#jarvisResponseStyle");
  if (learningToggle) learningToggle.addEventListener("change",function(){ learningProfile.enabled = learningToggle.checked; saveLearningProfile(); renderLearningPanels(); });
  if (responseStyle) responseStyle.addEventListener("change",function(){ learningProfile.responseStyle = ["balanced","concise","detailed"].includes(responseStyle.value) ? responseStyle.value : "balanced"; saveLearningProfile(); });
  const clearLearningButton = $("#jarvisClearLearning");
  if (clearLearningButton) clearLearningButton.addEventListener("click",function(){
    const enabled = learningProfile.enabled, style = learningProfile.responseStyle;
    Object.assign(learningProfile,emptyLearningProfile(),{enabled,responseStyle:style}); saveLearningProfile(); renderLearningPanels();
  });
  renderLearningPanels();

  function saveHistory() {
    try { localStorage.setItem(historyKey, JSON.stringify(history.slice(-30))); } catch (e) {}
  }
  function appendMessage(role, text, typing) {
    const el = document.createElement("article");
    el.className = "jarvis-message " + role;
    if (typing) {
      el.innerHTML = '<div class="jarvis-message-meta">JARVIS / THINKING</div><div class="jarvis-typing"><i></i><i></i><i></i></div>';
    } else {
      const meta = document.createElement("div"), body = document.createElement("div");
      meta.className = "jarvis-message-meta"; meta.textContent = role === "user" ? "YOU" : "JARVIS";
      body.className = "jarvis-message-body"; body.textContent = String(text);
      el.append(meta, body);
      if (role === "assistant") {
        const actions = document.createElement("div");
        actions.className = "jarvis-message-tools";
        actions.innerHTML = '<button type="button" data-message-copy>COPY</button><button type="button" data-message-speak>READ ALOUD</button>';
        el.appendChild(actions);
      }
      history.push({ role: role, text: String(text) }); saveHistory();
    }
    messages.appendChild(el); messages.scrollTop = messages.scrollHeight; return el;
  }
  function renderHistory() {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(historyKey) || "[]"); } catch (e) {}
    if (!Array.isArray(saved)) return;
    saved.slice(-20).forEach(function (item) {
      if (!item || (item.role !== "user" && item.role !== "assistant") || typeof item.text !== "string") return;
      appendMessage(item.role, item.text, false);
      apiHistory.push({ type: item.role === "assistant" ? "model_output" : "user_input", content: [{ type: "text", text: item.text }] });
    });
    if (apiHistory.length > 24) apiHistory.splice(0,apiHistory.length - 24);
  }
  function updateUsage() { usageLabel.textContent = requestCount + " AI requests · " + tokenCount.toLocaleString() + " tokens"; }
  function connected(on) {
    statusLabel.textContent = on ? "GEMINI CONNECTED" : "LOCAL MODE READY";
    connectButton.textContent = on ? "DISCONNECT AI" : "CONNECT AI";
    $("#jarvisProviderHint").textContent = on ? modelName + " · LOCAL COMMANDS FIRST" : "LOCAL TOOLS FIRST · GEMINI OPTIONAL";
  }

  function setMode(mode) {
    currentMode = mode; learningProfile.lastMode = mode; saveLearningProfile();
    $$(".jarvis-mode").forEach(function (button) {
      const active = button.dataset.jarvisMode === mode;
      button.classList.toggle("active", active); button.setAttribute("aria-selected", String(active));
    });
    if (mode === "image") {
      $("#jarvisPanelTitle").textContent = "IMAGE // SEARCH";
      $("#jarvisPanelSubtitle").textContent = "Find public image references without using Gemini tokens.";
      input.placeholder = "Search images…"; modeHelp.textContent = "IMAGE SEARCH · NO AI TOKENS";
      $("#jarvisComposerHint").textContent = "SEARCH PUBLIC IMAGE REFERENCES";
    } else if (mode === "create") {
      $("#jarvisPanelTitle").textContent = "CREATE // BUILD MODE";
      $("#jarvisPanelSubtitle").textContent = "Create code, documents, prompts and structured plans.";
      input.placeholder = "Describe what you want to create…"; modeHelp.textContent = "CREATE MODE · GEMINI TEXT";
      $("#jarvisComposerHint").textContent = "DESCRIBE THE DELIVERABLE YOU WANT";
    } else {
      $("#jarvisPanelTitle").textContent = "CHAT // READY";
      $("#jarvisPanelSubtitle").textContent = "Ask something, or use a local command.";
      input.placeholder = "Message Jarvis…"; modeHelp.textContent = "CHAT · LOCAL COMMANDS RUN FIRST";
      $("#jarvisComposerHint").textContent = "ENTER TO SEND · SHIFT + ENTER FOR A NEW LINE";
    }
    input.focus({ preventScroll: true });
  }

  function chooseMode(next) {
    const selected = next === "jarvis" ? "jarvis" : "standard";
    picker.hidden = true;
    picker.setAttribute("aria-hidden","true");
    if (selected === "jarvis") {
      dashboard.hidden = true; dashboard.style.setProperty("display","none","important");
      if (academy) academy.hidden = true;
      jarvis.hidden = false; document.body.classList.add("jarvis-active"); document.body.classList.remove("sidebar-open"); setSidebarOpen(false);
      window.requestAnimationFrame(() => { jarvisDeck && jarvisDeck.scrollTo({left:0,behavior:"instant"}); input.focus({ preventScroll:true }); });
    } else {
      jarvis.hidden = true; document.body.classList.remove("jarvis-active");
      dashboard.hidden = false; dashboard.style.removeProperty("display");
      if (academy) academy.hidden = true;
      setSidebarOpen(false);
    }
    try { localStorage.setItem("bp26_last_mode",selected); } catch (e) {}
  }
  const launchJarvis = document.createElement("button");
  launchJarvis.type = "button"; launchJarvis.className = "side-link jarvis-launch-link";
  launchJarvis.innerHTML = '<span class="side-icon"><svg viewBox="0 0 24 24"><path d="m12 2 8 4.5v11L12 22l-8-4.5v-11zM12 6v12"/></svg></span><span class="side-link-copy"><strong>JARVIS</strong><small>Open prompt workspace</small></span><span class="side-active-dot"></span>';
  launchJarvis.addEventListener("click", function () { setSidebarOpen(false); chooseMode("jarvis"); });
  const sidebarInsert = sidebar && $(".sidebar-progress", sidebar);
  if (sidebarInsert) sidebar.insertBefore(launchJarvis, sidebarInsert); else if (sidebar) sidebar.appendChild(launchJarvis);

  picker.querySelectorAll("[data-start-mode]").forEach(function (button) {
    button.addEventListener("click",function (e) { e.preventDefault(); e.stopPropagation(); chooseMode(button.dataset.startMode); });
    button.addEventListener("pointerup",function (e) { if (e.pointerType === "touch") { e.preventDefault(); chooseMode(button.dataset.startMode); } });
  });
  picker.addEventListener("click",function (e) {
    const button = e.target.closest && e.target.closest("[data-start-mode]");
    if (button) { e.preventDefault(); e.stopPropagation(); chooseMode(button.dataset.startMode); }
  },true);
  $("#jarvisSwitchMode").addEventListener("click",function () {
    jarvis.hidden = true; document.body.classList.remove("jarvis-active");
    dashboard.hidden = false; dashboard.style.removeProperty("display");
    picker.hidden = false; picker.setAttribute("aria-hidden","false");
    const firstChoice = picker.querySelector('[data-start-mode="standard"]');
    if (firstChoice) firstChoice.focus({preventScroll:true});
  });
  toolsToggle.addEventListener("click", function () {
    const open = toolsPop.classList.toggle("open"); toolsToggle.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", function (e) {
    if (!toolsPop.contains(e.target) && !toolsToggle.contains(e.target)) {
      toolsPop.classList.remove("open"); toolsToggle.setAttribute("aria-expanded", "false");
    }
  });
  $$(".jarvis-mode").forEach(function (button) { button.addEventListener("click", function () { setMode(button.dataset.jarvisMode); }); });
  $$(".jarvis-suggestion").forEach(function (button) {
    button.addEventListener("click", function () { input.value = button.dataset.prompt || ""; input.focus(); sendMessage(input.value); });
  });

  function calculate(source) {
    const compact = source.replace(/\s+/g, ""), tokens = compact.match(/\d+(?:\.\d+)?|[()+\-*/%^]/g);
    if (!tokens || tokens.join("") !== compact) throw new Error("Use numbers and +, -, *, /, %, ^ or parentheses.");
    let pos = 0;
    function primary() {
      const token = tokens[pos++];
      if (token === "(") { const value = add(); if (tokens[pos++] !== ")") throw new Error("Missing closing parenthesis."); return value; }
      if (token === "+") return primary();
      if (token === "-") return -primary();
      const value = Number(token); if (!Number.isFinite(value)) throw new Error("Invalid number."); return value;
    }
    function power() { let v = primary(); if (tokens[pos] === "^") { pos++; v = Math.pow(v, power()); } return v; }
    function multiply() {
      let v = power();
      while (["*", "/", "%"].indexOf(tokens[pos]) !== -1) {
        const op = tokens[pos++], right = power();
        if ((op === "/" || op === "%") && right === 0) throw new Error("Cannot divide by zero.");
        v = op === "*" ? v * right : op === "/" ? v / right : v % right;
      }
      return v;
    }
    function add() { let v = multiply(); while (tokens[pos] === "+" || tokens[pos] === "-") { const op = tokens[pos++], r = multiply(); v = op === "+" ? v + r : v - r; } return v; }
    const result = add(); if (pos !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid expression."); return result;
  }
  function readTodos() {
    const starter = [{ text: "Verify server tick optimization", done: false }, { text: "Push latest UI layout assets", done: true }];
    try {
      const raw = localStorage.getItem("bp26_todos");
      if (raw === null) return starter;
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : starter;
    } catch (e) { return starter; }
  }
  function showTasks() {
    const tasks = readTodos();
    if (!tasks.length) return "Your scratchpad is empty. Use “add task: …” to create one. This runs locally.";
    return "YOUR SCRATCHPAD · " + tasks.filter(function (task) { return !task.done; }).length + " open\n\n" +
      tasks.map(function (task, index) { return (index + 1) + ". " + (task.done ? "[done] " : "[ ] ") + String(task.text || ""); }).join("\n");
  }
  function addTask(text) {
    const value = text.trim(); if (!value) return "Add the task after “add task:”.";
    const todoInput = $("#todoInput"), addButton = $("#todoAddBtn");
    if (todoInput && addButton) { todoInput.value = value; addButton.click(); }
    else { const tasks = readTodos(); tasks.unshift({ text: value, done: false }); try { localStorage.setItem("bp26_todos", JSON.stringify(tasks)); } catch (e) {} }
    return "Added to your scratchpad: " + value + "\nNo Gemini request was made.";
  }
  function goFeature(selector, label, full) {
    chooseMode("standard"); setSidebarOpen(false);
    if (full) { const fullLink = $('.mode-link[data-mode="full"]'); if (fullLink) fullLink.click(); }
    window.setTimeout(function () {
      const target = $(selector); if (!target) return;
      const card = target.closest("article.card") || target.closest(".card") || target;
      card.scrollIntoView({ behavior: "smooth", block: "center" }); target.focus({ preventScroll: true });
    }, 120);
    return "Opened " + label + " in the Standard workspace. Handled locally.";
  }
  function openAcademy() {
    chooseMode("standard"); const link = $("[data-open='academy']");
    if (link) link.click(); else if (academy) { dashboard.hidden = true; academy.hidden = false; }
    return "Opened Code Academy. No Gemini request was made.";
  }
  function decodeJwt(token) {
    const bits = token.split("."); if (bits.length < 2) throw new Error("That does not look like a JWT.");
    const raw = bits[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = raw + "===".slice((raw.length + 3) % 4);
    const bin = atob(padded), bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return JSON.stringify(JSON.parse(new TextDecoder().decode(bytes)), null, 2);
  }
  function localCommand(raw) {
    const text = raw.trim(), low = text.toLowerCase();
    if (/^(help|commands|what can you do|what tools are available|show available tools)\??$/.test(low))
      return "BUILT-IN COMMANDS · NO AI TOKENS\n\n“open settings”, “open API Lab”, “open toolbox”, “open academy”\n“open GitHub tracker”, “open snippet vault”, “open HTML sandbox”\n“show my tasks” or “add task: finish the UI”\n“time” / “date” or “calculate 12 * (8 + 2)”\n“format JSON: {…}”, “decode JWT: …”, “inspect URL: …”\nUse Image mode to search public image references without Gemini.\n\nGemini is only used for requests that need an AI response.";
    if (/^(time|what time is it|current time|date|what is the date|today|what day is it)\??$/.test(low))
      return new Intl.DateTimeFormat(undefined, { weekday:"long",year:"numeric",month:"long",day:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit" }).format(new Date()) + "\nDevice local time · zero AI tokens.";
    if (/^(show|list|view|open)( my)? (tasks|scratchpad|to-do list|todo list)\??$/.test(low)) return showTasks();
    let m = text.match(/^(?:add|create|remember)\s+(?:a\s+)?task\s*[:\-]\s*(.+)$/i) || text.match(/^add task\s+(.+)$/i);
    if (m) return addTask(m[1]);
    if (/^(open|go to|show) (settings|workspace settings)$/i.test(text)) { window.location.href = "settings.html"; return "Opening settings."; }
    if (/^(open|go to|switch to) (dashboard|standard workspace|workspace)$/i.test(text)) { chooseMode("standard"); return "Switched to the Standard workspace. Zero AI tokens."; }
    if (/^(open|go to|show) (academy|code academy|learning|learn to code)$/i.test(text)) return openAcademy();
    if (/^(open|go to) (github|github.com)$/i.test(text)) { window.open("https://github.com","_blank","noopener,noreferrer"); return "Opened GitHub. Zero AI tokens."; }
    if (/^(open|go to|show) (scratchpad|tasks|to-do list)$/i.test(text)) return goFeature("#todoInput","Scratchpad",false);
    if (/^(open|go to|show) (github tracker|project tracker|repositories)$/i.test(text)) return goFeature("#githubRepoInput","GitHub Project Tracker",false);
    if (/^(open|go to|show) (api lab|api tester)$/i.test(text)) return goFeature("#apiUrl","API Lab",true);
    if (/^(open|go to|show) (developer toolbox|toolbox|json formatter)$/i.test(text)) return goFeature("#jsonToolInput","Developer Toolbox",true);
    if (/^(open|go to|show) (markdown editor|markdown preview)$/i.test(text)) return goFeature("#markdownInput","Markdown editor",true);
    if (/^(open|go to|show) (regex tester|regex)$/i.test(text)) return goFeature("#regexPattern","Regex tester",true);
    if (/^(open|go to|show) (snippet vault|snippets)$/i.test(text)) return goFeature("#snippetName","Snippet Vault",true);
    if (/^(open|go to|show) (html sandbox|html preview|css sandbox)$/i.test(text)) return goFeature("#playgroundCode","HTML / CSS Sandbox",true);
    if (/^(open|go to|show) (color contrast|contrast checker)$/i.test(text)) return goFeature("#contrastForeground","Color Contrast checker",true);
    if (/^(open|show) (quick launchers|launchers)$/i.test(text)) return goFeature("#launchGrid","Quick Launchers",false);
    if (/^(show|open) tools$/.test(low)) { toolsPop.classList.add("open"); toolsToggle.setAttribute("aria-expanded","true"); return "Opened the workspace shortcuts menu. These actions open existing features directly."; }
    m = text.match(/^(?:calculate|calc|solve)\s*[: ]\s*(.+)$/i) || text.match(/^what is\s+([\d\s()+\-*/%^.]+)\??$/i);
    if (m) { try { return m[1] + " = " + calculate(m[1]) + "\nCalculated locally. Zero AI tokens."; } catch (error) { return "Calculator: " + error.message; } }
    m = text.match(/^(?:format|pretty|beautify)\s+json\s*[:\n]?\s*([\[{][\s\S]*)$/i) || text.match(/^json\s*:\s*([\[{][\s\S]*)$/i);
    if (m) { try { return JSON.stringify(JSON.parse(m[1]),null,2) + "\n\nFormatted locally. Zero AI tokens."; } catch (error) { return "JSON parse error: " + error.message; } }
    m = text.match(/^(?:decode|inspect)\s+jwt\s*[: ]\s*(\S+)$/i);
    if (m) { try { return decodeJwt(m[1]) + "\n\nDecoded locally; signature not verified. Zero AI tokens."; } catch (error) { return "JWT error: " + error.message; } }
    m = text.match(/^(?:inspect|parse)\s+url\s*[: ]\s*(https?:\/\/\S+)$/i);
    if (m) { try { const u = new URL(m[1]); return "URL INSPECTOR\nOrigin: " + u.origin + "\nPath: " + u.pathname + "\nQuery: " + (u.search || "none") + "\nHash: " + (u.hash || "none") + "\n\nInspected locally. Zero AI tokens."; } catch (error) { return "That URL is not valid."; } }
    m = text.match(/^uppercase\s*[: ]\s*([\s\S]+)$/i); if (m) return m[1].toLocaleUpperCase() + "\n\nConverted locally. Zero AI tokens.";
    m = text.match(/^lowercase\s*[: ]\s*([\s\S]+)$/i); if (m) return m[1].toLocaleLowerCase() + "\n\nConverted locally. Zero AI tokens.";
    m = text.match(/^(?:count words|word count)\s*[: ]\s*([\s\S]+)$/i);
    if (m) { const words = m[1].trim().split(/\s+/).filter(Boolean); return words.length + " words · " + m[1].length + " characters\nCounted locally. Zero AI tokens."; }
    return null;
  }

  async function searchImages(query) {
    const q = query.trim();
    if (!q) { appendMessage("assistant","Enter a subject to search for public images."); return; }
    const loading = document.createElement("div"); loading.className = "jarvis-image-empty"; loading.textContent = "Searching public image references…";
    messages.appendChild(loading); messages.scrollTop = messages.scrollHeight;
    try {
      const url = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=" + encodeURIComponent(q) + "&gsrnamespace=6&gsrlimit=9&prop=imageinfo&iiprop=url&iiurlwidth=720&format=json&origin=*";
      const response = await fetch(url); if (!response.ok) throw new Error("Image search unavailable (HTTP " + response.status + ").");
      const data = await response.json();
      const pages = Object.values((data.query && data.query.pages) || {}).filter(p => p.imageinfo && p.imageinfo[0] && (p.imageinfo[0].thumburl || p.imageinfo[0].url));
      loading.remove();
      if (!pages.length) { appendMessage("assistant","No matching public images were found. Try another search phrase."); return; }
      appendMessage("assistant","Found " + pages.length + " public image references for “" + q + "”. Open an image to view its source and licensing details.");
      const grid = document.createElement("div"); grid.className = "jarvis-image-grid";
      pages.slice(0,9).forEach(function (page) {
        const info = page.imageinfo[0], link = document.createElement("a"), img = document.createElement("img"), caption = document.createElement("span");
        link.className = "jarvis-image-result"; link.href = info.descriptionurl || info.url; link.target = "_blank"; link.rel = "noopener noreferrer";
        img.src = info.thumburl || info.url; img.loading = "lazy"; img.referrerPolicy = "no-referrer"; img.alt = String(page.title || "Image").replace(/^File:/,"");
        caption.textContent = img.alt; link.append(img,caption); grid.appendChild(link);
      });
      messages.appendChild(grid); messages.scrollTop = messages.scrollHeight;
    } catch (error) { loading.textContent = error.message; }
  }

  function speak(text) { if (!window.speechSynthesis || !text) return; window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.rate = 1; window.speechSynthesis.speak(utterance); }
  function startVoice() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { appendMessage("assistant","Voice input is not supported in this browser. You can still type in the prompt bar."); return; }
    if (recognition) { try { recognition.stop(); } catch (e) {} recognition = null; return; }
    recognition = new Recognition(); recognition.lang = navigator.language || "en-US"; recognition.interimResults = false;
    recognition.onstart = function () { statusLabel.textContent = "LISTENING"; };
    recognition.onresult = function (event) { const words = event.results && event.results[0] && event.results[0][0] && event.results[0][0].transcript; if (words) { input.value = words; sendMessage(words); } };
    recognition.onerror = function (event) { statusLabel.textContent = "VOICE ERROR"; appendMessage("assistant","Voice input failed: " + event.error); };
    recognition.onend = function () { recognition = null; statusLabel.textContent = apiKey ? "GEMINI CONNECTED" : "LOCAL MODE READY"; };
    try { recognition.start(); } catch (e) { appendMessage("assistant","Could not start the microphone. Check this website microphone permission."); }
  }

  async function sendToGemini(text) {
    const styleInstruction = learningProfile.responseStyle === "concise" ? "Prefer compact, direct answers." : learningProfile.responseStyle === "detailed" ? "Give thorough, structured answers when useful." : "Use a balanced level of detail.";
    const modePrompt = "LOCAL TASK CONTEXT: " + (intentNames[lastDetectedIntent] || "General") + ". " + styleInstruction + "\\n\\n" +
      (currentMode === "create" ? "CREATE MODE: Produce the requested deliverable directly. Prefer complete, copy-ready output.\\n\\n" : "CHAT MODE: Answer the user directly.\\n\\n") + text;
    const interactionInput = pendingImage
      ? [
          { type: "text", text: modePrompt },
          { type: "image", data: pendingImage.data, mime_type: pendingImage.mimeType }
        ]
      : modePrompt;
    apiHistory.push({ type: "user_input", content: Array.isArray(interactionInput) ? interactionInput : [{ type: "text", text: interactionInput }] });
    if (apiHistory.length > 24) apiHistory.splice(0,apiHistory.length - 24);
    const typing = appendMessage("assistant","",true); busy = true; $("#jarvisSend").disabled = true; statusLabel.textContent = "GEMINI WORKING";
    try {
      const systemText = "You are Jarvis, a precise assistant inside a browser-based developer workspace. Be helpful, direct and clear. Do not claim to control the user\u0027s device, see their screen, access accounts, inspect private files or browse the entire internet. For create-mode requests, produce the requested deliverable directly: complete code, a document, a plan, a prompt, a UI specification, or structured content. Never claim to change website files unless a tool actually did so. Keep responses age-appropriate.";
      const requestBody = {
        model: modelName,
        input: apiHistory,
        store: false,
        system_instruction: systemText,
        generation_config: { max_output_tokens: 1200, thinking_level: "minimal" }
      };
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey, "Api-Revision": "2026-05-20" },
        body: JSON.stringify(requestBody)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error && data.error.message ? data.error.message : "HTTP " + response.status);
      const outputParts = (Array.isArray(data.steps) ? data.steps : [])
        .filter(step => step && step.type === "model_output" && Array.isArray(step.content))
        .flatMap(step => step.content);
      const answer = outputParts.filter(part => part && part.type === "text" && typeof part.text === "string")
        .map(part => part.text).join("\\n").trim() || (typeof data.output_text === "string" ? data.output_text.trim() : "");
      if (!answer) throw new Error("Gemini returned an empty response. Check the API key, model and interaction status.");
      if (Array.isArray(data.steps)) data.steps.forEach(step => apiHistory.push(step));
      if (apiHistory.length > 32) apiHistory.splice(0,apiHistory.length - 32);
      const usedTokens = data.usage && Number.isFinite(data.usage.total_tokens) ? data.usage.total_tokens :
        data.usageMetadata && Number.isFinite(data.usageMetadata.totalTokenCount) ? data.usageMetadata.totalTokenCount : 0;
      tokenCount += usedTokens;
      requestCount += 1; updateUsage(); renderLearningPanels(); typing.remove(); appendMessage("assistant",answer); if (speechReplies) speak(answer);
    } catch (error) {
      typing.remove(); appendMessage("assistant","Gemini request failed: " + error.message + "\\n\\nLocal commands and Image mode still work without Gemini.");
    } finally {
      busy = false; $("#jarvisSend").disabled = false; statusLabel.textContent = apiKey ? "GEMINI CONNECTED" : "LOCAL MODE READY";
      if (pendingImage) { pendingImage = null; $("#jarvisAttachment").classList.remove("visible"); $("#jarvisAttachmentPreview").removeAttribute("src"); $("#jarvisAttachmentName").textContent = ""; fileInput.value = ""; }
    }
  }
  async function sendMessage(value) {
    const text = String(value || "").trim(); if (!text || busy) return;
    input.value = ""; appendMessage("user",text);
    const detectedIntent = currentMode === "image" ? "images" : detectIntent(text);
    recordLearning(detectedIntent,currentMode);
    if (currentMode === "image") { recordFeature("image-search"); await searchImages(text); return; }
    const direct = localCommand(text);
    if (direct !== null) { recordFeature("local-command"); apiHistory.push({type:"user_input",content:[{type:"text",text:text}]},{type:"model_output",content:[{type:"text",text:direct}]}); if(apiHistory.length>32)apiHistory.splice(0,apiHistory.length-32); appendMessage("assistant",direct); return; }
    if (!apiKey) {
      modal.hidden = false; $("#jarvisKey").focus();
      apiHistory.push({type:"user_input",content:[{type:"text",text:text}]},{type:"model_output",content:[{type:"text",text:"This request needs Gemini. Connect your Google AI Studio key to continue."}]}); if(apiHistory.length>32)apiHistory.splice(0,apiHistory.length-32);
      appendMessage("assistant","This request needs Gemini. Connect your Google AI Studio key to continue. Built-in commands do not need a key.");
      input.value = text; return;
    }
    await sendToGemini(currentMode === "create" ? "Create this deliverable:\n\n" + text : text);
  }

  $("#jarvisForm").addEventListener("submit", e => { e.preventDefault(); sendMessage(input.value); });
  input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#jarvisForm").requestSubmit(); } });
  $("#jarvisMic").addEventListener("click",startVoice);
  $("#jarvisAttach").addEventListener("click",() => fileInput.click());
  fileInput.addEventListener("change",function () {
    const file = fileInput.files && fileInput.files[0]; if (!file) return;
    if (!file.type || file.type.indexOf("image/") !== 0 || file.size > 8 * 1024 * 1024) { appendMessage("assistant","Attach an image smaller than 8 MB."); fileInput.value = ""; return; }
    const reader = new FileReader();
    reader.onload = function () {
      const value = String(reader.result || "");
      pendingImage = { name:file.name,mimeType:file.type,data:value.split(",")[1] || "" };
      $("#jarvisAttachmentPreview").src = value; $("#jarvisAttachmentName").textContent = file.name; $("#jarvisAttachment").classList.add("visible");
    };
    reader.readAsDataURL(file);
  });
  $("#jarvisRemoveAttachment").addEventListener("click",function () {
    pendingImage = null; fileInput.value = ""; $("#jarvisAttachmentPreview").removeAttribute("src"); $("#jarvisAttachmentName").textContent = ""; attachment.classList.remove("visible");
  });

  connectButton.addEventListener("click",function () {
    if (apiKey) { apiKey = ""; modelName = "gemini-3.5-flash-lite"; connected(false); appendMessage("assistant","Gemini disconnected. Local tools and Image mode remain available."); return; }
    modal.hidden = false; $("#jarvisKey").focus();
  });
  $("#jarvisCancelConnect").addEventListener("click",function () { modal.hidden = true; $("#jarvisKey").value = ""; });
  modal.addEventListener("click",function (e) { if (e.target === modal) modal.hidden = true; });
  $("#jarvisConnectForm").addEventListener("submit",function (e) {
    e.preventDefault(); const key = $("#jarvisKey").value.trim(), model = $("#jarvisModel").value.trim();
    if (!key) return;
    if (!/^[a-zA-Z0-9._-]+$/.test(model)) { appendMessage("assistant","The model name contains invalid characters."); return; }
    apiKey = key; modelName = model; $("#jarvisKey").value = ""; modal.hidden = true; connected(true);
    appendMessage("assistant","Gemini is connected for this page session. Your key has not been saved. Local commands still run first and use zero Gemini tokens.");
  });
  messages.addEventListener("click",function (e) {
    const bubble = e.target.closest(".jarvis-message"), body = bubble && $(".jarvis-message-body",bubble); if (!body) return;
    if (e.target.closest("[data-message-copy]") && navigator.clipboard) navigator.clipboard.writeText(body.textContent).catch(() => {});
    if (e.target.closest("[data-message-speak]")) speak(body.textContent);
  });

  $$(".jarvis-tool-link").forEach(function (button) {
    button.addEventListener("click",function () {
      const action = button.dataset.toolAction; recordFeature(action || "other"); toolsPop.classList.remove("open"); toolsToggle.setAttribute("aria-expanded","false");
      if (action === "tasks") appendMessage("assistant",showTasks());
      else if (action === "github") appendMessage("assistant",goFeature("#githubRepoInput","GitHub Project Tracker",false));
      else if (action === "api") appendMessage("assistant",goFeature("#apiUrl","API Lab",false));
      else if (action === "toolbox") appendMessage("assistant",goFeature("#jsonToolInput","Developer Toolbox",false));
      else if (action === "academy") appendMessage("assistant",openAcademy());
      else if (action === "snippets") appendMessage("assistant",goFeature("#snippetName","Snippet Vault",true));
      else if (action === "markdown") appendMessage("assistant",goFeature("#markdownInput","Markdown editor",true));
      else if (action === "sandbox") appendMessage("assistant",goFeature("#playgroundCode","HTML / CSS Sandbox",true));
      else if (action === "contrast") appendMessage("assistant",goFeature("#contrastForeground","Color Contrast checker",true));
      else if (action === "github-home") window.open("https://github.com","_blank","noopener,noreferrer");
      else if (action === "settings") window.location.href = "settings.html";
      else if (action === "launchers") appendMessage("assistant",goFeature("#launchGrid","Quick Launchers",false));
      else if (action === "new-chat") {
        history.length = 0; apiHistory.length = 0; messages.innerHTML = "";
        try { localStorage.removeItem(historyKey); } catch (e) {}
        appendMessage("assistant","New conversation started. Your saved learning profile and workspace settings are unchanged.");
      }
      else if (action === "export-chat") {
        const transcript = history.map(item => (item.role === "user" ? "YOU" : "JARVIS") + "\\n" + item.text).join("\\n\\n");
        const file = new Blob([transcript || "No messages yet."],{type:"text/plain;charset=utf-8"});
        const url = URL.createObjectURL(file), link = document.createElement("a");
        link.href = url; link.download = "jarvis-conversation.txt"; link.click();
        window.setTimeout(() => URL.revokeObjectURL(url),1000);
        appendMessage("assistant","Conversation export prepared as a text file.");
      }
    });
  });

  document.addEventListener("keydown",function (e) {
    if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !jarvis.hidden) { e.preventDefault(); input.focus(); }
  });

  renderHistory(); updateUsage(); connected(false); setMode(learningProfile.lastMode || "chat"); renderLearningPanels();
  picker.hidden = false; jarvis.hidden = true; dashboard.hidden = false; dashboard.style.display = "";
  if (academy) academy.hidden = true;
  const first = $('[data-start-mode="standard"]',picker); if (first) first.focus({ preventScroll:true });
  window.addEventListener("beforeunload",function () {
    apiKey = ""; if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (recognition) { try { recognition.stop(); } catch (e) {} }
  });
})();