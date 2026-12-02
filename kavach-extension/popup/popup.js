(function () {
  const DEFAULT_API_BASE = 'http://localhost:8080';
  const apiBaseInput = document.getElementById('apiBase');
  const selectedTextEl = document.getElementById('selectedText');
  const checkBtn = document.getElementById('checkBtn');
  const resultEl = document.getElementById('result');

  chrome.storage.local.get(['apiBase'], (r) => {
    apiBaseInput.value = r.apiBase || DEFAULT_API_BASE;
  });
  apiBaseInput.addEventListener('change', () => {
    chrome.storage.local.set({ apiBase: apiBaseInput.value.trim() });
  });

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;
    chrome.scripting.executeScript(
      { target: { tabId: tabs[0].id }, func: () => window.getSelection().toString().trim() },
      (res) => {
        const text = (res && res[0] && res[0].result) || '';
        if (text) {
          selectedTextEl.textContent = text.length > 200 ? text.slice(0, 200) + '…' : text;
          selectedTextEl.classList.remove('muted');
        } else {
          selectedTextEl.textContent = 'Select text on the page, then click "Check selection" or use the right‑click menu.';
          selectedTextEl.classList.add('muted');
        }
      }
    );
  });

  checkBtn.addEventListener('click', async () => {
    const text = selectedTextEl.classList.contains('muted') ? '' : selectedTextEl.textContent.trim();
    if (!text) {
      showResult('Select some text on the page first, then try again.', 'error');
      return;
    }
    const base = (apiBaseInput.value || DEFAULT_API_BASE).replace(/\/$/, '');
    checkBtn.disabled = true;
    resultEl.classList.remove('show', 'error', 'warning', 'success');
    resultEl.textContent = 'Checking…';
    resultEl.classList.add('show');
    try {
      const res = await fetch(`${base}/api/trust-verdict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        showResult(data.error || 'Analysis failed.', 'error');
        return;
      }
      const msg = [
        data.verdict && `Verdict: ${data.verdict}`,
        data.headline && data.headline,
        data.action && `Action: ${data.action}`,
      ].filter(Boolean).join('\n');
      const verdictKind = (data.verdict || '').toUpperCase();
      const panelType = verdictKind === 'DO NOT TRUST' ? 'error' : verdictKind === 'VERIFY FIRST' ? 'warning' : 'success';
      showResult(msg || JSON.stringify(data), panelType);
    } catch (e) {
      showResult('Could not reach Kavach backend. Is it running at ' + base + '?', 'error');
    }
    checkBtn.disabled = false;
  });

  function showResult(message, type) {
    resultEl.textContent = message;
    resultEl.classList.remove('error', 'warning', 'success');
    resultEl.classList.add('show', type === 'error' ? 'error' : type === 'warning' ? 'warning' : 'success');
  }
})();
