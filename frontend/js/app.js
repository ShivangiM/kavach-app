/**
 * Kavach app entry: tabs, samples, family selection, and feature handlers.
 * Uses api.js for all backend/Anthropic calls.
 */

import { config } from './config.js';
import {
  analyzeNumber,
  scanMessage,
  simulateAlert,
  getTrustVerdict,
} from './api.js';

const TAB_NAMES = ['number', 'message', 'alert'];

/** Shown when API fails — avoid raw error text in UI. */
const FRIENDLY_ERROR_MSG = "Analysis couldn't complete. Try again or use a sample.";

/** True when backend has OPENAI_API_KEY or ANTHROPIC_API_KEY (set after fetching /api/config). */
let hasBackendKey = false;

function getApiKey() {
  const key = document.getElementById('apiKey')?.value?.trim() || '';
  return key || null;
}

function showLoading(panelId, show) {
  const el = document.getElementById(`loading-${panelId}`);
  if (el) el.classList.toggle('show', show);
}

function showResult(panelId, html) {
  const el = document.getElementById(`result-${panelId}`);
  if (!el) return;
  el.innerHTML = html;
  el.classList.add('show');
}

function riskBannerHtml(level, icon, verdict, subtitle, score, extra = '') {
  return `
    <div class="risk-banner ${level}">
      <div class="risk-icon">${icon}</div>
      <div style="flex:1">
        <div class="risk-title">${verdict}</div>
        <div class="risk-subtitle">${subtitle}</div>
        <div class="risk-score-row">
          <div class="risk-score-bar-bg">
            <div class="risk-score-bar" style="width:${score}%"></div>
          </div>
          <div class="risk-score-num">${score}/100</div>
        </div>
        ${extra}
      </div>
    </div>
  `;
}

function errorBanner() {
  return `<div class="risk-banner medium"><div class="risk-icon">⚠️</div><div><div class="risk-title">Analysis Failed</div><div class="risk-subtitle">${FRIENDLY_ERROR_MSG}</div></div></div>`;
}

// ---- Tabs ----
function switchTab(name) {
  document.querySelectorAll('.tab').forEach((t, i) => {
    t.classList.toggle('active', TAB_NAMES[i] === name);
  });
  document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
  const panel = document.getElementById(`panel-${name}`);
  if (panel) panel.classList.add('active');
}

// ---- Samples ----
function setSample(type, value) {
  if (type === 'number') {
    const input = document.getElementById('numberInput');
    if (input) input.value = value;
  }
  if (type === 'message') {
    const input = document.getElementById('messageInput');
    if (input) input.value = value;
  }
}

// ---- Family member selection ----
let selectedMember = null;
function selectMember(el, name) {
  document.querySelectorAll('.family-member').forEach((m) => m.classList.remove('selected'));
  el?.classList.add('selected');
  selectedMember = name;
}

// ---- Number check ----
async function onCheckNumber() {
  const apiKey = getApiKey();
  if (!hasBackendKey) {
    if (!apiKey && config.useBackend) {
      alert('Enter your Anthropic API key above, or run the backend with OPENAI_API_KEY or ANTHROPIC_API_KEY set in backend/.env');
      return;
    }
    if (!apiKey) {
      alert('Please enter your Anthropic API key at the top of the page first.');
      return;
    }
  }
  const number = document.getElementById('numberInput')?.value?.trim();
  if (!number) {
    alert('Please enter a number or UPI ID.');
    return;
  }

  showLoading('number', true);
  document.getElementById('result-number')?.classList.remove('show');

  try {
    const result = await analyzeNumber(config.apiBase, hasBackendKey ? null : apiKey, number);
    const level = result.riskLevel;
    const icon = level === 'high' ? '🚨' : level === 'medium' ? '⚠️' : '✅';
    const flags = (result.flags || [])
      .map((f) => `<li><span class="flag-dot ${f.severity}"></span>${f.text}</li>`)
      .join('');
    showResult(
      'number',
      riskBannerHtml(
        level,
        icon,
        result.verdict,
        result.recommendation,
        result.riskScore ?? 0
      ) +
        `<div class="card">
          <div class="section-title">Risk Signals Detected</div>
          <ul class="flags-list">${flags}</ul>
        </div>`
    );
  } catch (e) {
    showResult('number', errorBanner());
  }
  showLoading('number', false);
}

