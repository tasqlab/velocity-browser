const tabsEl = document.getElementById('tabs');
const containerEl = document.getElementById('webview-container');
const addressInput = document.getElementById('address-input');

let tabs = [];
let activeTabId = null;
let tabCounter = 0;

function createTab(url = 'https://www.google.com') {
  const id = ++tabCounter;
  const tab = {
    id,
    url,
    title: 'New Tab',
    favicon: '',
    canGoBack: false,
    canGoForward: false,
    isLoading: false
  };

  tabs.push(tab);

  const webview = document.createElement('webview');
  webview.id = `webview-${id}`;
  webview.src = url;
  webview.setAttribute('partition', 'persist:velocity');
  webview.setAttribute('allowpopups', '');
  webview.setAttribute('webpreferences', 'contextIsolation=yes, sandbox=yes');
  containerEl.appendChild(webview);

  webview.addEventListener('page-title-updated', (e) => {
    tab.title = e.title;
    updateTabUI(id);
  });

  webview.addEventListener('page-favicon-updated', (e) => {
    if (e.favicons && e.favicons.length > 0) {
      tab.favicon = e.favicons[0];
      updateTabUI(id);
    }
  });

  webview.addEventListener('did-start-loading', () => {
    tab.isLoading = true;
    if (activeTabId === id) updateNavUI();
  });

  webview.addEventListener('did-stop-loading', () => {
    tab.isLoading = false;
    tab.canGoBack = webview.canGoBack();
    tab.canGoForward = webview.canGoForward();
    if (activeTabId === id) {
      updateNavUI();
      addressInput.value = webview.getURL();
    }
  });

  webview.addEventListener('did-navigate', (e) => {
    tab.url = e.url;
    tab.canGoBack = webview.canGoBack();
    tab.canGoForward = webview.canGoForward();
    if (activeTabId === id) {
      updateNavUI();
      addressInput.value = e.url;
    }
  });

  webview.addEventListener('did-navigate-in-page', (e) => {
    tab.url = e.url;
    if (activeTabId === id) addressInput.value = e.url;
  });

  webview.addEventListener('new-window', (e) => {
    createTab(e.url);
  });

  renderTabs();
  setActiveTab(id);
  return id;
}

function closeTab(id) {
  const idx = tabs.findIndex(t => t.id === id);
  if (idx === -1) return;

  const webview = document.getElementById(`webview-${id}`);
  if (webview) webview.remove();

  tabs.splice(idx, 1);

  if (activeTabId === id) {
    if (tabs.length > 0) {
      const newIdx = Math.min(idx, tabs.length - 1);
      setActiveTab(tabs[newIdx].id);
    } else {
      activeTabId = null;
      addressInput.value = '';
    }
  }

  renderTabs();
}

function setActiveTab(id) {
  activeTabId = id;

  document.querySelectorAll('webview').forEach(w => w.classList.remove('active'));
  const webview = document.getElementById(`webview-${id}`);
  if (webview) {
    webview.classList.add('active');
    addressInput.value = webview.getURL() || tabs.find(t => t.id === id)?.url || '';
  }

  renderTabs();
  updateNavUI();
}

function updateTabUI(id) {
  renderTabs();
}

function renderTabs() {
  tabsEl.innerHTML = '';

  tabs.forEach(tab => {
    const el = document.createElement('div');
    el.className = `tab ${tab.id === activeTabId ? 'active' : ''}`;
    el.onclick = (e) => {
      if (!e.target.closest('.tab-close')) setActiveTab(tab.id);
    };

    const favicon = tab.favicon
      ? `<img class="tab-favicon" src="${tab.favicon}" onerror="this.style.display='none'">`
      : `<svg class="tab-favicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;

    el.innerHTML = `
      ${favicon}
      <span class="tab-title">${tab.title}</span>
      <button class="tab-close" title="Close tab">\u2715</button>
    `;

    el.querySelector('.tab-close').onclick = () => closeTab(tab.id);
    tabsEl.appendChild(el);
  });

  const addBtn = document.createElement('button');
  addBtn.className = 'tab-new';
  addBtn.title = 'New Tab';
  addBtn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;
  addBtn.onclick = () => createTab();
  tabsEl.appendChild(addBtn);
}

function getActiveWebview() {
  return document.getElementById(`webview-${activeTabId}`);
}

function updateNavUI() {
  const webview = getActiveWebview();
  if (!webview) return;

  const tab = tabs.find(t => t.id === activeTabId);
  document.getElementById('btn-back').disabled = !(tab && tab.canGoBack);
  document.getElementById('btn-forward').disabled = !(tab && tab.canGoForward);
}

function navigate(input) {
  let url = input.trim();
  if (!url) return;

  if (!url.includes('://') && !url.includes('.')) {
    url = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
  } else if (!url.includes('://')) {
    url = 'https://' + url;
  }

  const webview = getActiveWebview();
  if (webview) webview.loadURL(url);
}

/* Event Listeners */
document.getElementById('btn-back').onclick = () => {
  const w = getActiveWebview();
  if (w && w.canGoBack()) w.goBack();
};

document.getElementById('btn-forward').onclick = () => {
  const w = getActiveWebview();
  if (w && w.canGoForward()) w.goForward();
};

document.getElementById('btn-reload').onclick = () => {
  const w = getActiveWebview();
  if (w) w.reload();
};

document.getElementById('btn-home').onclick = () => {
  navigate('https://www.google.com');
};

document.getElementById('btn-newtab').onclick = () => createTab();

document.getElementById('btn-menu').onclick = () => {
  alert('Menu coming soon');
};

addressInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    navigate(addressInput.value);
  }
});

/* Window controls */
document.getElementById('btn-minimize').onclick = () => {
  if (window.velocityAPI) window.velocityAPI.minimize();
};

document.getElementById('btn-maximize').onclick = () => {
  if (window.velocityAPI) window.velocityAPI.maximize();
};

document.getElementById('btn-close').onclick = () => {
  if (window.velocityAPI) window.velocityAPI.close();
};

/* Initialize */
createTab('https://www.google.com');
