// Context menu: "Check with Kavach"
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'kavach-check',
    title: 'Check with Kavach',
    contexts: ['selection'],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== 'kavach-check' || !info.selectionText || !tab?.id) return;
  chrome.storage.local.get(['apiBase'], (r) => {
    const base = (r.apiBase || 'http://localhost:8080').replace(/\/$/, '');
    fetch(`${base}/api/trust-verdict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: info.selectionText.trim() }),
    })
      .then((res) => res.json())
      .then((data) => {
        const message = data.error || [data.verdict, data.headline, data.action].filter(Boolean).join(' — ');
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: (msg) => {
            const el = document.createElement('div');
            el.id = 'kavach-toast';
            el.textContent = msg;
            el.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);max-width:90%;padding:12px 20px;background:#1a1d24;color:#fff;border-radius:10px;font-family:system-ui;font-size:13px;z-index:2147483647;box-shadow:0 4px 20px rgba(0,0,0,0.3);';
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 6000);
          },
          args: [message],
        });
      })
      .catch(() => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            const el = document.createElement('div');
            el.id = 'kavach-toast';
            el.textContent = 'Kavach: Could not reach backend. Is it running?';
            el.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);max-width:90%;padding:12px 20px;background:#dc2626;color:#fff;border-radius:10px;font-family:system-ui;font-size:13px;z-index:2147483647;';
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 5000);
          },
          args: [],
        });
      });
  });
});