// ---- Message scan ----
async function onScanMessage() {
  const apiKey = getApiKey();
  if (!hasBackendKey) {
    if (!apiKey && config.useBackend) {
      alert('Enter your Anthropic API key above, or run the backend with OPENAI_API_KEY or ANTHROPIC_API_KEY set in backend/.env');
      return;
    }
    if (!apiKey) {
      alert('Please enter your Anthropic API key at the top of the page first.');
      return;
    }
  }
  const msg = document.getElementById('messageInput')?.value?.trim();
  if (!msg) {
    alert('Please paste a message to scan.');
    return;
  }

  showLoading('message', true);
  document.getElementById('result-message')?.classList.remove('show');

  try {
    const result = await scanMessage(config.apiBase, hasBackendKey ? null : apiKey, msg);
    const level = result.riskLevel;
    const icon = level === 'high' ? '🚨' : level === 'medium' ? '⚠️' : '✅';
    const flags = (result.flags || [])
      .map((f) => `<li><span class="flag-dot ${f.severity}"></span>${f.text}</li>`)
      .join('');
    showResult(
      'message',
      riskBannerHtml(
        level,
        icon,
        result.verdict,
        `${result.fraudType || ''} · ${result.recommendation || ''}`,
        result.riskScore ?? 0
      ) +
        `<div class="card">
          <div class="section-title">Fraud Signals in This Message</div>
          <ul class="flags-list">${flags}</ul>
        </div>
        <div class="card">
          <div class="section-title">Psychology Being Used Against You</div>
          <p style="font-size:13px;color:var(--text-mid);line-height:1.6">${result.psychologyUsed || '—'}</p>
        </div>`
    );
  } catch (e) {
    showResult('message', errorBanner());
  }
  showLoading('message', false);
}

// ---- Simulate alert ----
async function onSimulateAlert() {
  const apiKey = getApiKey();
  if (!hasBackendKey) {
    if (!apiKey && config.useBackend) {
      alert('Enter your Anthropic API key above, or run the backend with OPENAI_API_KEY or ANTHROPIC_API_KEY set in backend/.env');
      return;
    }
    if (!apiKey) {
      alert('Please enter your Anthropic API key at the top of the page first.');
      return;
    }
  }
  if (!selectedMember) {
    alert('Please select a family member first.');
    return;
  }
  const scenario =
    document.getElementById('scamScenario')?.value?.trim() ||
    'KYC fraud call from fake bank officer';

  showLoading('alert', true);
  document.getElementById('result-alert')?.classList.remove('show');

  try {
    const result = await simulateAlert(config.apiBase, hasBackendKey ? null : apiKey, selectedMember, scenario);
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    showResult(
      'alert',
      `
      <div class="card" style="margin-bottom:20px">
        <div class="section-title">Live Guardian Notification Preview</div>
        <p style="font-size:12px;color:var(--text-dim);margin-bottom:20px">This is exactly what you'd receive on your phone the moment <strong style="color:var(--text)">${selectedMember}</strong> gets a suspicious call.</p>
        <div class="phone-mockup">
          <div class="phone-notch"></div>
          <div class="phone-screen">
            <div class="phone-time">${time} · Do Not Disturb off</div>
            <div class="whatsapp-notif">
              <div class="notif-header">
                <div class="notif-app-icon">📲</div>
                <div class="notif-app-name">Kavach Alert</div>
                <div class="notif-time">now</div>
              </div>
              <div class="notif-title">🚨 ${result.notifTitle}</div>
              <div class="notif-body">${result.notifBody}</div>
              <div class="notif-action">📞 Call ${selectedMember} now</div>
            </div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="section-title">Alert Details</div>
        <ul class="flags-list">
          <li><span class="flag-dot red"></span><strong>Caller:</strong> ${result.callerNumber} · ${result.scamType}</li>
          <li><span class="flag-dot amber"></span><strong>Target:</strong> ${selectedMember} is currently on this call</li>
          <li><span class="flag-dot green"></span><strong>Your action:</strong> ${result.action}</li>
        </ul>
      </div>
    `
    );
  } catch (e) {
    showResult('alert', errorBanner());
  }
  showLoading('alert', false);
}

// ---- Trust modal ----
function openTrustModal() {
  document.getElementById('trustModal')?.classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('trustInput')?.focus(), 400);
}

