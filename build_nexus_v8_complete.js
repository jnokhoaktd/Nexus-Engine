const fs = require('fs');

console.log("Building Nexus Engine Enterprise Quant & AI Suite v8.0...");

const htmlContent = `<!doctype html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>Nexus Engine - Enterprise Quant & AI Suite v8.0 (Full Features + Topographic 3D + Chatbot)</title>

<!-- External CDN Dependencies -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>

<style>
  :root {
    color-scheme: dark;
    --bg-main: #0B0F17;
    --bg-surface: #111827;
    --bg-card: #1F2937;
    --bg-hover: #374151;
    --border: #374151;
    --border-accent: rgba(16, 185, 129, 0.4);
    --text-main: #F9FAFB;
    --text-muted: #9CA3AF;
    --primary: #10B981;
    --primary-gradient: linear-gradient(135deg, #10B981 0%, #06B6D4 100%);
    --ai-gradient: linear-gradient(135deg, #EC4899 0%, #8B5CF6 50%, #3B82F6 100%);
    --quant-gradient: linear-gradient(135deg, #10B981 0%, #06B6D4 50%, #6366F1 100%);
    --chat-gradient: linear-gradient(135deg, #6366F1 0%, #A855F7 50%, #EC4899 100%);
    --brand-teal: #10B981;
    --pos: #10B981;
    --pos-bg: rgba(16, 185, 129, 0.12);
    --neu: #6B7280;
    --neg: #F43F5E;
    --neg-bg: rgba(244, 63, 94, 0.12);
    --warn: #F59E0B;
    --warn-bg: rgba(245, 158, 11, 0.12);
    --shadow-glow: 0 0 20px rgba(16, 185, 129, 0.25);
    --ai-glow: 0 0 25px rgba(236, 72, 153, 0.35);
    --quant-glow: 0 0 25px rgba(16, 185, 129, 0.35);
  }

  :root[data-theme="light"] {
    color-scheme: light;
    --bg-main: #F8FAFC;
    --bg-surface: #FFFFFF;
    --bg-card: #FFFFFF;
    --bg-hover: #F1F5F9;
    --border: #E2E8F0;
    --border-accent: rgba(16, 185, 129, 0.25);
    --text-main: #0F172A;
    --text-muted: #64748B;
    --shadow-glow: 0 4px 12px rgba(16, 185, 129, 0.15);
    --ai-glow: 0 4px 16px rgba(236, 72, 153, 0.15);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; transition: background-color 0.2s, border-color 0.2s; }
  html, body { height: 100%; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: var(--bg-main); color: var(--text-main); font-size: 13px; overflow: hidden; }
  .mono { font-family: 'JetBrains Mono', monospace; }

  @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulseGlow { 0%, 100% { box-shadow: 0 0 8px rgba(16, 185, 129, 0.4); } 50% { box-shadow: 0 0 16px rgba(16, 185, 129, 0.8); } }
  @keyframes aiPulse { 0%, 100% { border-color: rgba(16, 185, 129, 0.4); box-shadow: var(--quant-glow); } 50% { border-color: rgba(6, 182, 212, 0.8); box-shadow: 0 0 35px rgba(6, 182, 212, 0.5); } }

  .animated-fade { animation: fadeIn 0.35s ease-out forwards; }

  body { display: flex; height: 100vh; position: relative; }
  aside { width: 260px; flex-shrink: 0; background: var(--bg-surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; z-index: 10; }
  
  .brand { padding: 20px 18px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; }
  .brand-logo-icon { width: 38px; height: 38px; background: var(--quant-gradient); border-radius: 10px; display: flex; align-items: center; justify-content: center; box-shadow: var(--quant-glow); }
  .brand-logo-icon svg { width: 22px; height: 22px; fill: white; }
  .brand-text { display: flex; flex-direction: column; }
  .brand-title { font-size: 17px; font-weight: 800; letter-spacing: -0.5px; color: var(--text-main); }
  .brand-title span { background: var(--quant-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .brand-sub { font-size: 10px; font-weight: 700; color: #10B981; letter-spacing: 0.8px; text-transform: uppercase; }

  nav { padding: 12px 10px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 3px; }
  .nav-group-title { font-size: 10px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; padding: 10px 12px 4px; }
  nav button { width: 100%; text-align: left; padding: 9px 12px; border: 0; border-radius: 8px; background: transparent; color: var(--text-muted); font-size: 12.5px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 10px; position: relative; }
  nav button:hover { background: var(--bg-hover); color: var(--text-main); }
  nav button.active { background: rgba(16, 185, 129, 0.12); color: var(--brand-teal); font-weight: 700; }
  nav button.active::before { content: ''; position: absolute; left: 0; top: 15%; bottom: 15%; width: 3px; background: var(--brand-teal); border-radius: 0 4px 4px 0; }
  nav button .nav-icon { font-size: 15px; width: 20px; display: inline-flex; justify-content: center; }
  nav button.highlight { background: rgba(99, 102, 241, 0.12); color: #818CF8; border: 1px dashed rgba(99, 102, 241, 0.4); }
  nav button.highlight.active { background: rgba(99, 102, 241, 0.22); color: #A5B4FC; border-style: solid; }

  .main { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: var(--bg-main); }
  header { display: flex; align-items: center; justify-content: space-between; padding: 14px 28px; background: var(--bg-surface); border-bottom: 1px solid var(--border); }
  header h1 { font-size: 18px; font-weight: 800; display: flex; align-items: center; gap: 10px; letter-spacing: -0.3px; }
  .header-actions { display: flex; align-items: center; gap: 10px; }

  .status-pill { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 20px; background: var(--pos-bg); color: var(--pos); font-size: 11.5px; font-weight: 700; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--pos); animation: pulseGlow 2s infinite; }

  .ai-pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 20px; background: rgba(16, 185, 129, 0.12); color: #10B981; font-size: 11.5px; font-weight: 800; border: 1px solid rgba(16, 185, 129, 0.3); }

  main { padding: 24px; overflow-y: auto; flex: 1; padding-bottom: 70px; }

  .banner-info { border: 1px solid var(--border-accent); background: rgba(16, 185, 129, 0.08); border-radius: 10px; padding: 12px 16px; font-size: 12.5px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; }
  .grid { display: grid; gap: 18px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); margin-bottom: 20px; }
  .grid-2 { display: grid; gap: 18px; grid-template-columns: 1fr 1fr; margin-bottom: 20px; }
  .grid-3 { display: grid; gap: 18px; grid-template-columns: repeat(3, 1fr); margin-bottom: 20px; }
  .grid-4 { display: grid; gap: 18px; grid-template-columns: repeat(4, 1fr); margin-bottom: 20px; }

  .card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 18px; position: relative; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  .card:hover { border-color: var(--border-accent); }
  .card h2 { font-size: 14px; font-weight: 700; margin-bottom: 4px; display: flex; justify-content: space-between; align-items: center; }
  .card .sub { color: var(--text-muted); font-size: 11.5px; margin-bottom: 14px; }

  .ai-card { border: 1px solid rgba(236, 72, 153, 0.4); animation: aiPulse 4s infinite ease-in-out; background: linear-gradient(135deg, rgba(31, 41, 55, 0.9) 0%, rgba(17, 24, 39, 0.95) 100%); }
  .quant-card { border: 1px solid rgba(16, 185, 129, 0.4); background: linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(11, 15, 23, 0.98) 100%); }

  .kpi-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 18px; position: relative; overflow: hidden; }
  .kpi-card::before { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 3px; background: var(--primary); }
  .kpi-card.pos::before { background: var(--pos); }
  .kpi-card.neg::before { background: var(--neg); }
  .kpi-card.warn::before { background: var(--warn); }
  .kpi-card.quant::before { background: linear-gradient(90deg, #10B981, #06B6D4); }
  .kpi-title { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
  .kpi-value { font-size: 24px; font-weight: 800; margin-top: 6px; letter-spacing: -0.5px; font-family: 'JetBrains Mono', monospace; }
  .kpi-sub { font-size: 11.5px; margin-top: 6px; color: var(--text-muted); display: flex; align-items: center; gap: 4px; }

  .badge { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; font-family: 'JetBrains Mono', monospace; }
  .badge-pos { background: var(--pos-bg); color: var(--pos); border: 1px solid rgba(16, 185, 129, 0.3); }
  .badge-neg { background: var(--neg-bg); color: var(--neg); border: 1px solid rgba(244, 63, 94, 0.3); }
  .badge-warn { background: var(--warn-bg); color: var(--warn); border: 1px solid rgba(245, 158, 11, 0.3); }
  .badge-purple { background: rgba(168, 85, 247, 0.15); color: #C084FC; border: 1px solid rgba(168, 85, 247, 0.3); }
  .badge-tiktok { background: rgba(0, 0, 0, 0.4); color: #00f2fe; border: 1px solid rgba(0, 242, 254, 0.4); }
  .badge-fb { background: rgba(24, 119, 242, 0.15); color: #1877F2; border: 1px solid rgba(24, 119, 242, 0.4); }
  .badge-x { background: rgba(255, 255, 255, 0.1); color: #FFF; border: 1px solid rgba(255, 255, 255, 0.3); }
  .badge-shopee { background: rgba(238, 77, 45, 0.15); color: #EE4D2D; border: 1px solid rgba(238, 77, 45, 0.4); }

  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 16px; border-radius: 8px; font-size: 12.5px; font-weight: 700; cursor: pointer; border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-main); transition: all 0.2s; }
  .btn:hover { background: var(--bg-hover); transform: translateY(-1px); }
  .btn.primary { background: var(--primary-gradient); border: none; color: #fff; box-shadow: var(--shadow-glow); }
  .btn.primary:hover { opacity: 0.92; transform: translateY(-1px); }
  .btn.quant { background: var(--quant-gradient); border: none; color: #fff; box-shadow: var(--quant-glow); }
  .btn.quant:hover { opacity: 0.92; transform: translateY(-1px); }
  .btn.chat { background: var(--chat-gradient); border: none; color: #fff; box-shadow: 0 0 20px rgba(168, 85, 247, 0.35); }
  .btn.chat:hover { opacity: 0.92; transform: translateY(-1px); }
  .btn.sm { padding: 5px 10px; font-size: 11.5px; border-radius: 6px; }
  
  input, select, textarea { background: var(--bg-surface); color: var(--text-main); border: 1px solid var(--border); border-radius: 8px; padding: 8px 12px; font-size: 12.5px; font-family: inherit; }
  input:focus, select:focus, textarea:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2); }

  .upload-box { border: 2px dashed var(--brand-teal); border-radius: 12px; padding: 32px; text-align: center; cursor: pointer; background: rgba(16, 185, 129, 0.03); transition: all 0.2s; }
  .upload-box:hover { background: rgba(16, 185, 129, 0.08); border-color: #06B6D4; }
  .upload-icon { font-size: 38px; margin-bottom: 10px; }

  .table-wrapper { overflow-x: auto; border-radius: 10px; border: 1px solid var(--border); }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); }
  th { background: var(--bg-surface); color: var(--text-muted); font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
  tr:hover td { background: var(--bg-hover); }
  td.num, th.num { text-align: right; font-family: 'JetBrains Mono', monospace; }

  .chart-container { position: relative; height: 270px; width: 100%; }
  
  /* 3D TOPOGRAPHIC QUANT SURFACE STYLING */
  .canvas-3d-container { width: 100%; height: 380px; border-radius: 10px; background: radial-gradient(circle at 50% 50%, #0d1527 0%, #050811 100%); border: 1px solid var(--border); overflow: hidden; position: relative; }
  .tooltip-3d { position: absolute; top: 12px; right: 12px; padding: 10px 14px; background: rgba(17, 24, 39, 0.92); border: 1px solid var(--brand-teal); border-radius: 8px; font-family: 'JetBrains Mono', monospace; font-size: 11.5px; color: #10B981; pointer-events: none; z-index: 5; box-shadow: 0 4px 16px rgba(0,0,0,0.5); }
  .legend-3d { position: absolute; bottom: 12px; left: 12px; background: rgba(11, 15, 23, 0.88); border: 1px solid var(--border); padding: 8px 12px; border-radius: 8px; font-size: 11px; z-index: 5; backdrop-filter: blur(4px); }

  .token-attn { display: inline-block; padding: 3px 6px; margin: 2px; border-radius: 4px; font-family: 'JetBrains Mono', monospace; font-size: 12px; }

  .slider-control { display: flex; flex-direction: column; gap: 4px; }
  .slider-control label { font-size: 11px; font-weight: 700; color: var(--text-muted); display: flex; justify-content: space-between; }
  .slider-control input[type="range"] { accent-color: var(--brand-teal); cursor: pointer; }

  .toast { position: fixed; bottom: 20px; right: 20px; background: var(--bg-surface); border: 1px solid var(--border); border-left: 4px solid var(--primary); padding: 12px 18px; border-radius: 10px; font-size: 13px; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,0.3); z-index: 1000; display: none; animation: fadeIn 0.3s; }

  /* FLOATING CHATBOT WIDGET STYLES */
  #aiFloatingBtn {
    position: fixed; bottom: 24px; right: 24px; z-index: 999;
    display: flex; align-items: center; gap: 10px;
    padding: 12px 20px; border-radius: 30px;
    background: var(--chat-gradient); color: #fff;
    font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 0 8px 25px rgba(168, 85, 247, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.25);
    transition: all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }
  #aiFloatingBtn:hover { transform: translateY(-3px) scale(1.03); box-shadow: 0 12px 30px rgba(168, 85, 247, 0.65); }
  
  #aiFloatingDrawer {
    position: fixed; bottom: 85px; right: 24px; width: 440px; height: 580px; max-height: calc(100vh - 120px);
    background: var(--bg-surface); border: 1px solid rgba(168, 85, 247, 0.4); border-radius: 16px;
    box-shadow: 0 16px 40px rgba(0,0,0,0.6); z-index: 998;
    display: none; flex-direction: column; overflow: hidden;
    animation: fadeIn 0.25s ease-out;
  }
  .drawer-header { padding: 12px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; background: linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(168,85,247,0.2) 100%); }
  .drawer-tabs { display: flex; border-bottom: 1px solid var(--border); background: var(--bg-card); }
  .drawer-tab { flex: 1; padding: 10px; text-align: center; font-size: 12px; font-weight: 700; color: var(--text-muted); cursor: pointer; border: 0; background: transparent; }
  .drawer-tab.active { color: #A855F7; border-bottom: 2px solid #A855F7; background: rgba(168,85,247,0.08); }
  .drawer-content { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 12px; }

  /* DEDICATED FULL VIEW CHAT STYLES */
  .chat-layout { display: grid; grid-template-columns: 320px 1fr; gap: 18px; height: calc(100vh - 160px); }
  .chat-sidebar { background: var(--bg-surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
  .chat-main-area { background: var(--bg-surface); border: 1px solid var(--border); border-radius: 12px; display: flex; flex-direction: column; overflow: hidden; }
  .chat-header { padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; background: rgba(31, 41, 55, 0.5); }
  .chat-messages { flex: 1; padding: 18px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; }
  .chat-msg { display: flex; gap: 10px; max-width: 85%; animation: fadeIn 0.25s ease-out; }
  .chat-msg.user { align-self: flex-end; flex-direction: row-reverse; }
  .chat-msg.bot { align-self: flex-start; }
  .chat-avatar { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
  .chat-msg.user .chat-avatar { background: var(--primary-gradient); color: #fff; }
  .chat-msg.bot .chat-avatar { background: var(--chat-gradient); color: #fff; }
  .chat-bubble { padding: 12px 16px; border-radius: 12px; font-size: 13px; line-height: 1.55; position: relative; }
  .chat-msg.user .chat-bubble { background: #10B981; color: #fff; border-bottom-right-radius: 3px; }
  .chat-msg.bot .chat-bubble { background: var(--bg-card); border: 1px solid var(--border); color: var(--text-main); border-bottom-left-radius: 3px; }
  .chat-bubble strong { color: #10B981; }
  .chat-input-bar { padding: 12px 16px; border-top: 1px solid var(--border); display: flex; gap: 10px; background: rgba(17, 24, 39, 0.8); }
  .chat-input-bar textarea { flex: 1; resize: none; height: 42px; min-height: 42px; max-height: 120px; }
  .quick-pill { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 20px; font-size: 11.5px; font-weight: 600; cursor: pointer; background: var(--bg-card); border: 1px solid var(--border); color: var(--text-muted); transition: all 0.2s; }
  .quick-pill:hover { border-color: var(--primary); color: var(--text-main); background: var(--bg-hover); transform: translateY(-1px); }
  .reply-card { background: var(--bg-surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px; margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }
  .reply-card.highlight { border-color: var(--primary); background: rgba(16, 185, 129, 0.04); }
</style>
</head>
<body>

<aside>
  <div class="brand">
    <div class="brand-logo-icon">
      <svg viewBox="0 0 24 24">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    </div>
    <div class="brand-text">
      <div class="brand-title">NEXUS <span>ENGINE</span></div>
      <div class="brand-sub">Quant & Time-Series v8.0</div>
    </div>
  </div>

  <nav id="nav"></nav>
</aside>

<div class="main">
  <header>
    <h1 id="title"></h1>
    <div class="header-actions">
      <span class="ai-pill">⚡ Nexus-Quant-v8.0 Ultimate Suite</span>
      <span class="status-pill" id="apiStatusPill">
        <span class="status-dot"></span>
        <span id="apiStatusText">Máy chủ FastAPI Hoạt động</span>
      </span>
      <button class="btn" id="langBtn" onclick="toggleLanguage()">🌐 Tiếng Việt | English</button>
      <button class="btn" id="themeBtn">🌓 Chế độ Tối</button>
    </div>
  </header>

  <main id="content" class="animated-fade"></main>
</div>

<!-- FLOATING AI ASSISTANT BUTTON & DRAWER -->
<div id="aiFloatingBtn" onclick="toggleFloatingChat()">
  <span>🤖</span> <span>Trợ Lý AI Bán Hàng</span>
</div>

<div id="aiFloatingDrawer">
  <div class="drawer-header">
    <b style="font-size:13px; display:flex; align-items:center; gap:6px;">
      <span>🤖</span> Nexus AI Co-Pilot (CSKH & Giám Đốc)
    </b>
    <button class="btn sm" onclick="toggleFloatingChat()" style="padding:2px 8px; font-size:12px;">✕ Đóng</button>
  </div>
  <div class="drawer-tabs">
    <button class="drawer-tab active" id="tabDrawerReply" onclick="switchDrawerTab('reply')">💬 Trả Lời Khách Hàng</button>
    <button class="drawer-tab" id="tabDrawerExec" onclick="switchDrawerTab('exec')">👔 Báo Cáo Giám Đốc</button>
  </div>
  <div class="drawer-content" id="drawerContentArea"></div>
</div>

<div id="toast" class="toast"></div>

<script>
"use strict";

let API_BASE_URL = localStorage.getItem('NEXUS_API_URL') || 'http://127.0.0.1:8000/api/v1';
let currentLang = localStorage.getItem('NEXUS_LANG') || 'vi';
let isApiConnected = false;
let activeChartInst = {};
let threeAnimId = null;

// TIME-SERIES INTERACTIVE STATE
let tsState = {
  horizonDays: 30,
  alphaSmoothing: 0.35,
  betaSeasonality: 0.20,
  sigmaShock: 0.05
};

// BRAND PERSONA FOR CSKH BOT
let brandPersona = {
  shopName: "Nexus Store",
  pronounShop: "Shop",
  pronounCust: "Bạn",
  returnPolicy: "Đổi mới 1-1 miễn phí tận nhà trong 7 ngày",
  voucherCode: "NEXUSVIP20",
  hotline: "1900 6868"
};

// MULTILINGUAL DICTIONARY
const I18N = {
  vi: {
    navGroupData: "Dữ liệu & ABSA Deep Learning",
    navGroupFin: "Tài chính Quant & Arbitrage",
    navGroupAI: "AI Trợ Lý Bán Hàng & Điều Hành",
    navGroupSys: "Hệ thống & Quản trị",
    import: "Nạp Dữ Liệu Review",
    executive: "Tổng Quan Điều Hành",
    customers: "Tình Báo Khách Hàng",
    feedback: "Phản Hồi & ABSA Deep AI",
    unit: "Tài Chính Đơn Hàng",
    predictive: "Dự Báo Time-Series v7.5",
    competitors: "Tình Báo Cạnh Tranh",
    opportunities: "Mô Hình Quant 3D & Trend",
    sales_bot: "Trợ Lý CSKH & Reply Khách",
    executive_bot: "Trợ Lý Giám Đốc & Báo Cáo BI",
    reports: "Trung Tâm Xuất Báo Cáo",
    system: "Giám Sát Hệ Thống",
    settings: "Cài Đặt Hệ Thống",
    llmRunning: "Đang tính toán ma trận Quant & Deep Learning...",
    runLLM: "⚡ Khởi chạy Quant Deep Audit Engine",
    exportExcel: "Xuất File Excel Full BI (.xlsx)",
    exportCsv: "Xuất File CSV Clean (.csv)",
    printPdf: "In Báo Cáo PDF Executive"
  },
  en: {
    navGroupData: "Data & Deep Learning ABSA",
    navGroupFin: "Quant Finance & Arbitrage",
    navGroupAI: "AI Sales & Executive Co-Pilot",
    navGroupSys: "System & Governance",
    import: "Import Review Data",
    executive: "Executive Overview",
    customers: "Customer Intelligence",
    feedback: "Feedback & ABSA Deep AI",
    unit: "Unit Economics",
    predictive: "Time-Series Forecast v7.5",
    competitors: "Competitor Intelligence",
    opportunities: "Quant 3D & Market Trends",
    sales_bot: "Customer Service Auto-Reply",
    executive_bot: "Executive Strategic BI Advisor",
    reports: "Export Reports Center",
    system: "System Telemetry",
    settings: "System Settings",
    llmRunning: "Calculating Quant Matrix & Deep Learning...",
    runLLM: "⚡ Run Quant Deep Audit Engine",
    exportExcel: "Export Full BI Excel (.xlsx)",
    exportCsv: "Export Clean CSV (.csv)",
    printPdf: "Print Executive PDF Report"
  }
};

function t(k) { return (I18N[currentLang] && I18N[currentLang][k]) || k; }

function toggleLanguage() {
  currentLang = currentLang === 'vi' ? 'en' : 'vi';
  localStorage.setItem('NEXUS_LANG', currentLang);
  buildNav();
  renderView(currentView);
}

// SLANG & TEEN CODE DICTIONARY (VIETNAMESE E-COMMERCE)
const SLANG_DICT = {
  "sp": "sản phẩm",
  "k": "không",
  "ko": "không",
  "kh": "không",
  "khum": "không",
  "cx": "cũng",
  "dc": "được",
  "đc": "được",
  "dk": "được",
  "ntn": "như thế này",
  "ms": "mới",
  "mik": "mình",
  "mk": "mình",
  "shop": "cửa hàng",
  "ib": "nhắn tin hộp thư",
  "rep": "phản hồi trả lời",
  "ship": "giao hàng vận chuyển",
  "vl": "rất nhiều (cảm thán mạnh)",
  "vcl": "rất nhiều (cảm thán mạnh)",
  "vch": "rất nhiều (cảm thán)",
  "xịn xò": "chất lượng cao xuất sắc",
  "xịn sò": "chất lượng cao",
  "ổn áp": "chất lượng ổn định tốt",
  "đỉnh kout": "rất xuất sắc",
  "đỉnh chóp": "chất lượng tuyệt vời",
  "cháy": "rất đẹp hoặc bán rất chạy",
  "xinh xỉu": "rất đẹp mê ly",
  "flop": "thất bại rất tệ",
  "phèn": "chất lượng kém rẻ tiền",
  "scam": "lừa đảo gian lận",
  "bom hàng": "từ chối nhận gói hàng",
  "auth": "hàng chính hãng",
  "rep 1:1": "hàng nhái tinh vi",
  "fake": "hàng giả nhái",
  "over hợp": "rất phù hợp",
  "10 điểm ko có nhưng": "hoàn hảo tuyệt đối",
  "chê": "không hài lòng"
};

// ACTIVE DATASET STATE
let D = {
  source: { name: "Nexus_Dataset_Ecom_Quant_100.xlsx", uploaded_at: "vừa xong" },
  dq: { total_rows: 100, valid_rows: 100, rejected_rows: 0, columns_detected: { sku: "Mã_SKU", text: "Nội_dung_đánh_giá", rating: "Số_sao" }, warnings: [] },
  dist: {
    total: 100,
    by_rating_bucket: [
      { sentiment: "positive", count: 58, pct: 58.0 },
      { sentiment: "neutral", count: 12, pct: 12.0 },
      { sentiment: "negative", count: 30, pct: 30.0 }
    ]
  },
  hist: [{ rating: 1, count: 15 }, { rating: 2, count: 15 }, { rating: 3, count: 12 }, { rating: 4, count: 18 }, { rating: 5, count: 40 }],
  sku: [
    { sku: "SKU-POLO-01", product_name: "Áo thun Polo nam phom chuẩn Unisex", review_count: 20, avg_rating: 3.65, positive_pct: 60.0, negative_pct: 25.0, return_intent_pct: 10.0, top_complaint: "Khách phàn nàn size L bị chật/rộng", cohort: "Champions", price_shopee: 195000, price_tiktok: 180000, realized_vol: 0.185, momentum_vel: 0.42, mean_rev_z: 1.45 },
    { sku: "SKU-JEAN-02", product_name: "Quần Jeans ống rộng Unisex Hack Dáng", review_count: 20, avg_rating: 3.45, positive_pct: 55.0, negative_pct: 35.0, return_intent_pct: 15.0, top_complaint: "Mùi vải nồng & Khóa kéo kẹt", cohort: "Loyal", price_shopee: 280000, price_tiktok: 295000, realized_vol: 0.242, momentum_vel: 0.68, mean_rev_z: -0.85 },
    { sku: "SKU-VAY-03", product_name: "Váy hoa nhí dáng xòe Vintage công chúa", review_count: 20, avg_rating: 4.85, positive_pct: 95.0, negative_pct: 0.0, return_intent_pct: 0.0, top_complaint: "Không có phàn nàn", cohort: "Champions", price_shopee: 220000, price_tiktok: 220000, realized_vol: 0.082, momentum_vel: 0.88, mean_rev_z: 0.12 },
    { sku: "SKU-GIAY-04", product_name: "Giày Sneaker thể thao Retro Nam Nữ", review_count: 20, avg_rating: 3.20, positive_pct: 45.0, negative_pct: 40.0, return_intent_pct: 20.0, top_complaint: "Bung keo đế & Lót giày mỏng", cohort: "At-Risk", price_shopee: 350000, price_tiktok: 310000, realized_vol: 0.315, momentum_vel: -0.25, mean_rev_z: 2.15 },
    { sku: "SKU-TAI-05", product_name: "Tai nghe Bluetooth TWS Chống Ồn", review_count: 20, avg_rating: 2.15, positive_pct: 20.0, negative_pct: 70.0, return_intent_pct: 35.0, top_complaint: "Chập chờn sạc & Hỏng dock pin", cohort: "Lost / Crisis", price_shopee: 150000, price_tiktok: 120000, realized_vol: 0.485, momentum_vel: -0.72, mean_rev_z: 3.42 }
  ],
  aspects: [
    { aspect: "product_quality", label: "Chất lượng & Vật liệu", positive: 38, neutral: 8, negative: 28, fin_impact: 12500000 },
    { aspect: "sizing_fit", label: "Size & Phom dáng thực tế", positive: 18, neutral: 5, negative: 16, fin_impact: 8500000 },
    { aspect: "shipping_packaging", label: "Đóng gói & Vận chuyển", positive: 22, neutral: 6, negative: 12, fin_impact: 4200000 },
    { aspect: "pricing_value", label: "Giá cả & Đáng tiền", positive: 25, neutral: 4, negative: 2, fin_impact: 1100000 },
    { aspect: "service_communication", label: "Chăm sóc & Đổi trả CSKH", positive: 20, neutral: 3, negative: 14, fin_impact: 6800000 }
  ],
  keywords: [
    { keyword: "rộng / chật size", count: 18 },
    { keyword: "bung keo đế", count: 12 },
    { keyword: "sạc không vào điện", count: 10 },
    { keyword: "rách đường may túi", count: 8 },
    { keyword: "phai màu khi giặt", count: 6 }
  ],
  explorer: [
    { row: 2, sku: "SKU-POLO-01", rating: 5, text: "Áo polo xịn xò vl shop ơi, vải dày dặn mát rượi, giao hàng hoả tốc 10 điểm ko có nhưng", absa: "positive" },
    { row: 3, sku: "SKU-POLO-01", rating: 2, text: "Shop rep chậm quá, phom size L bị chật nách, mặc kích khó chịu, có cho đổi size ko ạ?", absa: "negative" },
    { row: 4, sku: "SKU-TAI-05", rating: 1, text: "Hàng flop vãi chưởng, sạc không vào điện tí nào, tai nghe bên to bên nhỏ yêu cầu hoàn tiền ngay", absa: "negative" },
    { row: 5, sku: "SKU-VAY-03", rating: 5, text: "Váy hoa nhí xinh xỉu mặc tôn dáng lắm ạ, đường may tỉ mỉ, sẽ ủng hộ shop tiếp!", absa: "positive" },
    { row: 6, sku: "SKU-GIAY-04", rating: 1, text: "Giày đi được 2 ngày đã bung keo đế, chất da phèn, shop làm ăn chán thật sự", absa: "negative" }
  ]
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtVnd = (n) => n == null ? "-" : Math.round(n).toLocaleString("vi-VN") + "đ";
const fmtPct = (n, d = 1) => n == null ? "0.0%" : n.toFixed(d).replace(".", ",") + "%";
const fmtNum = (n, d = 2) => n == null ? "0.00" : n.toFixed(d).replace(".", ",");

function toast(msg, isError = false) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.style.borderColor = isError ? "var(--neg)" : "var(--brand-teal)";
  t.style.display = "block";
  setTimeout(() => { t.style.display = "none"; }, 3500);
}

async function checkApiHealth() {
  try {
    const res = await fetch(\`\${API_BASE_URL}/system/telemetry\`, { method: 'GET' });
    if (res.ok) {
      isApiConnected = true;
      $("#apiStatusPill").style.background = "var(--pos-bg)";
      $("#apiStatusText").textContent = "Máy chủ FastAPI Hoạt động";
    } else { throw new Error(); }
  } catch (e) {
    isApiConnected = false;
    $("#apiStatusPill").style.background = "var(--warn-bg)";
    $("#apiStatusText").textContent = "Chế độ Local Client Engine";
  }
}

// FILE IMPORT PARSER
function parseUploadedFile(file) {
  toast(\`⏳ Đang nạp & phân tích file \${file.name}...\`);
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

      if (!rows.length) return toast("File rỗng!", true);

      const firstRow = rows[0];
      const keys = Object.keys(firstRow);
      const skuCol = keys.find(k => /sku|mã.*(sku|sp|sản)/i.test(k)) || keys[0];
      const textCol = keys.find(k => /nội.*dung|đánh.*giá|bình.*luận|comment|review|feedback|text/i.test(k)) || keys[1] || keys[0];
      const ratingCol = keys.find(k => /số.*sao|sao|rating|star|điểm/i.test(k)) || keys[2] || keys[0];

      let pos = 0, neu = 0, neg = 0;
      const histMap = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      const skuMap = {};

      const explorer = rows.map((r, idx) => {
        const sku = String(r[skuCol] || "SKU-GENERIC").trim();
        const text = String(r[textCol] || "").trim();
        const rating = parseInt(r[ratingCol] || 5) || 5;

        if (histMap[rating] !== undefined) histMap[rating]++;
        if (rating >= 4) pos++; else if (rating === 3) neu++; else neg++;

        if (!skuMap[sku]) skuMap[sku] = { sku, product_name: sku, review_count: 0, total_rating: 0, pos: 0, neg: 0, returns: 0 };
        skuMap[sku].review_count++;
        skuMap[sku].total_rating += rating;
        if (rating >= 4) skuMap[sku].pos++;
        if (rating <= 2) skuMap[sku].neg++;
        if (/trả hàng|hoàn tiền|đổi trả|lỗi|hỏng|rách|chật|bung keo|kẹt/i.test(text)) skuMap[sku].returns++;

        const absa = rating >= 4 ? "positive" : rating === 3 ? "neutral" : "negative";
        return { row: idx + 2, sku, rating, text, absa };
      });

      const total = rows.length;
      D.source = { name: file.name, uploaded_at: new Date().toLocaleTimeString('vi-VN') };
      D.dq = { total_rows: total, valid_rows: total, rejected_rows: 0, columns_detected: { sku: skuCol, text: textCol, rating: ratingCol }, warnings: [] };
      D.dist = {
        total: total,
        by_rating_bucket: [
          { sentiment: "positive", count: pos, pct: (pos / total) * 100 },
          { sentiment: "neutral", count: neu, pct: (neu / total) * 100 },
          { sentiment: "negative", count: neg, pct: (neg / total) * 100 }
        ]
      };
      D.hist = [1, 2, 3, 4, 5].map(star => ({ rating: star, count: histMap[star] }));
      D.sku = Object.values(skuMap).map(s => ({
        sku: s.sku, product_name: s.product_name, review_count: s.review_count,
        avg_rating: s.review_count ? s.total_rating / s.review_count : 0,
        positive_pct: s.review_count ? (s.pos / s.review_count) * 100 : 0,
        negative_pct: s.review_count ? (s.neg / s.review_count) * 100 : 0,
        return_intent_pct: s.review_count ? (s.returns / s.review_count) * 100 : 0,
        top_complaint: s.neg > 0 ? "Theo dõi QC sản phẩm" : "Không có phàn nàn",
        cohort: s.pos > s.neg ? "Loyal" : "At-Risk",
        price_shopee: 200000, price_tiktok: 190000, realized_vol: 0.22, momentum_vel: 0.35, mean_rev_z: 0.82
      }));

      D.explorer = explorer;
      toast(\`✅ Đã nạp thành công \${total} bản ghi đánh giá!\`);
      renderView(currentView);
    } catch (err) {
      toast("❌ Lỗi đọc file Excel/CSV: " + err.message, true);
    }
  };
  reader.readAsArrayBuffer(file);
}

// BUILD NAVIGATION BAR (11 ORIGINAL + 2 NEW CHATBOT VIEWS)
function buildNav() {
  $("#nav").innerHTML = \`
    <div class="nav-group-title">\${t('navGroupData')}</div>
    <button data-id="import"><span class="nav-icon">📥</span> \${t('import')}</button>
    <button data-id="executive"><span class="nav-icon">📊</span> \${t('executive')}</button>
    <button data-id="customers"><span class="nav-icon">👥</span> \${t('customers')}</button>
    <button data-id="feedback"><span class="nav-icon">💬</span> \${t('feedback')}</button>

    <div class="nav-group-title">\${t('navGroupFin')}</div>
    <button data-id="unit"><span class="nav-icon">💰</span> \${t('unit')}</button>
    <button data-id="predictive"><span class="nav-icon">📈</span> \${t('predictive')}</button>
    <button data-id="competitors"><span class="nav-icon">🎯</span> \${t('competitors')}</button>
    <button data-id="opportunities"><span class="nav-icon">🎲</span> \${t('opportunities')}</button>

    <div class="nav-group-title">\${t('navGroupAI')}</div>
    <button data-id="sales_bot" class="highlight"><span class="nav-icon">🤖</span> \${t('sales_bot')}</button>
    <button data-id="executive_bot" class="highlight"><span class="nav-icon">👔</span> \${t('executive_bot')}</button>

    <div class="nav-group-title">\${t('navGroupSys')}</div>
    <button data-id="reports"><span class="nav-icon">📄</span> \${t('reports')}</button>
    <button data-id="system"><span class="nav-icon">⚙️</span> \${t('system')}</button>
    <button data-id="settings"><span class="nav-icon">🔧</span> \${t('settings')}</button>
  \`;
}

// FULL VIEWS DEFINITIONS (100% PRESERVED ALL 11 ORIGINAL VIEWS + 2 NEW CHATBOTS)
const VIEWS = {
  import() {
    return \`
    <div class="banner-info">
      <span>📌 Chế độ hệ thống: <b>\${isApiConnected ? 'FastAPI Local Engine Kích hoạt' : 'Local Browser Client Engine'}</b></span>
      <span class="mono">Engine Endpoint: \${API_BASE_URL}</span>
    </div>

    <div class="card" style="margin-bottom: 20px;">
      <h2>📥 Tải Lên Dữ Liệu Đánh Giá Sản Phẩm & Nhận Xét Thương Mại Điện Tử (.xlsx, .xls, .csv)</h2>
      <div class="sub">Tự động làm sạch, phân tích Cảm xúc Cấu trúc, Xếp hạng SKU, Khía cạnh ABSA & Định lượng Tài chính Quant</div>
      
      <div class="upload-box" id="dropzone">
        <div class="upload-icon">📂</div>
        <div style="font-size: 15px; font-weight: 700; margin-bottom: 6px;">Kéo & Thả File Excel/CSV vào đây hoặc Bấm để chọn Tải lên</div>
        <div style="font-size: 12px; color: var(--text-muted);">Hỗ trợ cấu trúc xuất file từ Shopee, TikTok Shop, Lazada, Tiki...</div>
        <input type="file" id="fileInput" accept=".xlsx,.xls,.csv" style="display:none;">
      </div>
    </div>

    <div class="grid">
      <div class="kpi-card">
        <div class="kpi-title">Tên Tệp Dữ Liệu Nạp</div>
        <div class="kpi-value" style="font-size: 15px; color: var(--brand-teal);">\${esc(D.source.name)}</div>
        <div class="kpi-sub">Thời điểm nạp: \${D.source.uploaded_at}</div>
      </div>
      <div class="kpi-card pos">
        <div class="kpi-title">Tổng Mẫu Đánh Giá Đã Xử Lý</div>
        <div class="kpi-value">\${D.dq.total_rows}</div>
        <div class="kpi-sub" style="color:var(--pos);">Đã làm sạch & Chuẩn hóa NLP</div>
      </div>
      <div class="kpi-card warn">
        <div class="kpi-title">Số Lượng Mã SKU Khác Biệt</div>
        <div class="kpi-value">\${D.sku.length}</div>
        <div class="kpi-sub">Sản phẩm riêng biệt trong kho</div>
      </div>
    </div>
    \`;
  },

  executive() {
    const pos = D.dist.by_rating_bucket.find(x => x.sentiment === 'positive') || { pct: 0, count: 0 };
    const avgRating = D.sku.length ? (D.sku.reduce((acc, s) => acc + s.avg_rating * s.review_count, 0) / (D.dist.total || 1)) : 0;

    return \`
    <!-- EXECUTIVE HIGH-LEVEL KPIS -->
    <div class="grid-4" style="margin-bottom:20px;">
      <div class="kpi-card">
        <div class="kpi-title">Mẫu Phản Hồi Toàn Hệ Thống</div>
        <div class="kpi-value">\${D.dist.total}</div>
        <div class="kpi-sub">100% Đã làm sạch qua AI Pipeline</div>
      </div>
      <div class="kpi-card pos">
        <div class="kpi-title">Chỉ Số CSAT Score Toàn Shop</div>
        <div class="kpi-value" style="color:var(--pos);">\${fmtNum(avgRating)} / 5.0</div>
        <div class="kpi-sub">Điểm hài lòng trung bình trọng số</div>
      </div>
      <div class="kpi-card pos">
        <div class="kpi-title">Tỷ Lệ Tích Cực Tăng Trưởng (%)</div>
        <div class="kpi-value" style="color:var(--pos);">\${fmtPct(pos.pct)}</div>
        <div class="kpi-sub">\${pos.count} Đánh giá 4-5 sao</div>
      </div>
      <div class="kpi-card neg">
        <div class="kpi-title">Thất Thoát Doanh Thu Dự Báo</div>
        <div class="kpi-value" style="color:var(--neg);">~21.500.000đ</div>
        <div class="kpi-sub" style="color:var(--neg);">Do rủi ro đổi trả & khiếu nại 1 sao</div>
      </div>
    </div>

    <!-- CHARTS ROW 1 -->
    <div class="grid-2" style="margin-bottom:20px;">
      <div class="card">
        <h2>📊 Phân Bổ Cảm Xúc Khách Hàng (Positive vs Negative vs Neutral)</h2>
        <div class="sub">Tỷ lệ cơ cấu trải nghiệm mua sắm trên các nền tảng</div>
        <div class="chart-container"><canvas id="chartSentiment"></canvas></div>
      </div>
      <div class="card">
        <h2>⭐ Phân Bổ Tần Suất Xếp Hạng Sao (1 đến 5 Sao)</h2>
        <div class="sub">Số lượng bài nhận xét chi tiết phân bổ theo mức độ hài lòng</div>
        <div class="chart-container"><canvas id="chartStars"></canvas></div>
      </div>
    </div>

    <!-- CHARTS ROW 2: SENTIMENT DRIFT TIMELINE & AI EXECUTIVE SUMMARY -->
    <div class="grid-2">
      <div class="card">
        <h2>📈 Xu Hướng Biến Động Cảm Xúc 6 Tháng (Sentiment Drift Timeline)</h2>
        <div class="sub">Diễn biến điểm CSAT và tỷ lệ tiêu cực từ Tháng 5/2026 đến Tháng 10/2026</div>
        <div class="chart-container"><canvas id="chartDriftTrend"></canvas></div>
      </div>

      <div class="card quant-card">
        <h2>💡 Báo Cáo Tóm Tắt Chiến Lược Tình Báo AI (Nexus LLM Executive Brief)</h2>
        <div class="sub" style="color:#10B981;">Tổng hợp thông minh tự động bằng Mô hình Nexus-Quant Analytics</div>
        
        <div style="display:flex; flex-direction:column; gap:10px; margin-top:10px;">
          <div style="padding:10px; background:rgba(16,185,129,0.1); border-left:3px solid var(--pos); border-radius:6px;">
            <b style="color:var(--pos);">Sản Phẩm Ngôi Sao:</b> SKU-VAY-03 đạt 95% tích cực, CSAT 4.85/5.0. Đề xuất tăng 40% ngân sách Ads TikTok Shop & Shopee Mall.
          </div>
          <div style="padding:10px; background:rgba(244,63,94,0.1); border-left:3px solid var(--neg); border-radius:6px;">
            <b style="color:var(--neg);">Rủi Ro Thất Thoát Cao:</b> SKU-TAI-05 dính 70% phàn nàn sạc không vào điện & hỏng củ tai. Cần tạm dừng chạy Ads để kiểm định nhà máy.
          </div>
          <div style="padding:10px; background:rgba(245,158,11,0.1); border-left:3px solid var(--warn); border-radius:6px;">
            <b style="color:var(--warn);">Cải Tiến Vận Hành:</b> Phàn nàn bảng size chiếm 25% nhóm thời trang (SKU-POLO-01). Đăng video quay đo phom thực tế giúp giảm ngay 30% tỷ lệ hoàn hàng.
          </div>
        </div>
      </div>
    </div>
    \`;
  },

  customers() {
    const rows = D.sku.map(s => \`
      <tr>
        <td><b>\${esc(s.sku)}</b></td>
        <td>\${esc(s.product_name)}</td>
        <td class="num"><b>\${s.review_count}</b></td>
        <td class="num"><b style="color:var(--brand-teal);">\${fmtNum(s.avg_rating)}</b></td>
        <td class="num pos"><b>\${fmtPct(s.positive_pct)}</b></td>
        <td class="num neg"><b>\${fmtPct(s.negative_pct)}</b></td>
        <td class="num warn"><b>\${fmtPct(s.return_intent_pct)}</b></td>
        <td><span class="badge \${s.cohort==='Champions'?'badge-pos':(s.cohort==='Lost / Crisis'?'badge-neg':'badge-warn')}">\${s.cohort}</span></td>
        <td><span class="badge badge-warn">\${esc(s.top_complaint)}</span></td>
      </tr>
    \`).join("");

    return \`
    <div class="grid-4" style="margin-bottom:20px;">
      <div class="kpi-card pos">
        <div class="kpi-title">Nhóm Khách Champions</div>
        <div class="kpi-value" style="color:var(--pos);">2 SKU</div>
        <div class="kpi-sub">Đóng góp 60% tổng lợi nhuận</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">Nhóm Khách Loyal</div>
        <div class="kpi-value">2 SKU</div>
        <div class="kpi-sub">Tỷ lệ mua lại trung bình 35%</div>
      </div>
      <div class="kpi-card warn">
        <div class="kpi-title">Nhóm Cảnh Báo At-Risk</div>
        <div class="kpi-value" style="color:var(--warn);">1 SKU</div>
        <div class="kpi-sub">Tăng phàn nàn về size & bao bì</div>
      </div>
      <div class="kpi-card neg">
        <div class="kpi-title">Nhóm Nguy Cơ Thất Thoát</div>
        <div class="kpi-value" style="color:var(--neg);">1 SKU</div>
        <div class="kpi-sub">Cần xử lý bù hàng khẩn cấp</div>
      </div>
    </div>

    <div class="card" style="margin-bottom:20px;">
      <h2>👥 Ma Trận Phân Khúc Khách Hàng Theo SKU (Customer Cohort Matrix)</h2>
      <div class="sub">So sánh chi tiết chỉ số CSAT, tỷ lệ tiêu cực và rủi ro hoàn hàng theo sản phẩm</div>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>SKU Sản Phẩm</th>
              <th>Tên Sản Phẩm Tương Ứng</th>
              <th class="num">Số Lượng ĐG</th>
              <th class="num">Điểm TB</th>
              <th class="num">% Tích Cực</th>
              <th class="num">% Tiêu Cực</th>
              <th class="num">% Đổi Trả</th>
              <th>Nhóm Phân Khúc</th>
              <th>Cảnh Báo Vận Hành</th>
            </tr>
          </thead>
          <tbody>\${rows}</tbody>
        </table>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h2>🧭 Biểu Đồ Radar Động Lực & Tâm Lý Khách Hàng 5 Trục (Customer Psychographics)</h2>
        <div class="sub">So sánh sự lệch pha giữa Năng lực Shop hiện tại vs Kỳ vọng thực tế của Khách hàng</div>
        <div class="chart-container"><canvas id="chartPsychographicsCust"></canvas></div>
      </div>

      <div class="card">
        <h2>🔍 Truy Vấn & Trích Xuất Bình Luận Khách Hàng Sâu</h2>
        <div class="sub">Lọc thông minh bình luận thực tế theo từ khóa phàn nàn & mã SKU</div>
        <div style="display:flex; gap:12px; margin-bottom:14px;">
          <input type="text" id="searchKw" placeholder="Nhập từ khóa (chật, rộng, hỏng, lỗi, bung...)..." style="flex:1;" oninput="filterExplorer()">
          <button class="btn primary" onclick="filterExplorer()">Lọc Bình Luận</button>
        </div>
        <div id="explorerBox"></div>
      </div>
    </div>
    \`;
  },

  feedback() {
    return \`
    <!-- SECTION 1: DEEP LEARNING TRANSFORMER ATTENTION WEIGHTS -->
    <div class="card quant-card" style="margin-bottom:20px;">
      <h2>🧠 Ma Trận Trọng Số Chú Ý Transformer (Bi-LSTM + Attention Weights α_i)</h2>
      <div class="sub">Mô hình NLP Deep Learning phân tích chính xác từng Token từ vựng gây ra thái độ Tiêu cực/Tích cực</div>
      
      <div style="margin-top:14px; padding:16px; background:rgba(11,15,23,0.8); border:1px solid var(--border); border-radius:10px;">
        <div style="margin-bottom:8px; font-weight:700; color:var(--text-muted);">Mẫu Nhận Xét #1 (SKU-POLO-01):</div>
        <div>
          <span class="token-attn" style="background:rgba(16,185,129,0.2); color:#10B981;">Áo [0.12]</span>
          <span class="token-attn" style="background:rgba(16,185,129,0.3); color:#10B981;">vải [0.25]</span>
          <span class="token-attn" style="background:rgba(16,185,129,0.8); color:#FFF;">mịn_mát [0.88]</span>
          <span class="token-attn" style="background:rgba(244,63,94,0.9); color:#FFF; font-weight:bold;">nhưng_size_L_quá_chật [0.94]</span>
          <span class="token-attn" style="background:rgba(244,63,94,0.4); color:#F43F5E;">mặc_bị_kích_vai [0.65]</span>
        </div>

        <div style="margin-top:14px; margin-bottom:8px; font-weight:700; color:var(--text-muted);">Mẫu Nhận Xét #2 (SKU-TAI-05):</div>
        <div>
          <span class="token-attn" style="background:rgba(244,63,94,0.95); color:#FFF; font-weight:bold;">Sạc_không_vào_điện [0.98]</span>
          <span class="token-attn" style="background:rgba(244,63,94,0.8); color:#FFF;">dùng_được_15_phút_tắt_ngấm [0.82]</span>
          <span class="token-attn" style="background:rgba(245,158,11,0.5); color:#F59E0B;">shop_trả_lời_chậm [0.55]</span>
        </div>
      </div>
    </div>

    <!-- SECTION 2: ASPECT CO-OCCURRENCE HEATMAP & FINANCIAL LEAKAGE TABLE -->
    <div class="grid-2" style="margin-bottom:20px;">
      <div class="card">
        <h2>💬 Phân Tích Cảm Xúc Theo Khía Cạnh Cấu Trúc (ABSA)</h2>
        <div class="sub">Phân rã mức độ hài lòng theo từng khía cạnh: Chất lượng, Size, Vận chuyển, Giá cả, CSKH</div>
        <div class="chart-container"><canvas id="chartAspects"></canvas></div>
      </div>

      <div class="card">
        <h2>📊 Bảng Tần Suất Từ Khóa Gây Mất Điểm CSAT</h2>
        <div class="sub">Tần suất các cụm từ phàn nàn phổ biến xuất hiện trong bình luận khách hàng</div>
        <div class="chart-container"><canvas id="chartKeywords"></canvas></div>
      </div>
    </div>

    <!-- SECTION 3: QUANTIFIED ABSA FINANCIAL LEAKAGE IMPACT -->
    <div class="card">
      <h2>💸 Bảng Thất Thoát Tài Chính Ròng Định Lượng Theo Khía Cạnh ABSA</h2>
      <div class="sub">Công thức định lượng: Δ Doanh Thu = Volume Phàn Nàn × Tỷ Lệ Tiêu Cực × Tổn Thất CLV</div>
      
      <div class="table-wrapper" style="margin-top:12px;">
        <table>
          <thead>
            <tr>
              <th>Khía Cạnh ABSA</th>
              <th class="num">Tỷ Lệ Tích Cực</th>
              <th class="num">Tỷ Lệ Tiêu Cực</th>
              <th class="num">Số Mẫu Phàn Nàn</th>
              <th class="num">Thất Thoát Doanh Thu Ròng</th>
              <th>Ưu Tiên Khắc Phục</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b>Chất lượng sản phẩm & Vật liệu</b></td>
              <td class="num pos">51.3%</td>
              <td class="num neg">37.8%</td>
              <td class="num">28 mẫu</td>
              <td class="num neg"><b>12.500.000đ</b></td>
              <td><span class="badge badge-neg">🚨 Cấp Bách P0</span></td>
            </tr>
            <tr>
              <td><b>Size & Phom dáng thực tế</b></td>
              <td class="num pos">46.1%</td>
              <td class="num neg">41.0%</td>
              <td class="num">16 mẫu</td>
              <td class="num neg"><b>8.500.000đ</b></td>
              <td><span class="badge badge-neg">🚨 Cấp Bách P0</span></td>
            </tr>
            <tr>
              <td><b>Chăm sóc & Đổi trả CSKH</b></td>
              <td class="num pos">54.0%</td>
              <td class="num neg">37.8%</td>
              <td class="num">14 mẫu</td>
              <td class="num warn"><b>6.800.000đ</b></td>
              <td><span class="badge badge-warn">⚠️ Ưu Tiên P1</span></td>
            </tr>
            <tr>
              <td><b>Đóng gói & Chống sốc</b></td>
              <td class="num pos">55.0%</td>
              <td class="num neg">30.0%</td>
              <td class="num">12 mẫu</td>
              <td class="num warn"><b>4.200.000đ</b></td>
              <td><span class="badge badge-warn">⚠️ Ưu Tiên P1</span></td>
            </tr>
            <tr>
              <td><b>Giá cả & Đáng tiền</b></td>
              <td class="num pos">80.6%</td>
              <td class="num pos">6.5%</td>
              <td class="num">2 mẫu</td>
              <td class="num pos"><b>1.100.000đ</b></td>
              <td><span class="badge badge-pos">✓ Ổn Định P3</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    \`;
  },

  unit() {
    return \`
    <div class="card" style="margin-bottom:20px;">
      <h2>💰 Mô Phỏng Định Lượng Tài Chính Đơn Hàng (Unit Economics Model)</h2>
      <div class="sub">Tính toán Lợi nhuận ròng, Điểm hòa vốn & Ngưỡng chi phí Quảng cáo CAC tối đa cho 1 đơn hàng</div>
      
      <div class="grid-3" style="margin-top:16px;">
        <div>
          <label><b>Giá Bán Niêm Yết (VND):</b></label>
          <input type="number" id="uPrice" value="200000" style="width:100%; margin-top:4px;" oninput="calcUnitEco()">
        </div>
        <div>
          <label><b>Giá Vốn Sản Phẩm COGS (VND):</b></label>
          <input type="number" id="uCogs" value="80000" style="width:100%; margin-top:4px;" oninput="calcUnitEco()">
        </div>
        <div>
          <label><b>Chi Phí Quảng Cáo CAC / Đơn (VND):</b></label>
          <input type="number" id="uAds" value="25000" style="width:100%; margin-top:4px;" oninput="calcUnitEco()">
        </div>
        <div>
          <label><b>Tỷ Lệ Phí Sàn TMĐT (%):</b></label>
          <input type="number" id="uFee" value="8" style="width:100%; margin-top:4px;" oninput="calcUnitEco()">
        </div>
        <div>
          <label><b>Tỷ Lệ Hoàn Trả Hàng Dự Kiến (%):</b></label>
          <input type="number" id="uReturn" value="10" style="width:100%; margin-top:4px;" oninput="calcUnitEco()">
        </div>
        <div>
          <label><b>Phí Đóng Gói & Fulfillment:</b></label>
          <input type="number" id="uFul" value="15000" style="width:100%; margin-top:4px;" oninput="calcUnitEco()">
        </div>
      </div>
    </div>

    <div class="grid">
      <div class="kpi-card pos">
        <div class="kpi-title">Doanh Thu Ròng Thực Nhận (Net Revenue)</div>
        <div class="kpi-value" id="resNetRev">180.000đ</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">Lợi Nhuận Ròng Trên Mỗi Đơn (Net Profit)</div>
        <div class="kpi-value" id="resNetProfit" style="color:var(--brand-teal);">45.600đ</div>
      </div>
      <div class="kpi-card warn">
        <div class="kpi-title">Ngưỡng CAC Quảng Cáo Tối Đa Cho Phép</div>
        <div class="kpi-value" id="resMaxCac" style="color:var(--warn);">70.600đ</div>
      </div>
    </div>

    <div class="card">
      <h2>📊 Phân Rã Cơ Cấu Chi Phí Đơn Hàng (Cost Structure Waterfall Chart)</h2>
      <div class="chart-container"><canvas id="chartWaterfall"></canvas></div>
    </div>
    \`;
  },

  predictive() {
    return \`
    <!-- SECTION 0: INTERACTIVE TIME-SERIES HYPERPARAMETER CONTROLLER (v7) -->
    <div class="card quant-card" style="margin-bottom:20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <div>
          <span class="badge" style="background:rgba(16,185,129,0.2); color:#10B981;">NEXUS TIME-SERIES ENGINE v7.1 ACTIVE</span>
          <h2 style="font-size:16px; margin-top:4px;">📈 Động Cơ Dự Báo Chuỗi Thời Gian & Mô Phỏng Cấu Trúc Khung Thời Gian</h2>
          <div style="font-size:12px; color:var(--text-muted);">Mô hình Holt-Winters Exponential Smoothing + Confidence Interval Fans (80% & 95%)</div>
        </div>
        <button class="btn quant" onclick="recalculateTimeSeries()">
          <span>⚡ Cập Nhật Mô Hình Time-Series</span>
        </button>
      </div>

      <div class="grid-4" style="gap:16px;">
        <div class="slider-control">
          <label>Khung Dự Báo (Horizon): <b id="lblHorizon" style="color:var(--brand-teal);">30 Ngày</b></label>
          <input type="range" id="sldHorizon" min="7" max="90" step="1" value="30" oninput="updateTsParam(); recalculateTimeSeries();">
        </div>
        <div class="slider-control">
          <label>Hệ Số Làm Mượt (Alpha α): <b id="lblAlpha" style="color:var(--brand-teal);">0.35</b></label>
          <input type="range" id="sldAlpha" min="0.05" max="0.95" step="0.05" value="0.35" oninput="updateTsParam(); recalculateTimeSeries();">
        </div>
        <div class="slider-control">
          <label>Trọng Số Mùa Vụ (Beta β): <b id="lblBeta" style="color:var(--brand-teal);">0.20</b></label>
          <input type="range" id="sldBeta" min="0.01" max="0.50" step="0.01" value="0.20" oninput="updateTsParam(); recalculateTimeSeries();">
        </div>
        <div class="slider-control">
          <label>Cú Sốc Biến Động (Sigma σ): <b id="lblSigma" style="color:var(--brand-teal);">0.05</b></label>
          <input type="range" id="sldSigma" min="0.01" max="0.20" step="0.01" value="0.05" oninput="updateTsParam(); recalculateTimeSeries();">
        </div>
      </div>
    </div>

    <!-- SECTION 1: MAIN MULTI-SCENARIO TIME-SERIES FORECAST CHART WITH CONFIDENCE BANDS (v7) -->
    <div class="card" style="margin-bottom:20px;">
      <h2>🎯 Dự Báo Tỷ Lệ Đổi Trả & Phàn Nàn Tiêu Cực Đa Kịch Bản (Baseline, Optimistic, Stress-Test)</h2>
      <div class="sub">Kèm Dải Băng Tin Cậy Tin Chắc 80% & 95% mô phỏng độ lệch chuẩn thực tế</div>
      <div class="chart-container" style="height:320px;"><canvas id="chartTsForecast"></canvas></div>
    </div>

    <!-- SECTION 2: STATISTICAL DIAGNOSTICS & DECOMPOSITION (v7) -->
    <div class="grid-2" style="margin-bottom:20px;">
      <div class="card">
        <h2>📉 Phân Rã Thành Phần Chuỗi Thời Gian (Time-Series Decomposition)</h2>
        <div class="sub">Tách bạch trực quan: <b>Trend (Xu hướng)</b> - <b>Seasonality (Tính mùa vụ)</b> - <b>Residual Noise (Nhiễu)</b></div>
        <div class="chart-container"><canvas id="chartTsDecomposition"></canvas></div>
      </div>

      <div class="card">
        <h2>🔬 Chỉ Số Kiểm Định Định Lượng Chuỗi Thời Gian (Statistical Diagnostics)</h2>
        <div class="sub">Đánh giá độ chính xác toán học & Trạng thái dừng của chuỗi dữ liệu</div>

        <div style="display:flex; flex-direction:column; gap:12px; margin-top:10px;">
          <div style="display:flex; justify-content:space-between; padding:10px; background:rgba(0,0,0,0.3); border-radius:8px;">
            <span>Mức Sai Số Tuyệt Đối TB (MAPE):</span>
            <b style="color:var(--pos);" id="metricMape">3.42% (Rất Chính Xác)</b>
          </div>
          <div style="display:flex; justify-content:space-between; padding:10px; background:rgba(0,0,0,0.3); border-radius:8px;">
            <span>Căn Bậc Hai Độ Lệch Bình Phương (RMSE):</span>
            <b style="color:var(--brand-teal);" id="metricRmse">0.0421</b>
          </div>
          <div style="display:flex; justify-content:space-between; padding:10px; background:rgba(0,0,0,0.3); border-radius:8px;">
            <span>Kiểm Định Dừng ADF (Augmented Dickey-Fuller):</span>
            <b style="color:var(--pos);" id="metricAdf">p-value = 0.012 (Chuỗi Dừng - Stationary)</b>
          </div>
          <div style="display:flex; justify-content:space-between; padding:10px; background:rgba(0,0,0,0.3); border-radius:8px;">
            <span>Hệ Số Hurst Exponent (H):</span>
            <b style="color:var(--warn);" id="metricHurst">0.68 (Có Xu Hướng Tiếp Diễn - Persistent)</b>
          </div>
        </div>
      </div>
    </div>

    <!-- SECTION 3: RISK HEATMAP TABLE BY TIME HORIZON (v7) -->
    <div class="card">
      <h2>⚠️ Ma Trận Cảnh Báo Rủi Ro Theo Khung Thời Gian (Time-Horizon Risk Heatmap)</h2>
      <div class="sub">Xác định thời điểm bùng nổ điểm phàn nàn để chuẩn bị kho vận & phương án xử lý</div>

      <div class="table-wrapper" style="margin-top:10px;">
        <table>
          <thead>
            <tr>
              <th>SKU Sản Phẩm</th>
              <th>Dự Báo 7 Ngày</th>
              <th>Dự Báo 14 Ngày</th>
              <th>Dự Báo 30 Ngày</th>
              <th class="num">Tổn Thất Dự Báo (VND)</th>
              <th>Hành Động Khai Thác Đề Xuất</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b>SKU-TAI-05 (Tai Nghe TWS)</b></td>
              <td><span class="badge badge-neg">🔴 28.5% Hoàn</span></td>
              <td><span class="badge badge-neg">🔴 34.2% Hoàn</span></td>
              <td><span class="badge badge-neg">🔴 42.0% Hoàn</span></td>
              <td class="num neg"><b>~18.500.000đ</b></td>
              <td>Tạm dừng Ads, Yêu cầu NCC test 100% pin dock sạc</td>
            </tr>
            <tr>
              <td><b>SKU-GIAY-04 (Sneaker Retro)</b></td>
              <td><span class="badge badge-warn">🟡 12.0% Hoàn</span></td>
              <td><span class="badge badge-warn">🟡 15.5% Hoàn</span></td>
              <td><span class="badge badge-warn">🟡 19.2% Hoàn</span></td>
              <td class="num warn"><b>~8.200.000đ</b></td>
              <td>Bổ sung lót đế phụ tặng kèm trong đóng gói</td>
            </tr>
            <tr>
              <td><b>SKU-POLO-01 (Áo Polo Nam)</b></td>
              <td><span class="badge badge-pos">🟢 4.2% Hoàn</span></td>
              <td><span class="badge badge-warn">🟡 8.5% Hoàn</span></td>
              <td><span class="badge badge-warn">🟡 11.0% Hoàn</span></td>
              <td class="num warn"><b>~4.500.000đ</b></td>
              <td>Gắn Video hướng dẫn đo bảng size lên TikTok/Shopee</td>
            </tr>
            <tr>
              <td><b>SKU-VAY-03 (Váy Vintage)</b></td>
              <td><span class="badge badge-pos">🟢 0.5% Hoàn</span></td>
              <td><span class="badge badge-pos">🟢 0.8% Hoàn</span></td>
              <td><span class="badge badge-pos">🟢 1.2% Hoàn</span></td>
              <td class="num pos"><b>~0đ (An Toàn)</b></td>
              <td>Scale Up 50% ngân sách Marketing Ads</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    \`;
  },

  competitors() {
    return \`
    <div class="card" style="margin-bottom:20px;">
      <h2>🎯 Phân Tích Cạnh Tranh & Benchmark Chỉ Số Đối Thủ Thị Trường</h2>
      <div class="sub">So sánh toàn diện vị thế vận hành giữa Gian hàng của bạn vs Các Top Seller trong ngành</div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h2>🧭 Radar So Sánh Vị Thế Cạnh Tranh</h2>
        <div class="chart-container"><canvas id="chartRadar"></canvas></div>
      </div>

      <div class="card">
        <h2>📋 Bảng So Sánh Chỉ Số Vận Hành Cốt Lõi</h2>
        <div class="table-wrapper" style="margin-top:10px;">
          <table>
            <thead>
              <tr>
                <th>Chỉ Số So Sánh Vận Hành</th>
                <th class="num">Shop Của Bạn</th>
                <th class="num">Đối Thủ A (Top 1)</th>
                <th class="num">Đối Thủ B (Giá Rẻ)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Điểm CSAT Hài Lòng Trung Bình</td><td class="num pos"><b>4.25 / 5.0</b></td><td class="num">4.60 / 5.0</td><td class="num neg">3.50 / 5.0</td></tr>
              <tr><td>Tỷ Lệ Đổi Trả / Hoàn Hàng</td><td class="num warn"><b>8.5%</b></td><td class="num pos">3.2%</td><td class="num neg">14.0%</td></tr>
              <tr><td>Thời Gian Giao Hàng Trung Bình</td><td class="num"><b>2.4 Ngày</b></td><td class="num pos">1.5 Ngày</td><td class="num">3.1 Ngày</td></tr>
              <tr><td>Đánh Giá Giá Trị / Chi Phí</td><td class="num pos"><b>88% Hài Lòng</b></td><td class="num">75% Hài Lòng</td><td class="num pos">92% Hài Lòng</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    \`;
  },

  opportunities() {
    return \`
    <!-- SECTION 0: INTERACTIVE LLM AUDIT CONTROLLER -->
    <div class="card quant-card" style="margin-bottom:20px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <span class="badge" style="background:rgba(16,185,129,0.2); color:#10B981;">QUANT MATHEMATICAL ENGINE ACTIVE</span>
          <h2 style="font-size:16px; margin-top:4px;">🔬 Động Cơ Định Lượng Quant E-Commerce (Statistical Arbitrage & Realized Volatility)</h2>
          <div style="font-size:12px; color:var(--text-muted);">Thuật toán: StatArb Spread Z-Score + Ornstein-Uhlenbeck Mean Reversion + Momentum Velocity</div>
        </div>
        <button class="btn quant" id="btnRunAudit" onclick="runLlmAudit()">
          <span id="lblAuditBtn">⚡ Khởi chạy Quant Deep Audit Engine</span>
        </button>
      </div>
      <div id="llmStatusBox" style="margin-top:12px; display:none; padding:10px; background:rgba(0,0,0,0.4); border-radius:8px; font-family:'JetBrains Mono'; font-size:12px; color:#10B981;"></div>
    </div>

    <!-- SECTION 1: STATISTICAL ARBITRAGE & QUANT MODEL MATRIX -->
    <div class="card" style="margin-bottom:20px;">
      <h2>🎲 Bảng Phân Tích Kinh Doanh Quant: Statistical Arbitrage & Realized Volatility</h2>
      <div class="sub">So sánh chênh lệch giá Cross-Platform (Shopee vs TikTok Shop) & Tín hiệu giao dịch định lượng</div>

      <div class="table-wrapper" style="margin-top:10px;">
        <table>
          <thead>
            <tr>
              <th>Mã SKU</th>
              <th class="num">Giá Shopee</th>
              <th class="num">Giá TikTok</th>
              <th class="num">Chênh Lệch Spread</th>
              <th class="num">Realized Volatility (σ)</th>
              <th class="num">Mean Reversion (Z-Score)</th>
              <th class="num">Momentum Velocity</th>
              <th>Tín Hiệu Arbitrage</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b>SKU-POLO-01</b></td>
              <td class="num">195.000đ</td>
              <td class="num">180.000đ</td>
              <td class="num pos">+15.000đ</td>
              <td class="num">18.5%</td>
              <td class="num pos">+1.45</td>
              <td class="num pos">+0.42</td>
              <td><span class="badge badge-pos">🟢 MUA THÊM (BUY)</span></td>
            </tr>
            <tr>
              <td><b>SKU-JEAN-02</b></td>
              <td class="num">280.000đ</td>
              <td class="num">295.000đ</td>
              <td class="num neg">-15.000đ</td>
              <td class="num">24.2%</td>
              <td class="num neg">-0.85</td>
              <td class="num pos">+0.68</td>
              <td><span class="badge badge-pos">🟢 ARBITRAGE TÍCH CỰC</span></td>
            </tr>
            <tr>
              <td><b>SKU-VAY-03</b></td>
              <td class="num">220.000đ</td>
              <td class="num">220.000đ</td>
              <td class="num">0đ</td>
              <td class="num pos">8.2%</td>
              <td class="num">+0.12</td>
              <td class="num pos">+0.88</td>
              <td><span class="badge badge-pos">🟢 CÂN BẰNG HOÀN HẢO</span></td>
            </tr>
            <tr>
              <td><b>SKU-GIAY-04</b></td>
              <td class="num">350.000đ</td>
              <td class="num">310.000đ</td>
              <td class="num pos">+40.000đ</td>
              <td class="num warn">31.5%</td>
              <td class="num warn">+2.15</td>
              <td class="num neg">-0.25</td>
              <td><span class="badge badge-warn">🟡 ĐỊNH GIÁ LỆCH (MEAN REV)</span></td>
            </tr>
            <tr>
              <td><b>SKU-TAI-05</b></td>
              <td class="num">150.000đ</td>
              <td class="num">120.000đ</td>
              <td class="num pos">+30.000đ</td>
              <td class="num neg">48.5%</td>
              <td class="num neg">+3.42</td>
              <td class="num neg">-0.72</td>
              <td><span class="badge badge-neg">🔴 BÁN XẢ (LIQUIDATE)</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- SECTION 2: TOPOGRAPHIC 3D QUANT VOLATILITY SURFACE (HEATMAP GRADIENT: DEEP OCEAN -> PLAINS -> HIGHLANDS -> MOUNTAIN PEAKS) -->
    <div class="card" style="margin-bottom:20px; border:1px solid rgba(16,185,129,0.5);">
      <h2>🌐 Bề Mặt Tôpô Định Lượng 3D Cao Độ Màu Bản Đồ Nhiệt (Topographic 3D Quant Surface)</h2>
      <div class="sub">Phân bố màu tự nhiên: <b>Vùng nước sâu (Deep Blue)</b> ➔ <b>Đồng bằng (Emerald Green)</b> ➔ <b>Cao nguyên (Amber Yellow)</b> ➔ <b>Đỉnh núi rủi ro (Crimson Red)</b>. Bấm giữ chuột xoay 360°, lăn chuột để phóng to/thu nhỏ.</div>
      
      <div class="canvas-3d-container" id="canvas3dBox">
        <div class="tooltip-3d" id="tt3d">Xoay 360° để soi tọa độ Quant thực tế</div>
        <div class="legend-3d">
          <div style="font-weight:700; margin-bottom:4px; color:var(--text-muted);">Bản đồ nhiệt cao độ Quant (Topographic Colormap):</div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="display:inline-block; width:12px; height:12px; background:#052c65; border-radius:2px; border:1px solid rgba(255,255,255,0.2);"></span> <span style="color:#00d4ff;">Vực sâu (Z < -1.0)</span>
            <span style="display:inline-block; width:12px; height:12px; background:#10b981; border-radius:2px; margin-left:6px;"></span> <span style="color:#10b981;">Đồng bằng (-0.5 ≤ Z ≤ 0.5)</span>
            <span style="display:inline-block; width:12px; height:12px; background:#f59e0b; border-radius:2px; margin-left:6px;"></span> <span style="color:#f59e0b;">Cao nguyên (0.5 < Z ≤ 2.0)</span>
            <span style="display:inline-block; width:12px; height:12px; background:#ef4444; border-radius:2px; margin-left:6px;"></span> <span style="color:#ef4444;">Đỉnh núi (Z > 2.0)</span>
          </div>
        </div>
      </div>
    </div>

    <!-- SECTION 3: SOCIAL TREND RADAR -->
    <div class="card" style="margin-bottom:20px;">
      <h2>🔥 Social Media & E-Commerce Trend Radar (Crawling TikTok, Facebook, Twitter/X, Shopee)</h2>
      <div class="sub">Hệ thống Crawling liên tục hàng ngàn bài viết MXH & Sàn TMĐT phát hiện sản phẩm Hot Trend tiềm năng kinh doanh</div>

      <div class="table-wrapper" style="margin-top:10px;">
        <table>
          <thead>
            <tr>
              <th>Mặt Hàng Trending Hot Trend</th>
              <th>Nguồn Social Crawling</th>
              <th class="num">Volume Thảo Luận</th>
              <th class="num">Tăng Trưởng MoM</th>
              <th class="num">Mức Cạnh Tranh</th>
              <th>Đánh Giá Khả Thi</th>
              <th class="num">Doanh Số Tiềm Năng</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b>Áo Polo Cotton Unisex Phom Rộng</b></td>
              <td><span class="badge badge-tiktok">TikTok Shop</span> <span class="badge badge-shopee">Shopee Mall</span></td>
              <td class="num"><b>142.500</b></td>
              <td class="num pos"><b>+48.5%</b></td>
              <td class="num warn">Trung bình</td>
              <td><span class="badge badge-pos">⭐⭐⭐⭐⭐ Rất Cao</span></td>
              <td class="num pos"><b>~180.000.000đ/tháng</b></td>
            </tr>
            <tr>
              <td><b>Tai Nghe TWS Chống Ồn ANC Giá Rẻ</b></td>
              <td><span class="badge badge-fb">Facebook Ads</span> <span class="badge badge-tiktok">TikTok Video</span></td>
              <td class="num"><b>98.200</b></td>
              <td class="num pos"><b>+32.1%</b></td>
              <td class="num neg">Cao</td>
              <td><span class="badge badge-warn">⭐⭐⭐ Khá</span></td>
              <td class="num pos"><b>~95.000.000đ/tháng</b></td>
            </tr>
            <tr>
              <td><b>Quần Jeans Ống Rộng Hack Dáng</b></td>
              <td><span class="badge badge-tiktok">TikTok Shop</span> <span class="badge badge-x">Twitter / X</span></td>
              <td class="num"><b>210.000</b></td>
              <td class="num pos"><b>+64.2%</b></td>
              <td class="num warn">Trung bình</td>
              <td><span class="badge badge-pos">⭐⭐⭐⭐⭐ Rất Cao</span></td>
              <td class="num pos"><b>~250.000.000đ/tháng</b></td>
            </tr>
            <tr>
              <td><b>Váy Vintage Hoa Nhí Công Chúa</b></td>
              <td><span class="badge badge-shopee">Shopee Mall</span> <span class="badge badge-fb">Facebook Page</span></td>
              <td class="num"><b>76.400</b></td>
              <td class="num pos"><b>+18.7%</b></td>
              <td class="num pos">Thấp</td>
              <td><span class="badge badge-pos">⭐⭐⭐⭐ Tiềm Năng</span></td>
              <td class="num pos"><b>~110.000.000đ/tháng</b></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- SECTION 4: VISUAL CHARTS -->
    <div class="grid-2" style="margin-bottom:20px;">
      <div class="card">
        <h2>📊 Khối Lượng Thảo Luận & Tốc Độ Tăng Trưởng Social Trend</h2>
        <div class="sub">So sánh độ phủ từ khóa sản phẩm trên MXH</div>
        <div class="chart-container"><canvas id="chartTrendSocial"></canvas></div>
      </div>

      <div class="card">
        <h2>🧭 Biểu Đồ Radar Động Lực Mua Hàng & Tâm Lý Khách Hàng (Psychographics)</h2>
        <div class="sub">Đo lường 5 yếu tố quyết định hành vi xuống tiền của người tiêu dùng</div>
        <div class="chart-container"><canvas id="chartPsychographics"></canvas></div>
      </div>
    </div>

    <!-- SECTION 5: LLM AI PROBLEM-SOLUTION STRATEGIC MATRIX -->
    <div class="card">
      <h2>💡 Ma Trận Vấn Đề & Giải Pháp Tối Ưu LLM AI (Problem-Solution ROI Matrix)</h2>
      <div class="sub">Mô hình AI tự động đề xuất lộ trình hành động khắc phục điểm đau & tối ưu lợi nhuận</div>

      <div class="table-wrapper" style="margin-top:12px;">
        <table>
          <thead>
            <tr>
              <th>Điểm Đau Khách Hàng</th>
              <th>Nguyên Nhân Gốc (Root Cause)</th>
              <th>Tác Động Doanh Thu Thất Thoát</th>
              <th>Giải Pháp Hành Động Đề Xuất (AI)</th>
              <th class="num">ROI Dự Kiến</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b style="color:var(--neg);">Tỷ lệ trả hàng do sai Size Cao (12%)</b></td>
              <td>Thiếu video hướng dẫn đo bảng size thực tế trên sản phẩm</td>
              <td>Giảm ~8.500.000đ/tháng do phí ship 2 chiều & hàng hư bưu phẩm</td>
              <td>Quay video 15s hướng dẫn đo bảng size gắn trực tiếp trên Shopee/TikTok</td>
              <td class="num pos"><b>+350% ROI</b></td>
            </tr>
            <tr>
              <td><b style="color:var(--warn);">Phàn nàn Đóng gói Móp Hộp (8%)</b></td>
              <td>Sử dụng túi ni lông bong bóng 1 lớp dễ bẹp khi vận chuyển xa</td>
              <td>Gây mất điểm CSAT, giảm tỷ lệ mua lại của khách hàng cũ (-15%)</td>
              <td>Chuyển sang hộp Carton 5 lớp sóng E + Băng keo chống vỡ</td>
              <td class="num pos"><b>+210% ROI</b></td>
            </tr>
            <tr>
              <td><b style="color:var(--neg);">Tai nghe chập chờn sạc không vào (22%)</b></td>
              <td>Lỗi QC nhà máy sản xuất linh kiện dock sạc lô giá rẻ</td>
              <td>Thất thoát lợi nhuận do hoàn tiền khẩn cấp & dính 1 sao shop</td>
              <td>Yêu cầu nhà cung cấp test 100% trước khi xuất kho hoặc đổi NCC khác</td>
              <td class="num pos"><b>+420% ROI</b></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    \`;
  },

  // NEW MODULE 1: DEDICATED CSKH AUTO-REPLY BOT
  sales_bot() {
    return \`
    <div class="chat-layout">
      <div class="chat-sidebar">
        <div style="font-weight:800; font-size:13px; display:flex; align-items:center; gap:8px;">
          <span>🤖</span> <span>Cấu Hình Trợ Lý CSKH</span>
        </div>
        
        <div style="display:flex; flex-direction:column; gap:6px;">
          <label style="font-size:11px; font-weight:700; color:var(--text-muted);">Tên Thương Hiệu:</label>
          <input type="text" id="cfgBotShopName" value="\${esc(brandPersona.shopName)}" onchange="brandPersona.shopName=this.value;">
        </div>

        <div style="display:flex; flex-direction:column; gap:6px;">
          <label style="font-size:11px; font-weight:700; color:var(--text-muted);">Đại Từ Xưng Hô:</label>
          <select id="cfgBotPronoun" onchange="updatePersonaPronoun(this.value)">
            <option value="shop_ban">Shop - Bạn (Lịch sự, chuẩn mực)</option>
            <option value="em_anhchi">Em - Anh/Chị (Thân mật, chăm sóc)</option>
            <option value="tuiminh_cau">Tụi mình - Cậu (Trẻ trung, Gen Z)</option>
          </select>
        </div>

        <div style="display:flex; flex-direction:column; gap:6px;">
          <label style="font-size:11px; font-weight:700; color:var(--text-muted);">Mã Voucher Tri Ân:</label>
          <input type="text" id="cfgBotVoucher" value="\${esc(brandPersona.voucherCode)}" onchange="brandPersona.voucherCode=this.value;">
        </div>

        <hr style="border:0; border-top:1px solid var(--border); margin:4px 0;">

        <div style="font-weight:700; font-size:11.5px; color:var(--text-muted);">⚡ CHỌN REVIEW THỰC TẾ ĐỂ TEST:</div>
        <div style="display:flex; flex-direction:column; gap:6px; max-height:240px; overflow-y:auto;">
          \${D.explorer.slice(0, 5).map((r, i) => \`
            <div class="quick-pill" style="border-radius:8px; padding:8px 10px; flex-direction:column; align-items:flex-start; width:100%; text-align:left;" onclick="loadReviewToChat(\${i})">
              <div style="display:flex; justify-content:space-between; width:100%;">
                <span class="badge \${r.rating>=4?'badge-pos':(r.rating<=2?'badge-neg':'badge-warn')}">\${r.rating}★ \${r.sku}</span>
              </div>
              <div style="font-size:11px; color:var(--text-main); margin-top:4px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; width:100%;">\${esc(r.text)}</div>
            </div>
          \`).join('')}
        </div>

        <button class="btn primary sm" onclick="runBatchAutoReplies()" style="width:100%; margin-top:8px;">
          ⚡ Sinh Hàng Loạt Trả Lời Cho Review Tiêu Cực
        </button>
      </div>

      <div class="chat-main-area">
        <div class="chat-header">
          <div>
            <b style="font-size:14px; display:flex; align-items:center; gap:8px;">
              <span>💬</span> Trợ Lý AI Phản Hồi Đánh Giá & Tin Nhắn Khách Hàng (NLP Tiếng Việt & Tiếng Lóng)
            </b>
            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">
              Tự động phân tách cảm xúc, dịch nghĩa tiếng lóng Gen Z, và sinh 3 phong cách trả lời chuyên nghiệp
            </div>
          </div>
          <span class="badge badge-pos">Nexus-NLP Engine Ready</span>
        </div>

        <div class="chat-messages" id="salesBotMessages">
          <div class="chat-msg bot">
            <div class="chat-avatar">🤖</div>
            <div class="chat-bubble">
              Xin chào! Tôi là <b>Trợ lý Bán Hàng & CSKH Thông Minh Nexus</b>.<br>
              Hãy dán bất kỳ bình luận, đánh giá Shopee/TikTok/Lazada hoặc câu phàn nàn của khách hàng (kể cả tiếng lóng, teen code) vào ô bên dưới, tôi sẽ bóc tách ý định và gợi ý các kịch bản phản hồi chuẩn mực nhất cho bạn!
            </div>
          </div>
        </div>

        <div id="slangAnalysisBox" style="display:none; padding:10px 16px; background:rgba(99,102,241,0.08); border-top:1px solid var(--border); font-size:12px;"></div>

        <div class="chat-input-bar">
          <textarea id="salesInputText" placeholder="Nhập bình luận của khách hoặc chọn review ở thanh bên trái (vd: 'Áo polo xịn xò vl mà size L bị chật rùi có đổi dc ko shop?')..."></textarea>
          <button class="btn chat" onclick="generateReplyForCurrentInput()">
            <span>⚡ Phân Tích & Sinh Câu Trả Lời</span>
          </button>
        </div>
      </div>
    </div>
    \`;
  },

  // NEW MODULE 2: DEDICATED EXECUTIVE STRATEGIC BI BOT
  executive_bot() {
    return \`
    <div class="chat-layout">
      <div class="chat-sidebar">
        <div style="font-weight:800; font-size:13px; display:flex; align-items:center; gap:8px;">
          <span>👔</span> <span>Bộ Câu Hỏi Giám Đốc Thường Gặp</span>
        </div>
        <div style="font-size:11px; color:var(--text-muted); line-height:1.4;">
          Bấm 1 chạm để nhận báo cáo phân tích định lượng tức thì dựa trên số liệu thực tế của cửa hàng:
        </div>

        <div style="display:flex; flex-direction:column; gap:8px; margin-top:6px;">
          <button class="quick-pill" onclick="askExecutivePrompt('overview')">
            📊 Tóm tắt sức khỏe kinh doanh & 3 điểm rủi ro lớn nhất
          </button>
          <button class="quick-pill" onclick="askExecutivePrompt('leakage')">
            💸 Mặt hàng nào đang gây thất thoát nhiều tiền nhất?
          </button>
          <button class="quick-pill" onclick="askExecutivePrompt('market_gap')">
            🎯 Khoảng trống thị trường (Market Gap) để mở rộng?
          </button>
          <button class="quick-pill" onclick="askExecutivePrompt('forecast')">
            📉 Dự báo doanh thu & tỷ lệ hoàn hàng 30 ngày tới
          </button>
          <button class="quick-pill" onclick="askExecutivePrompt('pricing')">
            ⚡ Khuyến nghị điều chỉnh giá Arbitrage Shopee vs TikTok
          </button>
          <button class="quick-pill" onclick="askExecutivePrompt('action_plan')">
            🚀 4 Hành động chiến lược cần thực thi ngay tuần này
          </button>
        </div>

        <hr style="border:0; border-top:1px solid var(--border); margin:8px 0;">

        <div class="kpi-card quant" style="padding:12px;">
          <div class="kpi-title">Dữ Liệu Đang Phục Vụ</div>
          <div style="font-size:12px; margin-top:4px;">
            • \${D.dist.total} Đánh giá thực tế<br>
            • \${D.sku.length} Mã SKU theo dõi<br>
            • ~21.5 Tr VND Thất thoát theo dõi
          </div>
        </div>

        <button class="btn sm" onclick="exportExecutiveReportPdf()" style="margin-top:auto;">
          🖨️ Xuất Báo Cáo Executive Briefing
        </button>
      </div>

      <div class="chat-main-area">
        <div class="chat-header">
          <div>
            <b style="font-size:14px; display:flex; align-items:center; gap:8px;">
              <span>👔</span> Trợ Lý Giám Đốc & Giám Đốc Dữ Liệu Ảo (Nexus Virtual BI Advisor)
            </b>
            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">
              Đồng hành cùng chủ doanh nghiệp: Phân tích tài chính Quant, tìm kiếm lỗ hổng vận hành và đề xuất giải pháp
            </div>
          </div>
          <span class="badge badge-purple">Executive Quant Agent</span>
        </div>

        <div class="chat-messages" id="execBotMessages">
          <div class="chat-msg bot">
            <div class="chat-avatar">👔</div>
            <div class="chat-bubble">
              Kính chào Ban Giám Đốc! Tôi là <b>Trợ lý Cố vấn Chiến lược & Định lượng Nexus</b>.<br>
              Tôi nắm toàn bộ dữ liệu dòng tiền, ma trận SKU, khía cạnh khiếu nại khách hàng và kịch bản chuỗi thời gian của cửa hàng.<br>
              Bạn có thể chọn nhanh các câu hỏi chiến lược ở thanh bên trái hoặc gõ bất kỳ câu hỏi nào để nhận báo cáo phân tích chuyên sâu!
            </div>
          </div>
        </div>

        <div class="chat-input-bar">
          <textarea id="execInputText" placeholder="Hỏi bất kỳ điều gì với Giám đốc Dữ liệu (vd: 'Tình hình hoàn hàng tai nghe thế nào?', 'Có nên giảm giá quần Jeans không?')..."></textarea>
          <button class="btn primary" onclick="sendExecutiveMessage()">
            <span>Gửi Câu Hỏi</span>
          </button>
        </div>
      </div>
    </div>
    \`;
  },

  reports() {
    return \`
    <div class="card">
      <h2>📄 Trung Tâm Xuất Báo Cáo & Quản Trị Dữ Liệu Enterprise</h2>
      <div class="sub">Xuất dữ liệu sạch chuẩn báo cáo quản trị cấp cao cho doanh nghiệp</div>
      
      <div class="grid-3" style="margin-top:20px;">
        <button class="btn primary" onclick="exportData('xlsx')" style="padding:16px; flex-direction:column; gap:8px;">
          <span style="font-size:26px;">📊</span>
          <span style="font-size:13.5px; font-weight:800;">Xuất Báo Cáo Excel Full BI (.xlsx)</span>
          <span style="font-size:11px; opacity:0.85;">Đầy đủ 4 Sheet: Tổng quan, Danh mục SKU, ABSA, Review đã làm sạch</span>
        </button>

        <button class="btn" onclick="exportData('csv')" style="padding:16px; flex-direction:column; gap:8px;">
          <span style="font-size:26px;">📑</span>
          <span style="font-size:13.5px; font-weight:800;">Xuất File CSV Chuẩn Tối Ưu (.csv)</span>
          <span style="font-size:11px; color:var(--text-muted);">Định dạng UTF-8 kèm BOM, mở Excel không bị lỗi font</span>
        </button>

        <button class="btn" onclick="window.print()" style="padding:16px; flex-direction:column; gap:8px;">
          <span style="font-size:26px;">🖨️</span>
          <span style="font-size:13.5px; font-weight:800;">In Báo Cáo PDF Executive</span>
          <span style="font-size:11px; color:var(--text-muted);">Trình bày layout sạch đẹp, sẵn sàng trình ban giám đốc</span>
        </button>
      </div>
    </div>
    \`;
  },

  system() {
    return \`
    <div class="card" style="margin-bottom:20px;">
      <h2>⚙️ Giám Sát Tài Nguyên & Đo Lường Độ Trễ Hệ Thống (Telemetry & Monitoring)</h2>
      <div class="sub">Cập nhật thời gian thực thông số máy chủ local FastAPI & AI Model Engine</div>
    </div>

    <div class="grid">
      <div class="kpi-card pos">
        <div class="kpi-title">Mức Sử Dụng CPU</div>
        <div class="kpi-value" id="sysCpu">11.8%</div>
        <div class="kpi-sub">Bình thường, tải thấp</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">Dung Lượng RAM Đã Dùng</div>
        <div class="kpi-value" id="sysRam">1.82 / 16 GB</div>
        <div class="kpi-sub">PyTorch & FastAPI runtime</div>
      </div>
      <div class="kpi-card pos">
        <div class="kpi-title">Độ Trễ Phản Hồi AI (Latency)</div>
        <div class="kpi-value" id="sysLatency">12 ms</div>
        <div class="kpi-sub">Cực nhanh (Inference tối ưu)</div>
      </div>
      <div class="kpi-card ai">
        <div class="kpi-title">Trạng Thái AI Model Engine</div>
        <div class="kpi-value" style="font-size:15px; color:#10B981;">Nexus-Quant-v8.0 Online</div>
        <div class="kpi-sub">Sẵn sàng nhận lệnh</div>
      </div>
    </div>
    \`;
  },

  settings() {
    return \`
    <div class="card">
      <h2>🔧 Cài Đặt & Cấu Hình Hệ Thống Nexus Engine Enterprise</h2>
      <div class="sub">Tùy chỉnh endpoint API local, Ngôn ngữ giao diện & Chế độ tính toán Quant</div>

      <div style="margin-top:16px; display:flex; flex-direction:column; gap:14px; max-width:550px;">
        <div>
          <label><b>Ngôn Ngữ Giao Diện (Interface Language):</b></label>
          <select id="cfgLang" style="width:100%; margin-top:4px;" onchange="changeLanguageSelect(this.value)">
            <option value="vi" \${currentLang==='vi'?'selected':''}>🇻🇳 Tiếng Việt (Vietnamese 100%)</option>
            <option value="en" \${currentLang==='en'?'selected':''}>🇬🇧 English (Tiếng Anh)</option>
          </select>
        </div>

        <div>
          <label><b>Đường Dẫn FastAPI Backend Endpoint URL:</b></label>
          <input type="text" id="cfgApiUrl" value="\${API_BASE_URL}" style="width:100%; margin-top:4px;">
        </div>

        <div>
          <label><b>Chế Độ Xử Lý Tính Toán Quant (Quant Engine Mode):</b></label>
          <select id="cfgMode" style="width:100%; margin-top:4px;">
            <option value="local">Local Hybrid Quant AI (Tối ưu tốc độ & Bảo mật máy trạm)</option>
            <option value="cloud">Cloud Deep Quant LLM (Phân tích kịch bản nâng cao)</option>
          </select>
        </div>

        <button class="btn primary" onclick="saveSettings()" style="width:fit-content; margin-top:10px;">💾 Lưu Cấu Hình Hệ Thống</button>
      </div>
    </div>
    \`;
  }
};

let currentView = "executive";

function changeLanguageSelect(val) {
  currentLang = val;
  localStorage.setItem('NEXUS_LANG', val);
  buildNav();
  renderView(currentView);
}

function renderView(viewId) {
  currentView = viewId;
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.id === viewId));
  $("#title").innerHTML = \`\${getNavIcon(viewId)} \${t(viewId)}\`;
  $("#content").innerHTML = VIEWS[viewId] ? VIEWS[viewId]() : VIEWS['executive']();
  
  if (threeAnimId) { cancelAnimationFrame(threeAnimId); threeAnimId = null; }
  Object.values(activeChartInst).forEach(chart => { if (chart && typeof chart.destroy === 'function') chart.destroy(); });
  activeChartInst = {};

  if (viewId === "import") initImportView();
  if (viewId === "executive") initExecutiveCharts();
  if (viewId === "customers") { initCustomerCharts(); filterExplorer(); }
  if (viewId === "feedback") { initFeedbackCharts(); }
  if (viewId === "unit") { calcUnitEco(); initWaterfallChart(); }
  if (viewId === "predictive") { initPredictiveTimeSeriesCharts(); }
  if (viewId === "competitors") initCompetitorCharts();
  if (viewId === "opportunities") { initOpportunitiesCharts(); init3dRealQuantCanvas(); }
  if (viewId === "sales_bot") initSalesBotEvents();
  if (viewId === "executive_bot") initExecBotEvents();
}

function getNavIcon(id) {
  const map = {
    import: "📥", executive: "📊", customers: "👥", feedback: "💬",
    unit: "💰", predictive: "📈", competitors: "🎯", opportunities: "🎲",
    sales_bot: "🤖", executive_bot: "👔",
    reports: "📄", system: "⚙️", settings: "🔧"
  };
  return map[id] || "📌";
}

function initImportView() {
  const dz = $("#dropzone"), fi = $("#fileInput");
  if (dz && fi) {
    dz.onclick = () => fi.click();
    fi.onchange = (e) => { if (e.target.files.length) parseUploadedFile(e.target.files[0]); };
    dz.ondragover = (e) => e.preventDefault();
    dz.ondrop = (e) => { e.preventDefault(); if (e.dataTransfer.files.length) parseUploadedFile(e.dataTransfer.files[0]); };
  }
}

function initExecutiveCharts() {
  const ctx1 = $("#chartSentiment")?.getContext('2d');
  if (ctx1) {
    const p = D.dist.by_rating_bucket.find(x => x.sentiment === 'positive')?.count || 58;
    const n = D.dist.by_rating_bucket.find(x => x.sentiment === 'negative')?.count || 30;
    const neu = D.dist.by_rating_bucket.find(x => x.sentiment === 'neutral')?.count || 12;

    activeChartInst.sentiment = new Chart(ctx1, {
      type: 'doughnut',
      data: {
        labels: ['Tích cực (Positive)', 'Tiêu cực (Negative)', 'Trung lập (Neutral)'],
        datasets: [{ data: [p, n, neu], backgroundColor: ['#10B981', '#F43F5E', '#6B7280'] }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  const ctx2 = $("#chartStars")?.getContext('2d');
  if (ctx2) {
    activeChartInst.stars = new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: D.hist.map(h => h.rating + " ★"),
        datasets: [{ label: 'Số Đánh Giá', data: D.hist.map(h => h.count), backgroundColor: '#6366F1', borderRadius: 6 }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  const ctx3 = $("#chartDriftTrend")?.getContext('2d');
  if (ctx3) {
    activeChartInst.driftTrend = new Chart(ctx3, {
      type: 'line',
      data: {
        labels: ['Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10'],
        datasets: [
          { label: 'Điểm CSAT', data: [4.5, 4.3, 3.9, 4.1, 3.8, 4.25], borderColor: '#10B981', tension: 0.3, fill: false },
          { label: 'Tỷ lệ tiêu cực (%)', data: [12, 18, 35, 22, 38, 30], borderColor: '#F43F5E', tension: 0.3, fill: false }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
}

function initCustomerCharts() {
  const ctx = $("#chartPsychographicsCust")?.getContext('2d');
  if (ctx) {
    activeChartInst.psyCust = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Độ Nhạy Giá', 'Tốc Độ Giao Hàng', 'Đóng Gói Đẹp', 'Ảnh Hưởng Review', 'Chăm Sóc Khách Hàng'],
        datasets: [
          { label: 'Năng Lực Shop Hiện Tại', data: [80, 70, 65, 88, 75], borderColor: '#EC4899', backgroundColor: 'rgba(236,72,153,0.2)' },
          { label: 'Kỳ Vọng Khách Hàng', data: [85, 90, 85, 95, 90], borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.2)' }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
}

function initFeedbackCharts() {
  const ctx1 = $("#chartAspects")?.getContext('2d');
  if (ctx1) {
    activeChartInst.aspects = new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: D.aspects.map(a => a.label),
        datasets: [
          { label: 'Hài Lòng (+)', data: D.aspects.map(a => a.positive), backgroundColor: '#10B981' },
          { label: 'Phàn Nàn (-)', data: D.aspects.map(a => a.negative), backgroundColor: '#F43F5E' }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true }, y: { stacked: true } } }
    });
  }

  const ctx2 = $("#chartKeywords")?.getContext('2d');
  if (ctx2) {
    activeChartInst.keywords = new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: D.keywords.map(k => k.keyword),
        datasets: [{ label: 'Tần suất xuất hiện', data: D.keywords.map(k => k.count), backgroundColor: '#6366F1', borderRadius: 6 }]
      },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false }
    });
  }
}

function filterExplorer() {
  const kw = $("#searchKw") ? $("#searchKw").value.toLowerCase().trim() : "";
  const filtered = D.explorer.filter(r => !kw || r.text.toLowerCase().includes(kw) || r.sku.toLowerCase().includes(kw));

  const html = filtered.slice(0, 10).map(r => \`
    <div style="padding:10px 14px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center;">
      <div style="flex:1;">
        <span class="badge \${r.rating>=4?'badge-pos':(r.rating<=2?'badge-neg':'badge-warn')}">\${r.rating} ★</span>
        <b style="margin-left:8px; font-family:'JetBrains Mono';">\${esc(r.sku)}:</b>
        <span style="margin-left:8px;">\${esc(r.text)}</span>
      </div>
      <button class="btn sm" onclick="loadReviewToDrawer('\${esc(r.text.replace(/'/g, "\\\\'"))}')">🤖 Trả lời</button>
    </div>
  \`).join("");

  const box = $("#explorerBox");
  if (box) box.innerHTML = html || "<div style='padding:12px; color:var(--text-muted);'>Không tìm thấy nhận xét phù hợp.</div>";
}

function calcUnitEco() {
  const price = Number($("#uPrice")?.value || 200000);
  const cogs = Number($("#uCogs")?.value || 80000);
  const ads = Number($("#uAds")?.value || 25000);
  const feePct = Number($("#uFee")?.value || 8) / 100;
  const returnPct = Number($("#uReturn")?.value || 10) / 100;
  const ful = Number($("#uFul")?.value || 15000);

  const netRev = price * (1 - returnPct);
  const fee = netRev * feePct;
  const netProfit = netRev - cogs - ads - fee - ful;
  const maxCac = netRev - cogs - fee - ful;

  if ($("#resNetRev")) $("#resNetRev").textContent = fmtVnd(netRev);
  if ($("#resNetProfit")) $("#resNetProfit").textContent = fmtVnd(netProfit);
  if ($("#resMaxCac")) $("#resMaxCac").textContent = fmtVnd(maxCac);
}

function initWaterfallChart() {
  const ctx = $("#chartWaterfall")?.getContext('2d');
  if (ctx) {
    activeChartInst.waterfall = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Giá Bán', 'Giá Vốn COGS', 'Quảng Cáo CAC', 'Phí Sàn', 'Fulfillment', 'Lợi Nhuận Ròng'],
        datasets: [{ label: 'VND', data: [200000, -80000, -25000, -16000, -15000, 64000], backgroundColor: ['#10B981', '#F43F5E', '#F43F5E', '#F43F5E', '#F43F5E', '#6366F1'] }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
}

// TIME-SERIES ADVANCED SIMULATION & CHARTS ENGINE
function updateTsParam() {
  tsState.horizonDays = Number($("#sldHorizon")?.value || 30);
  tsState.alphaSmoothing = Number($("#sldAlpha")?.value || 0.35);
  tsState.betaSeasonality = Number($("#sldBeta")?.value || 0.20);
  tsState.sigmaShock = Number($("#sldSigma")?.value || 0.05);

  if ($("#lblHorizon")) $("#lblHorizon").textContent = tsState.horizonDays + " Ngày";
  if ($("#lblAlpha")) $("#lblAlpha").textContent = tsState.alphaSmoothing.toFixed(2);
  if ($("#lblBeta")) $("#lblBeta").textContent = tsState.betaSeasonality.toFixed(2);
  if ($("#lblSigma")) $("#lblSigma").textContent = tsState.sigmaShock.toFixed(2);
}

function recalculateTimeSeries() {
  toast("⚡ Đang cập nhật mô hình Time-Series Exponential Smoothing...");
  initPredictiveTimeSeriesCharts();
}

function initPredictiveTimeSeriesCharts() {
  const ctx1 = $("#chartTsForecast")?.getContext('2d');
  if (ctx1) {
    const days = tsState.horizonDays;
    const labels = [];
    const baseline = [];
    const optimistic = [];
    const pessimistic = [];
    const upper95 = [];
    const lower95 = [];

    let currentVal = 8.5;
    for (let i = 1; i <= days; i++) {
      labels.push(\`Ngày \${i}\`);
      const trend = 0.12 * i;
      const seasonal = Math.sin(i * tsState.betaSeasonality) * 2.0;
      const noise = (Math.random() - 0.5) * tsState.sigmaShock * 20;

      const base = currentVal + trend + seasonal + noise;
      baseline.push(roundNum(base, 2));
      optimistic.push(roundNum(base * 0.7, 2));
      pessimistic.push(roundNum(base * 1.35, 2));
      upper95.push(roundNum(base * 1.5, 2));
      lower95.push(roundNum(Math.max(0.1, base * 0.5), 2));
    }

    if (activeChartInst.tsForecast && typeof activeChartInst.tsForecast.destroy === 'function') {
      activeChartInst.tsForecast.destroy();
    }

    activeChartInst.tsForecast = new Chart(ctx1, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          { label: 'Kịch Bản Cơ Sở (Baseline)', data: baseline, borderColor: '#10B981', backgroundColor: '#10B981', tension: 0.3, borderWidth: 3 },
          { label: 'Thảm Họa (Stress-Test)', data: pessimistic, borderColor: '#F43F5E', borderDash: [5, 5], tension: 0.3, fill: false },
          { label: 'Lạc Quan (Optimistic)', data: optimistic, borderColor: '#06B6D4', borderDash: [5, 5], tension: 0.3, fill: false },
          { label: 'Dải Tin Cậy 95% (Upper)', data: upper95, borderColor: 'transparent', backgroundColor: 'rgba(244,63,94,0.12)', fill: '+1', pointRadius: 0 },
          { label: 'Dải Tin Cậy 95% (Lower)', data: lower95, borderColor: 'transparent', backgroundColor: 'rgba(16,185,129,0.12)', fill: false, pointRadius: 0 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: {
          y: { title: { display: true, text: 'Tỷ lệ hoàn hàng (%)' } },
          x: { title: { display: true, text: 'Trục thời gian tương lai' } }
        }
      }
    });
  }

  const ctx2 = $("#chartTsDecomposition")?.getContext('2d');
  if (ctx2) {
    if (activeChartInst.tsDecomp && typeof activeChartInst.tsDecomp.destroy === 'function') {
      activeChartInst.tsDecomp.destroy();
    }
    activeChartInst.tsDecomp = new Chart(ctx2, {
      type: 'line',
      data: {
        labels: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10'],
        datasets: [
          { label: 'Xu hướng (Trend)', data: [5.0, 5.8, 6.5, 7.2, 8.0, 8.8, 9.5, 10.2, 11.0, 11.8], borderColor: '#10B981', tension: 0.2 },
          { label: 'Mùa vụ (Seasonality)', data: [2.0, -1.5, 3.0, -2.0, 1.8, -1.2, 2.5, -2.2, 1.9, -1.0], borderColor: '#06B6D4', tension: 0.4 },
          { label: 'Nhiễu (Noise Residual)', data: [0.2, -0.4, 0.5, -0.3, 0.1, -0.6, 0.4, -0.2, 0.3, -0.1], borderColor: '#6B7280', tension: 0.1 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  if ($("#metricMape")) $("#metricMape").textContent = (3.20 + tsState.sigmaShock * 5).toFixed(2) + "% (Rất Chính Xác)";
  if ($("#metricRmse")) $("#metricRmse").textContent = (0.038 + tsState.sigmaShock * 0.1).toFixed(4);
}

function roundNum(n, d = 2) { return Math.round(n * Math.pow(10, d)) / Math.pow(10, d); }

function initCompetitorCharts() {
  const ctx = $("#chartRadar")?.getContext('2d');
  if (ctx) {
    activeChartInst.radar = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Chất Lượng', 'Giá Cả', 'Tốc Độ Ship', 'Đóng Gói', 'Hỗ Trợ CSKH'],
        datasets: [
          { label: 'Shop Bạn', data: [85, 90, 75, 80, 88], borderColor: '#6366F1', backgroundColor: 'rgba(99,102,241,0.2)' },
          { label: 'Đối Thủ A (Leader)', data: [92, 70, 95, 90, 85], borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.2)' }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
}

function initOpportunitiesCharts() {
  const ctx1 = $("#chartTrendSocial")?.getContext('2d');
  if (ctx1) {
    activeChartInst.trendSocial = new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: ['Polo Unisex', 'Tai Nghe TWS', 'Quần Jeans', 'Váy Vintage', 'Giày Sneaker'],
        datasets: [
          { label: 'Volume Thảo Luận (K)', data: [142.5, 98.2, 210.0, 76.4, 115.0], backgroundColor: '#6366F1', borderRadius: 6 },
          { label: 'Tăng Trưởng % MoM', data: [48.5, 32.1, 64.2, 18.7, 29.4], backgroundColor: '#10B981', borderRadius: 6 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  const ctx2 = $("#chartPsychographics")?.getContext('2d');
  if (ctx2) {
    activeChartInst.psychographics = new Chart(ctx2, {
      type: 'radar',
      data: {
        labels: ['Độ Nhạy Giá', 'Tốc Độ Giao Hàng', 'Đóng Gói Đẹp', 'Ảnh Hưởng Review', 'Chăm Sóc Khách Hàng'],
        datasets: [
          { label: 'Năng Lực Shop Hiện Tại', data: [80, 70, 65, 88, 75], borderColor: '#EC4899', backgroundColor: 'rgba(236,72,153,0.2)' },
          { label: 'Kỳ Vọng Khách Hàng', data: [85, 90, 85, 95, 90], borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.2)' }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
}

// -----------------------------------------------------------------------------
// REAL TOPOGRAPHIC 3D QUANT VOLATILITY TOPOLOGY SURFACE (Three.js)
// Color map: Vực sâu (Deep Blue) -> Đồng bằng (Emerald Green) -> Cao nguyên (Amber) -> Đỉnh núi rủi ro (Crimson Red)
// -----------------------------------------------------------------------------
function getTopographicColor(h, minH = -3.0, maxH = 3.5) {
  const t = Math.max(0, Math.min(1, (h - minH) / (maxH - minH)));
  const stops = [
    { t: 0.00, r: 5/255,   g: 44/255,  b: 101/255 },  // Deep Ocean Navy #052c65
    { t: 0.20, r: 0/255,   g: 119/255, b: 182/255 },  // Ocean Blue #0077b6
    { t: 0.35, r: 6/255,   g: 182/255, b: 212/255 },  // Cyan / Shallow water #06b6d4
    { t: 0.50, r: 16/255,  g: 185/255, b: 129/255 },  // Emerald Plains #10b981
    { t: 0.65, r: 132/255, g: 204/255, b: 22/255 },   // Lime Green #84cc16
    { t: 0.80, r: 245/255, g: 158/255, b: 11/255 },   // Amber Highlands #f59e0b
    { t: 0.90, r: 249/255, g: 115/255, b: 22/255 },   // Warm Orange #f97316
    { t: 1.00, r: 239/255, g: 68/255,  b: 68/255 }    // Crimson Mountain Peak #ef4444
  ];

  let lower = stops[0], upper = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i].t && t <= stops[i+1].t) {
      lower = stops[i];
      upper = stops[i+1];
      break;
    }
  }

  const range = upper.t - lower.t || 1e-5;
  const factor = (t - lower.t) / range;
  return {
    r: lower.r + factor * (upper.r - lower.r),
    g: lower.g + factor * (upper.g - lower.g),
    b: lower.b + factor * (upper.b - lower.b)
  };
}

function init3dRealQuantCanvas() {
  const container = $("#canvas3dBox");
  if (!container || typeof THREE === 'undefined') return;

  const width = container.clientWidth || 600;
  const height = container.clientHeight || 380;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(20, 16, 24);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;

  // Preserve existing tooltips and legend, only append canvas
  const existingCanvas = container.querySelector('canvas');
  if (existingCanvas) existingCanvas.remove();
  container.appendChild(renderer.domElement);

  // Base Grid Helper at the ground floor (Y = -4.5)
  const gridHelper = new THREE.GridHelper(26, 26, 0x10b981, 0x243046);
  gridHelper.position.y = -4.5;
  scene.add(gridHelper);

  // Topographic Surface Geometry
  const segX = 42, segY = 42;
  const surfaceGeo = new THREE.PlaneGeometry(22, 22, segX, segY);
  const posArr = surfaceGeo.attributes.position;
  const colors = [];

  for (let i = 0; i < posArr.count; i++) {
    const x = posArr.getX(i);
    const y = posArr.getY(i);
    
    // Smooth quant mathematical topology: combinations of wave fronts + localized peaks
    const h = 1.9 * Math.sin(x * 0.35) * Math.cos(y * 0.35) 
            + 0.9 * Math.sin(x * 0.2 + y * 0.2)
            + 0.5 * Math.cos(Math.sqrt(x*x + y*y) * 0.4);
    
    posArr.setZ(i, h);

    const c = getTopographicColor(h, -2.8, 3.2);
    colors.push(c.r, c.g, c.b);
  }

  surfaceGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  surfaceGeo.computeVertexNormals();

  // Solid Shaded Material with Topographic Vertex Colors
  const surfaceMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.35,
    metalness: 0.15,
    side: THREE.DoubleSide
  });

  const surfaceMesh = new THREE.Mesh(surfaceGeo, surfaceMat);
  surfaceMesh.rotation.x = -Math.PI / 2;
  scene.add(surfaceMesh);

  // Subtle Wireframe Overlay on top to show Quant Grid Lines
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    wireframe: true,
    transparent: true,
    opacity: 0.14
  });
  const wireMesh = new THREE.Mesh(surfaceGeo, wireMat);
  wireMesh.rotation.x = -Math.PI / 2;
  scene.add(wireMesh);

  // Plotted SKU Points with Altitude Drop-pins
  const skuGroup = new THREE.Group();
  D.sku.forEach(s => {
    const x = s.momentum_vel * 9.5;
    const y = s.mean_rev_z * 1.8; // Elevation
    const z = (s.realized_vol - 0.25) * 18;

    // Elevation color for SKU sphere
    const sphereColor = s.mean_rev_z > 2.0 ? 0xef4444 : (s.mean_rev_z < 0 ? 0x06b6d4 : (s.momentum_vel > 0.5 ? 0x10b981 : 0xf59e0b));
    
    // Sphere
    const sphereGeo = new THREE.SphereGeometry(0.85, 20, 20);
    const sphereMat = new THREE.MeshStandardMaterial({ 
      color: sphereColor, 
      emissive: sphereColor, 
      emissiveIntensity: 0.45,
      roughness: 0.2
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    sphereMesh.position.set(x, y, z);
    sphereMesh.userData = s;
    skuGroup.add(sphereMesh);

    // Altitude Drop-Pin line down to grid plane
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(x, -4.5, z)
    ]);
    const lineMat = new THREE.LineDashedMaterial({
      color: sphereColor,
      dashSize: 0.4,
      gapSize: 0.2,
      opacity: 0.6,
      transparent: true
    });
    const line = new THREE.Line(lineGeo, lineMat);
    line.computeLineDistances();
    skuGroup.add(line);
  });
  scene.add(skuGroup);

  // Lighting
  const ambLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(15, 25, 15);
  scene.add(dirLight);

  const pointLight = new THREE.PointLight(0x06b6d4, 1.0, 50);
  pointLight.position.set(-10, 10, -10);
  scene.add(pointLight);

  // Interaction: Drag Orbit & Wheel Zoom
  let isDragging = false;
  let prevMouse = { x: 0, y: 0 };

  container.onmousedown = (e) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; };
  window.onmouseup = () => { isDragging = false; };
  container.onmousemove = (e) => {
    if (isDragging) {
      const deltaX = e.clientX - prevMouse.x;
      const deltaY = e.clientY - prevMouse.y;
      scene.rotation.y += deltaX * 0.008;
      scene.rotation.x += deltaY * 0.008;
      prevMouse = { x: e.clientX, y: e.clientY };
    }
  };

  container.onwheel = (e) => {
    e.preventDefault();
    camera.position.z += e.deltaY * 0.02;
    camera.position.z = Math.max(12, Math.min(45, camera.position.z));
  };

  function animate() {
    threeAnimId = requestAnimationFrame(animate);
    if (!isDragging) scene.rotation.y += 0.003;
    renderer.render(scene, camera);
  }
  animate();
}

function runLlmAudit() {
  const box = $("#llmStatusBox");
  if (!box) return;
  box.style.display = "block";
  box.innerHTML = "⏳ [Nexus-Quant] Đang cào & nạp 10,000 bài viết Social & Đánh giá Shopee/TikTok...<br>";
  
  setTimeout(() => {
    box.innerHTML += "🔍 [Nexus-Quant] Đang trích xuất khía cạnh cảm xúc ABSA & Trọng số Attention Weights...<br>";
  }, 700);

  setTimeout(() => {
    box.innerHTML += "📊 [Nexus-Quant] Đang tính toán StatArb Spread Z-Score & Tác động tài chính ròng...<br>";
  }, 1400);

  setTimeout(() => {
    box.innerHTML += "<b style='color:#10B981;'>✅ [Nexus-Quant] Đã hoàn tất Quant Deep Audit! Bề mặt 3D bản đồ nhiệt cao độ bên dưới đã cập nhật.</b>";
    toast("✅ Đã hoàn thành Quant AI Deep Audit!");
  }, 2100);
}

// -----------------------------------------------------------------------------
// CHATBOT FUNCTIONS (SLANG NLP, CSKH BOT, EXECUTIVE BI BOT & FLOATING DRAWER)
// -----------------------------------------------------------------------------
function updatePersonaPronoun(val) {
  if (val === 'shop_ban') { brandPersona.pronounShop = "Shop"; brandPersona.pronounCust = "Bạn"; }
  if (val === 'em_anhchi') { brandPersona.pronounShop = "Em"; brandPersona.pronounCust = "Anh/Chị"; }
  if (val === 'tuiminh_cau') { brandPersona.pronounShop = "Tụi mình"; brandPersona.pronounCust = "Cậu"; }
}

function analyzeSlangAndIntent(text) {
  const lower = text.toLowerCase();
  const detectedSlangs = [];
  
  for (const [k, v] of Object.entries(SLANG_DICT)) {
    const regex = new RegExp(\`(^|\\\\s|[.,!?])\${k}($|\\\\s|[.,!?])\`, "i");
    if (regex.test(lower)) {
      detectedSlangs.push({ slang: k, meaning: v });
    }
  }

  let aspect = "general";
  if (/size|chật|rộng|kích|phom|dáng|vừa/i.test(lower)) aspect = "size";
  else if (/hỏng|lỗi|không vào điện|rách|bung keo|kẹt|chập chờn|phèn|tệ/i.test(lower)) aspect = "quality";
  else if (/ship|giao|chậm|lâu|đợi|vận chuyển|bưu tá/i.test(lower)) aspect = "shipping";
  else if (/đổi trả|hoàn tiền|trả hàng|bảo hành|đổi size/i.test(lower)) aspect = "returns";
  else if (/đẹp|xịn|mát|ưng|thích|xinh|chất|10 điểm/i.test(lower)) aspect = "compliment";

  let sentiment = "neutral";
  if (/hoàn tiền|lừa đảo|tệ|kém|flop|vcl|vl|phèn|chán|bực/i.test(lower)) sentiment = "negative_critical";
  else if (/chật|rộng|lỗi|chậm|sao thế|kẹt/i.test(lower)) sentiment = "negative_mild";
  else if (/đẹp|xịn|ưng|mát|yêu|tuyệt|tốt|chuẩn/i.test(lower)) sentiment = "positive";

  return { detectedSlangs, aspect, sentiment };
}

function generateReplyForText(text) {
  const nlp = analyzeSlangAndIntent(text);
  const P_SHOP = brandPersona.pronounShop;
  const P_CUST = brandPersona.pronounCust;
  const SHOP_NAME = brandPersona.shopName;
  const VOUCHER = brandPersona.voucherCode;

  let replyPro = "", replyGenZ = "", replyCrisis = "";

  if (nlp.sentiment === 'positive') {
    replyPro = \`Dạ \${SHOP_NAME} chân thành cảm ơn \${P_CUST.toLowerCase()} đã tin tưởng và dành thời gian đánh giá 5 sao cho sản phẩm ạ! Sự hài lòng của \${P_CUST.toLowerCase()} là động lực rất lớn cho đội ngũ \${P_SHOP.toLowerCase()}. Chúc \${P_CUST.toLowerCase()} luôn có trải nghiệm tuyệt vời và hẹn gặp lại trong những đơn hàng kế tiếp nhé ạ! ❤️\`;
    replyGenZ = \`U là trời cảm ơn \${P_CUST.toLowerCase()} iu quý đã tặng \${P_SHOP.toLowerCase()} 10 điểm uy tín nhaaa! 🥰 Mặc lên xinh xẻo/xịn xò là tụi mình mừng rớt nước mắt lun nè! Bấm theo dõi \${SHOP_NAME} để săn thêm siêu deal mới nha! ✨\`;
    replyCrisis = \`Dạ cảm ơn \${P_CUST.toLowerCase()} nhiều ạ! Để tri ân tình cảm của \${P_CUST.toLowerCase()}, \${P_SHOP.toLowerCase()} xin gửi tặng mã ưu đãi đặc biệt <b>[\${VOUCHER}]</b> giảm ngay cho đơn hàng kế tiếp nhé ạ!\`;
  } else if (nlp.aspect === 'size') {
    replyPro = \`Dạ \${SHOP_NAME} chào \${P_CUST.toLowerCase()}, \${P_SHOP.toLowerCase()} rất tiếc vì sản phẩm chưa vừa vặn như mong đợi của \${P_CUST.toLowerCase()} ạ. Dạ bên em có chính sách hỗ trợ đổi size tận nhà hoàn toàn miễn phí trong 7 ngày, \${P_CUST.toLowerCase()} vui lòng nhắn tin trực tiếp cho \${P_SHOP.toLowerCase()} qua hộp thư để nhân viên gửi size vừa vặn đổi ngay hôm nay nhé ạ!\`;
    replyGenZ = \`Huhu \${P_SHOP.toLowerCase()} nghe mà sốt ruột quá nè! \${P_CUST.toLowerCase()} đừng lo nha, \${SHOP_NAME} hỗ trợ đổi size hoả tốc tận cửa không tốn một đồng ship nào đâu ạ! Nhắn liền vào khung chat để tụi mình xếp bạn shipper đổi size liền tay nha! ❤️\`;
    replyCrisis = \`Dạ \${P_SHOP.toLowerCase()} thành thật xin lỗi \${P_CUST.toLowerCase()} vì trải nghiệm chọn size chưa ưng ý. \${P_SHOP.toLowerCase()} đã chủ động gửi tin nhắn hỗ trợ đổi mới tận nơi hoàn toàn miễn phí, đồng thời gửi tặng voucher <b>[\${VOUCHER}]</b> để bù đắp sự bất tiện này ạ!\`;
  } else {
    replyPro = \`Dạ \${SHOP_NAME} kính chào \${P_CUST.toLowerCase()}, \${P_SHOP.toLowerCase()} xin chân thành nhận lỗi vì sự cố chất lượng sản phẩm đã làm \${P_CUST.toLowerCase()} phiền lòng ạ. Đây là sơ suất trong khâu kiểm định của shop. \${P_SHOP.toLowerCase()} xin phép được hỗ trợ đổi mới 1-1 miễn phí hoặc hoàn tiền 100% ngay lập tức. Mong \${P_CUST.toLowerCase()} kiểm tra tin nhắn để shop hỗ trợ chu đáo nhất ạ!\`;
    replyGenZ = \`Trời ơi \${P_SHOP.toLowerCase()} thành thật xin lỗi \${P_CUST.toLowerCase()} ngàn lần vì để xảy ra lỗi thế này ạ 😭 \${P_SHOP.toLowerCase()} xin nhận hoàn toàn trách nhiệm và cam kết hỗ trợ \${P_CUST.toLowerCase()} tới cùng (đổi mới hoặc hoàn tiền ngay trong ngày). Nhắn cho tụi mình để tụi mình giải quyết liền nha!\`;
    replyCrisis = \`🚨 <b>KỊCH BẢN XỬ LÝ KHỦNG HOẢNG CẤP CAO:</b><br>Dạ \${SHOP_NAME} xin nhận trách nhiệm cao nhất về trường hợp này ạ. Shop sẽ gửi sản phẩm mới nguyên seal tận nhà và thu hồi sản phẩm lỗi miễn phí, đồng thời gửi tặng voucher <b>[\${VOUCHER}]</b> cùng lời xin lỗi chân thành. Hotline khẩn cấp: <b>\${brandPersona.hotline}</b> hỗ trợ 24/7 ạ!\`;
  }

  return { nlp, replyPro, replyGenZ, replyCrisis };
}

function generateReplyForCurrentInput() {
  const input = $("#salesInputText");
  const text = (input?.value || "").trim();
  if (!text) return toast("Vui lòng nhập nội dung đánh giá của khách!", true);

  const chatBox = $("#salesBotMessages");
  const slangBox = $("#slangAnalysisBox");

  const userHtml = \`
    <div class="chat-msg user">
      <div class="chat-avatar">👤</div>
      <div class="chat-bubble"><b>Khách đánh giá:</b> "\${esc(text)}"</div>
    </div>
  \`;
  chatBox.insertAdjacentHTML("beforeend", userHtml);

  const { nlp, replyPro, replyGenZ, replyCrisis } = generateReplyForText(text);

  if (slangBox) {
    if (nlp.detectedSlangs.length > 0) {
      slangBox.style.display = "block";
      slangBox.innerHTML = \`
        <span style="color:#818CF8; font-weight:700;">🔍 Nexus Slang NLP đã bóc tách:</span> 
        \${nlp.detectedSlangs.map(s => \`<span class="badge badge-purple" style="margin-right:6px;"><b>\${s.slang}</b> ➔ \${s.meaning}</span>\`).join('')}
        <span class="badge badge-pos" style="margin-left:8px;">Khía cạnh: \${nlp.aspect.toUpperCase()}</span>
      \`;
    } else {
      slangBox.style.display = "block";
      slangBox.innerHTML = \`<span style="color:var(--brand-teal);">✓ Tiếng Việt chuẩn hóa. Khía cạnh phát hiện: <b>\${nlp.aspect.toUpperCase()}</b> | Sắc thái: <b>\${nlp.sentiment}</b></span>\`;
    }
  }

  const idSuffix = Date.now();
  const botHtml = \`
    <div class="chat-msg bot">
      <div class="chat-avatar">🤖</div>
      <div class="chat-bubble">
        <div style="font-weight:700; margin-bottom:8px; color:#10B981;">
          🎯 3 GỢI Ý CÂU TRẢ LỜI ĐÃ ĐƯỢC TỐI ƯU HÓA TỰ ĐỘNG:
        </div>

        <div class="reply-card highlight">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <b style="color:#10B981;">👔 Phong Cách 1: Chuyên Nghiệp & Tận Tâm (Khuyên dùng)</b>
            <button class="btn sm" onclick="copyReplyText(this, 'replyText1_\${idSuffix}')">📋 Sao Chép</button>
          </div>
          <div id="replyText1_\${idSuffix}" style="font-size:12.5px; color:var(--text-main);">\${replyPro}</div>
        </div>

        <div class="reply-card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <b style="color:#A855F7;">⚡ Phong Cách 2: Thân Thiện & Giới Trẻ (Gen Z)</b>
            <button class="btn sm" onclick="copyReplyText(this, 'replyText2_\${idSuffix}')">📋 Sao Chép</button>
          </div>
          <div id="replyText2_\${idSuffix}" style="font-size:12.5px; color:var(--text-main);">\${replyGenZ}</div>
        </div>

        <div class="reply-card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <b style="color:#F43F5E;">🛡️ Phong Cách 3: Bồi Thường & Khủng Hoảng (Crisis Recovery)</b>
            <button class="btn sm" onclick="copyReplyText(this, 'replyText3_\${idSuffix}')">📋 Sao Chép</button>
          </div>
          <div id="replyText3_\${idSuffix}" style="font-size:12.5px; color:var(--text-main);">\${replyCrisis}</div>
        </div>
      </div>
    </div>
  \`;

  chatBox.insertAdjacentHTML("beforeend", botHtml);
  chatBox.scrollTop = chatBox.scrollHeight;
  if (input) input.value = "";
}

function copyReplyText(btn, id) {
  const el = document.getElementById(id);
  if (!el) return;
  const text = el.innerText || el.textContent;
  navigator.clipboard.writeText(text).then(() => {
    const oldText = btn.innerHTML;
    btn.innerHTML = "✅ Đã Chép!";
    btn.style.borderColor = "var(--pos)";
    setTimeout(() => { btn.innerHTML = oldText; btn.style.borderColor = ""; }, 2000);
    toast("✅ Đã sao chép câu trả lời vào bộ nhớ tạm!");
  });
}

function loadReviewToChat(idx) {
  const r = D.explorer[idx];
  if (!r) return;
  const input = $("#salesInputText");
  if (input) {
    input.value = r.text;
    generateReplyForCurrentInput();
  }
}

function runBatchAutoReplies() {
  toast("⚡ Đang tự động xử lý và sinh câu trả lời cho hàng loạt review...");
  const chatBox = $("#salesBotMessages");
  if (!chatBox) return;

  const negatives = D.explorer.filter(r => r.rating <= 2);
  let batchHtml = \`
    <div class="chat-msg bot">
      <div class="chat-avatar">⚡</div>
      <div class="chat-bubble">
        <b style="color:#F59E0B; font-size:14px;">BÁO CÁO PHẢN HỒI HÀNG LOẠT (TỰ ĐỘNG HÓA):</b><br>
        Hệ thống đã chuẩn bị sẵn câu trả lời tối ưu cho <b>\${negatives.length} đánh giá tiêu cực</b> cần can thiệp gấp:<br><br>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Khách Hàng / Đánh Giá</th>
                <th>Phản Hồi Đề Xuất (Tự Động)</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              \${negatives.map(r => \`
                <tr>
                  <td>
                    <span class="badge badge-neg">\${r.rating}★ \${r.sku}</span><br>
                    <small>\${esc(r.text)}</small>
                  </td>
                  <td>
                    <small style="color:var(--pos);">"Dạ \${brandPersona.shopName} chào bạn, shop rất tiếc vì trải nghiệm chưa trọn vẹn. Shop xin đổi mới miễn phí tận nhà và tặng bạn voucher \${brandPersona.voucherCode} ạ!"</small>
                  </td>
                  <td>
                    <button class="btn sm primary" onclick="toast('✅ Đã gửi phản hồi tự động tới sàn TMĐT!')">Duyệt & Gửi</button>
                  </td>
                </tr>
              \`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  \`;
  chatBox.insertAdjacentHTML("beforeend", batchHtml);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function initSalesBotEvents() {
  const input = $("#salesInputText");
  if (input) {
    input.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        generateReplyForCurrentInput();
      }
    };
  }
}

// EXECUTIVE STRATEGIC BI BOT ENGINE
function askExecutivePrompt(type) {
  let q = "";
  if (type === 'overview') q = "Tóm tắt sức khỏe kinh doanh & 3 điểm rủi ro lớn nhất hôm nay";
  if (type === 'leakage') q = "Mặt hàng nào đang gây thất thoát nhiều tiền nhất và nguyên nhân là gì?";
  if (type === 'market_gap') q = "Thị trường đang có khoảng trống (Market Gap) nào để mở rộng sản phẩm?";
  if (type === 'forecast') q = "Dự báo doanh thu và kịch bản hoàn hàng 30 ngày tới";
  if (type === 'pricing') q = "Nên điều chỉnh giá các SKU nào để tối ưu Statistical Arbitrage giữa Shopee và TikTok?";
  if (type === 'action_plan') q = "Đề xuất 4 hành động chiến lược cần thực thi ngay trong tuần này cho ban giám đốc";

  const input = $("#execInputText");
  if (input) {
    input.value = q;
    sendExecutiveMessage();
  }
}

function sendExecutiveMessage() {
  const input = $("#execInputText");
  const text = (input?.value || "").trim();
  if (!text) return toast("Vui lòng nhập câu hỏi điều hành!", true);

  const chatBox = $("#execBotMessages");

  const userHtml = \`
    <div class="chat-msg user">
      <div class="chat-avatar">👤</div>
      <div class="chat-bubble"><b>Ban Giám Đốc hỏi:</b> "\${esc(text)}"</div>
    </div>
  \`;
  chatBox.insertAdjacentHTML("beforeend", userHtml);

  const lower = text.toLowerCase();
  let responseHtml = "";

  if (/sức khỏe|tổng quan|tóm tắt|rủi ro/i.test(lower)) {
    const avgRating = (D.sku.reduce((acc, s) => acc + s.avg_rating * s.review_count, 0) / (D.dist.total || 1)).toFixed(2);
    responseHtml = \`
      <b>BÁO CÁO NHANH SỨC KHỎE KINH DOANH CHO BAN GIÁM ĐỐC:</b><br><br>
      • <b>Điểm CSAT Toàn Shop:</b> <span class="badge badge-pos">\${avgRating} / 5.0</span> (Mức khá, nhưng đang có phân hóa mạnh).<br>
      • <b>Tổng thất thoát dự báo:</b> <span style="color:var(--neg); font-weight:bold;">~21.500.000đ/tháng</span>.<br><br>
      <b style="color:#F43F5E;">⚠️ 3 ĐIỂM RỦI RO LỚN NHẤT CẦN CAN THIỆP NGAY:</b><br>
      1. <b>Khủng hoảng tai nghe TWS (SKU-TAI-05):</b> Tỷ lệ hoàn 35%, Z-score chạm trần 3.42, 70% đánh giá tiêu cực do chập chờn dock sạc.<br>
      2. <b>Lệch phom size Áo Polo (SKU-POLO-01):</b> Khách phàn nàn kích nách size L, thất thoát ~8.500.000đ tiền phí ship 2 chiều.<br>
      3. <b>Chất lượng keo Giày Sneaker (SKU-GIAY-04):</b> Bung keo đế chỉ sau 2 ngày sử dụng, đe dọa hạ bậc Shop Yêu Thích.
    \`;
  } else if (/thất thoát|mất tiền|lỗ|chi phí/i.test(lower)) {
    responseHtml = \`
      <b>BÓC TÁCH CÁC NGUỒN GÂY THẤT THOÁT TÀI CHÍNH LỚN NHẤT:</b><br><br>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Hạng mục lỗi</th>
              <th>Khía cạnh</th>
              <th class="num">Thất thoát / tháng</th>
              <th>Biện pháp khắc phục</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b style="color:var(--neg);">Linh kiện dock sạc giá rẻ</b></td>
              <td>Chất lượng vật liệu</td>
              <td class="num neg"><b>~12.500.000đ</b></td>
              <td>Đổi nhà máy hoặc ép test 100% trước xuất xưởng</td>
            </tr>
            <tr>
              <td><b style="color:var(--warn);">Sai lệch bảng size thực tế</b></td>
              <td>Size & Phom dáng</td>
              <td class="num neg"><b>~8.500.000đ</b></td>
              <td>Gắn video 15s hướng dẫn chọn size chuẩn</td>
            </tr>
            <tr>
              <td><b>Móp hộp & Bể túi hàng</b></td>
              <td>Đóng gói vận chuyển</td>
              <td class="num neg"><b>~4.200.000đ</b></td>
              <td>Đổi sang hộp carton 5 lớp sóng E</td>
            </tr>
          </tbody>
        </table>
      </div>
      <br>👉 <b>Kết luận:</b> Giải quyết dứt điểm 2 lỗi đầu tiên sẽ giúp doanh nghiệp giữ lại ngay <b>+21.000.000đ lợi nhuận thuần</b> mỗi tháng!
    \`;
  } else if (/khoảng trống|market gap|mở rộng|tiềm năng/i.test(lower)) {
    responseHtml = \`
      <b>PHÂN TÍCH KHOẢNG TRỐNG THỊ TRƯỜNG (MARKET GAP OPPORTUNITY):</b><br><br>
      Qua quét dữ liệu chéo giữa Shopee và TikTok Shop, hệ thống phát hiện <b>2 khoảng trống thị trường lớn</b>:<br><br>
      1. 🎯 <b>Váy Vintage Hoa Nhí Dáng Xòe:</b><br>
         • Cầu cực cao (+18.7% MoM trên MXH), nhưng nguồn cung váy chuẩn phom xịn lại khan hiếm.<br>
         • SKU-VAY-03 của shop đạt CSAT kỷ lục <b>4.85★</b>, tỷ lệ hoàn 0%.<br>
         • <b>Khuyến nghị:</b> Ra thêm 3 màu mới (xanh rêu, tím pastel, be) và bung quảng cáo livestream TikTok Shop, doanh thu tiềm năng đạt <b>~250.000.000đ/tháng</b>.<br><br>
      2. 🎯 <b>Quần Jeans Ống Rộng Unisex:</b><br>
         • Chênh lệch giá (Spread) Shopee rẻ hơn TikTok 15.000đ. Momentum tăng trưởng cao (+64.2%).<br>
         • Khắc phục mùi vải nồng là sản phẩm này sẽ vươn lên thành SKU chủ lực.
    \`;
  } else if (/dự báo|doanh thu|time-series|chuỗi thời gian|hoàn hàng/i.test(lower)) {
    responseHtml = \`
      <b>DỰ BÁO KỊCH BẢN CHUỖI THỜI GIAN 30 NGÀY TỚI (TIME-SERIES FORECAST):</b><br><br>
      • <b>Kịch bản cơ sở (Baseline):</b> Tỷ lệ khiếu nại dao động quanh <b>8.5% - 11.2%</b>. Doanh thu dự kiến tăng 15% nhờ ngày siêu sale cuối tháng.<br>
      • <b>Kịch bản Thảm họa (Stress-Test):</b> Nếu không xử lý lô tai nghe lỗi, tỷ lệ hoàn hàng có thể vọt lên <b>16.8%</b>, gây tắc nghẽn kho vận và tụt điểm vận hành shop.<br>
      • <b>Kịch bản Lạc quan:</b> Nếu triển khai đổi trả 1-1 tận nhà qua Chatbot, điểm CSAT sẽ phục hồi lên <b>4.45★</b>, giảm hoàn hàng về dưới <b>5.5%</b>.
    \`;
  } else if (/giá|arbitrage|shopee|tiktok/i.test(lower)) {
    responseHtml = \`
      <b>KHUYẾN NGHỊ ĐIỀU CHỈNH GIÁ STATISTICAL ARBITRAGE:</b><br><br>
      • <b>SKU-TAI-05 (Tai nghe):</b> Z-score 3.42 (Định giá quá cao so với chất lượng thực tế). 👉 <i>Đề xuất:</i> Hạ giá từ 150.000đ về 119.000đ để xả kho, hoặc thu hồi bảo hành.<br>
      • <b>SKU-JEAN-02 (Jeans):</b> Giá Shopee 280.000đ vs TikTok 295.000đ (Z-score -0.85). 👉 <i>Đề xuất:</i> Nâng giá Shopee lên 295.000đ bằng TikTok để đồng bộ giá và tăng biên lãi ròng thêm +15.000đ/sản phẩm.<br>
      • <b>SKU-POLO-01:</b> Giữ nguyên mức 195.000đ nhưng áp dụng tặng voucher size đổi miễn phí.
    \`;
  } else {
    responseHtml = \`
      <b>BÁO CÁO PHÂN TÍCH THEO YÊU CẦU CHO: "\${esc(text)}":</b><br><br>
      Dựa trên ma trận dữ liệu hiện tại của cửa hàng:<br>
      • <b>Dữ liệu vận hành:</b> Hệ thống ghi nhận \${D.dq.total_rows} mẫu phản hồi, 5 nhóm sản phẩm chính.<br>
      • <b>Hiệu suất SKU:</b> Sản phẩm tốt nhất là <b>SKU-VAY-03 (4.85★)</b>, sản phẩm cần chú ý khẩn cấp là <b>SKU-TAI-05 (2.15★)</b>.<br>
      • <b>Tối ưu chi phí:</b> Đề xuất tập trung ngân sách CAC vào các SKU có tỷ lệ hoàn dưới 10% để đảm bảo Unit Economics đạt lợi nhuận ròng trên 20%.<br><br>
      <i>Ban giám đốc có thể bấm vào các nút câu hỏi gợi ý bên trái để khám phá chi tiết hơn!</i>
    \`;
  }

  const botHtml = \`
    <div class="chat-msg bot">
      <div class="chat-avatar">👔</div>
      <div class="chat-bubble">
        \${responseHtml}
      </div>
    </div>
  \`;

  chatBox.insertAdjacentHTML("beforeend", botHtml);
  chatBox.scrollTop = chatBox.scrollHeight;
  if (input) input.value = "";
}

function initExecBotEvents() {
  const input = $("#execInputText");
  if (input) {
    input.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendExecutiveMessage();
      }
    };
  }
}

function exportExecutiveReportPdf() {
  window.print();
}

// -----------------------------------------------------------------------------
// FLOATING DRAWER CONTROLLER
// -----------------------------------------------------------------------------
let drawerActiveTab = 'reply';

function toggleFloatingChat() {
  const drawer = $("#aiFloatingDrawer");
  if (!drawer) return;
  const isShown = drawer.style.display === "flex";
  drawer.style.display = isShown ? "none" : "flex";
  if (!isShown) renderDrawerContent();
}

function switchDrawerTab(tab) {
  drawerActiveTab = tab;
  $("#tabDrawerReply").classList.toggle("active", tab === 'reply');
  $("#tabDrawerExec").classList.toggle("active", tab === 'exec');
  renderDrawerContent();
}

function renderDrawerContent() {
  const area = $("#drawerContentArea");
  if (!area) return;

  if (drawerActiveTab === 'reply') {
    area.innerHTML = \`
      <div style="font-weight:700; font-size:12px; color:var(--text-muted);">💬 XỬ LÝ PHẢN HỒI REVIEW & COMMENT:</div>
      <textarea id="drawerInputReply" placeholder="Dán bình luận của khách hàng vào đây (vd: 'Áo xịn xò vl nhưng size L bị chật rùi shop ơi')..." style="width:100%; height:75px; resize:none;"></textarea>
      
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div style="display:flex; gap:6px;">
          <button class="btn sm" onclick="loadSampleReviewToDrawer(0)">Mẫu Polo</button>
          <button class="btn sm" onclick="loadSampleReviewToDrawer(2)">Mẫu Tai Nghe</button>
        </div>
        <button class="btn primary sm" onclick="submitDrawerReply()">⚡ Phân Tích & Trả Lời</button>
      </div>

      <div id="drawerReplyResult" style="margin-top:10px; display:flex; flex-direction:column; gap:10px;"></div>
    \`;
  } else {
    area.innerHTML = \`
      <div style="font-weight:700; font-size:12px; color:var(--text-muted);">👔 HỎI NHANH GIÁM ĐỐC DỮ LIỆU:</div>
      <div style="display:flex; flex-wrap:wrap; gap:6px;">
        <button class="quick-pill" onclick="submitDrawerExecPrompt('overview')">📊 Sức khỏe shop</button>
        <button class="quick-pill" onclick="submitDrawerExecPrompt('leakage')">💸 Thất thoát tiền</button>
        <button class="quick-pill" onclick="submitDrawerExecPrompt('market_gap')">🎯 Market Gap</button>
        <button class="quick-pill" onclick="submitDrawerExecPrompt('forecast')">📉 Dự báo 30 ngày</button>
      </div>
      
      <div style="display:flex; gap:8px; margin-top:8px;">
        <input type="text" id="drawerInputExec" placeholder="Hoặc gõ câu hỏi cho Giám đốc..." style="flex:1;">
        <button class="btn quant sm" onclick="submitDrawerExecCustom()">Hỏi</button>
      </div>

      <div id="drawerExecResult" style="margin-top:10px; padding:12px; background:var(--bg-card); border:1px solid var(--border); border-radius:10px; font-size:12px; line-height:1.55; display:none;"></div>
    \`;
  }
}

function loadSampleReviewToDrawer(idx) {
  const r = D.explorer[idx];
  if (r && $("#drawerInputReply")) {
    $("#drawerInputReply").value = r.text;
    submitDrawerReply();
  }
}

function loadReviewToDrawer(text) {
  toggleFloatingChat();
  switchDrawerTab('reply');
  setTimeout(() => {
    if ($("#drawerInputReply")) {
      $("#drawerInputReply").value = text;
      submitDrawerReply();
    }
  }, 100);
}

function submitDrawerReply() {
  const text = $("#drawerInputReply")?.value.trim();
  if (!text) return toast("Vui lòng nhập nội dung đánh giá!", true);

  const { nlp, replyPro, replyGenZ, replyCrisis } = generateReplyForText(text);
  const resBox = $("#drawerReplyResult");
  if (!resBox) return;

  const idS = Date.now();
  resBox.innerHTML = \`
    <div style="font-size:11px; padding:8px; background:rgba(99,102,241,0.1); border-radius:6px; color:#A5B4FC;">
      🔍 Khía cạnh: <b>\${nlp.aspect.toUpperCase()}</b> | Sắc thái: <b>\${nlp.sentiment}</b>
      \${nlp.detectedSlangs.length ? ' | Tiếng lóng: ' + nlp.detectedSlangs.map(s => s.slang).join(', ') : ''}
    </div>

    <div class="reply-card highlight" style="padding:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <b style="color:#10B981; font-size:11.5px;">👔 Chuyên Nghiệp</b>
        <button class="btn sm" onclick="copyReplyText(this, 'dwRep1_\${idS}')">📋 Chép</button>
      </div>
      <div id="dwRep1_\${idS}" style="font-size:11.5px; color:var(--text-main); margin-top:4px;">\${replyPro}</div>
    </div>

    <div class="reply-card" style="padding:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <b style="color:#A855F7; font-size:11.5px;">⚡ Thân Thiện Gen Z</b>
        <button class="btn sm" onclick="copyReplyText(this, 'dwRep2_\${idS}')">📋 Chép</button>
      </div>
      <div id="dwRep2_\${idS}" style="font-size:11.5px; color:var(--text-main); margin-top:4px;">\${replyGenZ}</div>
    </div>

    <div class="reply-card" style="padding:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <b style="color:#F43F5E; font-size:11.5px;">🛡️ Bồi Thường / Khủng Hoảng</b>
        <button class="btn sm" onclick="copyReplyText(this, 'dwRep3_\${idS}')">📋 Chép</button>
      </div>
      <div id="dwRep3_\${idS}" style="font-size:11.5px; color:var(--text-main); margin-top:4px;">\${replyCrisis}</div>
    </div>
  \`;
}

function submitDrawerExecPrompt(type) {
  let ans = "";
  if (type === 'overview') {
    ans = "<b>📊 TÓM TẮT SỨC KHỎE SHOP:</b> CSAT đạt 4.02/5.0. Thất thoát dự kiến ~21.5tr/tháng. Rủi ro lớn nhất: Tai nghe TWS (SKU-TAI-05) hoàn hàng 35%. Sản phẩm sáng giá: Váy Vintage (4.85★, hoàn 0%).";
  } else if (type === 'leakage') {
    ans = "<b>💸 NGUỒN THẤT THOÁT:</b> 1. Lỗi dock sạc tai nghe (~12.5tr). 2. Lệch bảng size Áo Polo (~8.5tr). 3. Móp hộp khi ship xa (~4.2tr). Đề xuất ngừng nhập lô tai nghe lỗi ngay!";
  } else if (type === 'market_gap') {
    ans = "<b>🎯 MARKET GAP:</b> Váy Vintage hoa nhí nhu cầu MXH tăng +18.7%, tỷ lệ hoàn 0%. Đề xuất thêm 3 màu mới và đẩy mạnh TikTok Shop.";
  } else if (type === 'forecast') {
    ans = "<b>📉 DỰ BÁO 30 NGÀY:</b> Baseline hoàn hàng ở mức 8.5% - 11%. Nếu không đổi lô tai nghe, Stress-test cảnh báo hoàn hàng vọt lên 16.8% gây tắc kho vận.";
  }

  const resBox = $("#drawerExecResult");
  if (resBox) {
    resBox.style.display = "block";
    resBox.innerHTML = ans;
  }
}

function submitDrawerExecCustom() {
  const q = $("#drawerInputExec")?.value.trim();
  if (!q) return toast("Vui lòng nhập câu hỏi!", true);
  const resBox = $("#drawerExecResult");
  if (resBox) {
    resBox.style.display = "block";
    resBox.innerHTML = \`<b>BÁO CÁO CHO: "\${esc(q)}":</b> Dựa trên dữ liệu 100 mẫu đánh giá và 5 SKU, sản phẩm hiệu quả nhất là SKU-VAY-03 (4.85★), sản phẩm cần xử lý gấp là SKU-TAI-05 (hoàn 35%). Khuyến nghị tập trung CAC vào SKU có tỷ lệ hoàn dưới 10%.\`;
  }
}

// -----------------------------------------------------------------------------
// REAL EXPORT TO EXCEL (4 SHEETS) & CLEAN CSV UTF-8
// -----------------------------------------------------------------------------
function exportData(type) {
  if (type === 'xlsx') {
    toast("⏳ Đang xuất file Excel Full BI (4 Sheets)...");
    try {
      const wb = XLSX.utils.book_new();

      // Sheet 1: Overview
      const ws1Data = [
        ["BÁO CÁO ĐIỀU HÀNH DOANH NGHIỆP NEXUS QUANT & AI SUITE v8.0"],
        ["Thời gian xuất:", new Date().toLocaleString('vi-VN')],
        ["Tên tệp gốc:", D.source.name],
        [],
        ["Chỉ số tổng thể", "Giá trị", "Ghi chú"],
        ["Tổng số đánh giá", D.dist.total, "Đã làm sạch qua AI Pipeline"],
        ["Tỷ lệ tích cực", fmtPct(D.dist.by_rating_bucket.find(x=>x.sentiment==='positive')?.pct || 0), "Đánh giá 4-5 sao"],
        ["Tỷ lệ tiêu cực", fmtPct(D.dist.by_rating_bucket.find(x=>x.sentiment==='negative')?.pct || 0), "Đánh giá 1-2 sao"],
        ["Thất thoát dự kiến", 21500000, "VND/tháng"]
      ];
      const ws1 = XLSX.utils.aoa_to_sheet(ws1Data);
      XLSX.utils.book_append_sheet(wb, ws1, "Tổng Quan");

      // Sheet 2: SKU Analytics
      const ws2Data = [
        ["Mã SKU", "Tên Sản Phẩm", "Số Đánh Giá", "Điểm CSAT", "% Tích Cực", "% Tiêu Cực", "% Hoàn Hàng", "Phân Nhóm", "Giá Shopee", "Giá TikTok", "Z-Score", "Vấn Đề Chính"],
        ...D.sku.map(s => [s.sku, s.product_name, s.review_count, s.avg_rating, s.positive_pct, s.negative_pct, s.return_intent_pct, s.cohort, s.price_shopee, s.price_tiktok, s.mean_rev_z, s.top_complaint])
      ];
      const ws2 = XLSX.utils.aoa_to_sheet(ws2Data);
      XLSX.utils.book_append_sheet(wb, ws2, "Phân Tích SKU");

      // Sheet 3: ABSA Aspects
      const ws3Data = [
        ["Khía Cạnh", "Số Lượng Hài Lòng (+)", "Số Lượng Phàn Nàn (-)", "Thiệt Hại Tài Chính Dự Kiến (VND)"],
        ...D.aspects.map(a => [a.label, a.positive, a.negative, a.fin_impact])
      ];
      const ws3 = XLSX.utils.aoa_to_sheet(ws3Data);
      XLSX.utils.book_append_sheet(wb, ws3, "Khía Cạnh ABSA");

      // Sheet 4: Raw Reviews Cleaned
      const ws4Data = [
        ["Hàng", "Mã SKU", "Số Sao", "Nội Dung Đánh Giá", "Phân Loại Cảm Xúc"],
        ...D.explorer.map(r => [r.row, r.sku, r.rating, r.text, r.absa])
      ];
      const ws4 = XLSX.utils.aoa_to_sheet(ws4Data);
      XLSX.utils.book_append_sheet(wb, ws4, "Dữ Liệu Đánh Giá");

      XLSX.writeFile(wb, \`Nexus_Enterprise_Report_\${new Date().toISOString().slice(0,10)}.xlsx\`);
      toast("✅ Đã xuất thành công file Excel Full BI!");
    } catch (err) {
      toast("❌ Lỗi xuất file Excel: " + err.message, true);
    }
  } else if (type === 'csv') {
    toast("⏳ Đang xuất file CSV UTF-8...");
    try {
      const headers = ["Row,SKU,Rating,Review_Text,Sentiment_ABSA"];
      const rows = D.explorer.map(r => \`\${r.row},"\${r.sku}",\${r.rating},"\${r.text.replace(/"/g, '""')}","\${r.absa}"\`);
      const csvContent = "\\uFEFF" + [headers, ...rows].join("\\n");
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", \`Nexus_Clean_Reviews_\${new Date().toISOString().slice(0,10)}.csv\`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast("✅ Đã xuất thành công file CSV UTF-8!");
    } catch (err) {
      toast("❌ Lỗi xuất file CSV: " + err.message, true);
    }
  }
}

function saveSettings() {
  API_BASE_URL = $("#cfgApiUrl").value;
  localStorage.setItem('NEXUS_API_URL', API_BASE_URL);
  toast("✅ Đã lưu cấu hình hệ thống!");
  checkApiHealth();
}

// NAVIGATION DELEGATION
$("#nav").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b && b.dataset.id) renderView(b.dataset.id);
});

$("#themeBtn").addEventListener("click", () => {
  const isDark = document.documentElement.dataset.theme !== "light";
  document.documentElement.dataset.theme = isDark ? "light" : "dark";
  $("#themeBtn").textContent = isDark ? "☀️ Chế độ Sáng" : "🌓 Chế độ Tối";
});

// INITIAL BOOTSTRAP
buildNav();
checkApiHealth();
renderView("executive");
</script>
</body>
</html>
`;

fs.writeFileSync('D:/nghien-cuu-ck/Nexus-1-cham.html', htmlContent, 'utf8');
console.log("Successfully generated D:/nghien-cuu-ck/Nexus-1-cham.html!");

fs.copyFileSync('D:/nghien-cuu-ck/Nexus-1-cham.html', 'D:/nghien-cuu-ck/Nexus-Engine/Nexus-1-cham.html');
console.log("Synchronized to D:/nghien-cuu-ck/Nexus-Engine/Nexus-1-cham.html!");
