const STORAGE_KEYS = {
  isFocusModeOn: 'isFocusModeOn',
  blockedSites: 'blockedSites',
  workContext: 'workContext'
};

function getEl(id) {
  return document.getElementById(id);
}

async function getState() {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      [STORAGE_KEYS.isFocusModeOn, STORAGE_KEYS.blockedSites, STORAGE_KEYS.workContext, 'aiBlockedSites'],
      (res) => {
        resolve({
          isFocusModeOn: Boolean(res[STORAGE_KEYS.isFocusModeOn]),
          blockedSites: Array.isArray(res[STORAGE_KEYS.blockedSites]) ? res[STORAGE_KEYS.blockedSites] : [],
          workContext: res[STORAGE_KEYS.workContext] || '',
          aiBlockedSites: Array.isArray(res.aiBlockedSites) ? res.aiBlockedSites : []
        });
      }
    );
  });
}

function sendMessage(message) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(message, resolve);
  });
}

function normalizeInputDomain(value) {
  // For display purposes, clean up the input
  // But we'll send the cleaned version to background which will extract keywords
  return value.trim().toLowerCase();
}

function renderBlockedSites(blockedSites, aiBlockedSites) {
  const listContainer = getEl('blockedSitesList');
  if (!listContainer) return;

  const allSites = [...new Set([...blockedSites, ...aiBlockedSites])];

  if (allSites.length === 0) {
    listContainer.innerHTML = '<p class="empty-state">No sites blocked yet</p>';
    return;
  }

  listContainer.innerHTML = allSites
    .map(
      (site) => {
        const isAiBlocked = aiBlockedSites.includes(site);
        const isManual = blockedSites.includes(site);
        const badge = isAiBlocked && isManual ? ' (AI + Manual)' : isAiBlocked ? ' (AI)' : ' (Manual)';
        return `
    <div class="blocked-site-item">
      <span class="blocked-site-name">${site}<span class="badge">${badge}</span></span>
      <button class="btn-remove" data-site="${site}">Remove</button>
    </div>
  `;
      }
    )
    .join('');

  // Add event listeners for remove buttons
  listContainer.querySelectorAll('.btn-remove').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      const site = e.target.getAttribute('data-site');
      const result = await sendMessage({ type: 'REMOVE_BLOCKED_SITE', site });
      if (result?.ok) {
        await updateUI();
      }
    });
  });
}

function updateWorkContextDisplay(workContext) {
  const display = getEl('workContextDisplay');
  if (!display) return;

  if (workContext) {
    display.textContent = `Current focus: ${workContext}`;
    display.classList.add('active');
  } else {
    display.classList.remove('active');
  }
}

async function updateUI() {
  const state = await getState();
  renderBlockedSites(state.blockedSites, state.aiBlockedSites);
  updateWorkContextDisplay(state.workContext);
}

async function init() {
  const focusToggle = getEl('focusToggle');
  const aiAutoBlockToggle = getEl('aiAutoBlockToggle');
  const siteInput = getEl('siteInput');
  const addSiteBtn = getEl('addSiteBtn');
  const workContextInput = getEl('workContextInput');
  const saveWorkContextBtn = getEl('saveWorkContextBtn');

  // Hydrate UI with stored state
  const state = await getState();
  if (focusToggle) focusToggle.checked = state.isFocusModeOn;
  if (aiAutoBlockToggle) aiAutoBlockToggle.checked = state.aiAutoBlock;
  if (workContextInput) workContextInput.value = state.workContext || '';
  await updateUI();

  if (focusToggle) {
    focusToggle.addEventListener('change', async (e) => {
      await sendMessage({ type: 'TOGGLE_FOCUS_MODE', on: e.target.checked });
    });
  }

  if (aiAutoBlockToggle) {
    aiAutoBlockToggle.addEventListener('change', async (e) => {
      await sendMessage({ type: 'TOGGLE_AI_AUTO_BLOCK', on: e.target.checked });
    });
  }

  if (addSiteBtn && siteInput) {
    const addCurrent = async () => {
      const domain = normalizeInputDomain(siteInput.value);
      if (!domain) return;
      const result = await sendMessage({ type: 'ADD_BLOCKED_SITE', site: domain });
      if (result?.ok) {
        siteInput.value = '';
        await updateUI();
      }
    };

    addSiteBtn.addEventListener('click', addCurrent);
    siteInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addCurrent();
    });
  }

  if (saveWorkContextBtn && workContextInput) {
    const saveWorkContext = async () => {
      const context = workContextInput.value.trim();
      await sendMessage({ type: 'SAVE_WORK_CONTEXT', context });
      await updateUI();
    };

    saveWorkContextBtn.addEventListener('click', saveWorkContext);
    workContextInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveWorkContext();
    });
  }

  // Listen for storage changes to update UI
  chrome.storage.onChanged.addListener((changes) => {
    if (changes[STORAGE_KEYS.blockedSites] || changes[STORAGE_KEYS.workContext] || changes.aiBlockedSites) {
      updateUI();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);