function closeTrustModal() {
  document.getElementById('trustModal')?.classList.remove('open');
  document.body.style.overflow = '';
}

function setTrustSample(text) {
  const input = document.getElementById('trustInput');
  if (input) {
    input.value = text;
    input.focus();
  }
}

async function onGetTrustVerdict() {
  const apiKey = getApiKey();
  if (!hasBackendKey) {
    if (!apiKey && config.useBackend) {
      closeTrustModal();
      alert('Please enter your Anthropic API key above first, or run the backend with OPENAI_API_KEY or ANTHROPIC_API_KEY in backend/.env.');
      return;
    }
    if (!apiKey) {
      alert('Please enter your Anthropic API key at the top of the page first.');
      return;
    }
  }
  const input = document.getElementById('trustInput')?.value?.trim();
  if (!input) {
    alert('Please describe what you want to check.');
    return;
  }

  const btn = document.getElementById('trustBtn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML =
      '<div class="spinner" style="width:16px;height:16px;border-width:2px"></div> Analyzing...';
  }
  document.getElementById('trustResult').innerHTML = '';

  try {
    const r = await getTrustVerdict(config.apiBase, hasBackendKey ? null : apiKey, input);
    const reasons = (r.reasons || [])
      .map(
        (reason) =>
          `<div class="reason-item"><span class="reason-icon">${reason.icon}</span><span>${reason.text}</span></div>`
      )
      .join('');
    document.getElementById('trustResult').innerHTML = `
      <div class="verdict-wrap ${r.verdictClass}">
        <div class="verdict-hero ${r.verdictClass}">
          <span class="verdict-emoji">${r.emoji}</span>
          <span class="verdict-label">${r.verdict}</span>
          <div class="verdict-summary">${r.headline}</div>
        </div>
        <div class="verdict-reasons">
          <div class="section-title">Why we say this</div>
          ${reasons}
        </div>
        <div class="verdict-reasons" style="margin-bottom:12px">
          <div class="section-title">What it means</div>
          <div style="font-size:13px;color:var(--text-mid);line-height:1.6">${r.summary}</div>
        </div>
        <div class="verdict-action ${r.verdictClass}">
          <strong>Do this now:</strong> ${r.action}
        </div>
      </div>
    `;
  } catch (e) {
    document.getElementById('trustResult').innerHTML = `
      <div class="error-result-box">${FRIENDLY_ERROR_MSG}</div>`;
  }

  if (btn) {
    btn.disabled = false;
    btn.innerHTML = '🛡️ Check Something Else';
  }
}

// ---- Init ----
function init() {
  // Detect if backend has API key; if so, hide the API key card and skip key checks
  fetch('/api/config')
    .then((r) => r.json())
    .then((data) => {
      if (data.hasBackendKey) {
        hasBackendKey = true;
        const card = document.getElementById('apiKeyCard');
        if (card) card.style.display = 'none';
      }
    })
    .catch(() => {});

  document.querySelectorAll('.tab').forEach((tab) => {
    const name = tab.getAttribute('data-tab');
    if (name) tab.addEventListener('click', () => switchTab(name));
  });

  document.querySelectorAll('.sample-btn').forEach((btn) => {
    const type = btn.getAttribute('data-sample-type');
    const sample = btn.getAttribute('data-sample');
    if (type && sample) btn.addEventListener('click', () => setSample(type, sample));
  });

  document.querySelectorAll('.family-member').forEach((el) => {
    const name = el.getAttribute('data-name');
    if (name) el.addEventListener('click', () => selectMember(el, name));
  });

  document.getElementById('btnCheckNumber')?.addEventListener('click', onCheckNumber);
  document.getElementById('btnScanMessage')?.addEventListener('click', onScanMessage);
  document.getElementById('btnSimulateAlert')?.addEventListener('click', onSimulateAlert);

  document.getElementById('openTrustModal')?.addEventListener('click', openTrustModal);
  document.getElementById('closeTrustModal')?.addEventListener('click', closeTrustModal);
  document.getElementById('trustModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'trustModal') closeTrustModal();
  });
  document.getElementById('trustBtn')?.addEventListener('click', onGetTrustVerdict);

  document.querySelectorAll('.hint-chip').forEach((chip) => {
    const sample = chip.getAttribute('data-trust-sample');
    if (sample) chip.addEventListener('click', () => setTrustSample(sample));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeTrustModal();
  });
}

init();
