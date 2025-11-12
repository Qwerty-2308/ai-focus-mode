// Storage keys
const STORAGE_KEYS = {
  isFocusModeOn: 'isFocusModeOn',
  blockedSites: 'blockedSites',
  workContext: 'workContext',
  aiBlockedSites: 'aiBlockedSites', // Sites blocked by AI
  aiAutoBlock: 'aiAutoBlock' // Whether AI auto-blocking is enabled
};

// Known distracting sites (common social media, entertainment, etc.)
const DISTRACTING_SITES = [
  'facebook.com', 'instagram.com', 'twitter.com', 'x.com', 'tiktok.com',
  'youtube.com', 'reddit.com', 'pinterest.com', 'snapchat.com', 'linkedin.com',
  'netflix.com', 'hulu.com', 'amazon.com', 'ebay.com', 'etsy.com',
  'twitch.tv', 'discord.com', 'telegram.org', 'whatsapp.com', 'messenger.com'
];

// Work-related domains (common productivity and development tools)
const WORK_RELATED_DOMAINS = [
  'github.com', 'stackoverflow.com', 'stackexchange.com', 'dev.to',
  'medium.com', 'docs.google.com', 'drive.google.com', 'gmail.com',
  'outlook.com', 'notion.so', 'trello.com', 'asana.com', 'slack.com',
  'zoom.us', 'teams.microsoft.com', 'codecademy.com', 'udemy.com',
  'coursera.org', 'khanacademy.org', 'w3schools.com', 'mdn.io',
  'developer.mozilla.org', 'react.dev', 'vuejs.org', 'angular.io',
  'nodejs.org', 'npmjs.com', 'jsfiddle.net', 'codepen.io', 'repl.it'
];

// Generate a stable numeric ID for a rule based on the domain
function generateRuleIdForDomain(domain) {
  let hash = 0;
  for (let i = 0; i < domain.length; i += 1) {
    hash = (hash << 5) - hash + domain.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  // Ensure positive and bounded id space
  return Math.abs(hash % 2000000000) + 1;
}

// Extract keywords from a blocked site entry (could be domain or keyword)
function extractKeywords(blockedEntry) {
  const cleaned = blockedEntry.trim().toLowerCase();
  const keywords = [];
  
  // Extract the main keyword/domain
  const mainKeyword = cleaned
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .split('/')[0]
    .split('?')[0];
  
  if (mainKeyword) {
    keywords.push(mainKeyword);
    
    // If it's a domain, also extract the base domain without TLD
    const parts = mainKeyword.split('.');
    if (parts.length > 1) {
      // Add the domain name part (e.g., "facebook" from "facebook.com")
      keywords.push(parts[0]);
    }
  }
  
  return keywords.filter(k => k.length > 2); // Only keywords longer than 2 chars
}

// Get the extension URL for blocked page
function getBlockedPageUrl() {
  return chrome.runtime.getURL('blocked.html');
}

// Check if URL is an extension URL (should never be blocked)
function isExtensionUrl(url) {
  if (!url) return false;
  return url.startsWith('chrome-extension://') || 
         url.startsWith('chrome://') || 
         url.startsWith('moz-extension://') ||
         url.startsWith('edge://');
}

// Check if URL is our extension's internal page (should never be blocked)
function isExtensionInternalPage(url) {
  if (!url) return false;
  const extensionUrl = chrome.runtime.getURL('');
  return url.startsWith(extensionUrl);
}

function buildRulesForDomains(domains) {
  // We're not using declarativeNetRequest redirects anymore
  // Instead, we handle redirects via webNavigation for better control
  // This function is kept for future use or can be removed
  // For now, we return empty rules and handle blocking via webNavigation
  return [];
}

async function getState() {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      [STORAGE_KEYS.isFocusModeOn, STORAGE_KEYS.blockedSites, STORAGE_KEYS.workContext, STORAGE_KEYS.aiBlockedSites, STORAGE_KEYS.aiAutoBlock],
      (res) => {
        resolve({
          isFocusModeOn: Boolean(res[STORAGE_KEYS.isFocusModeOn]),
          blockedSites: Array.isArray(res[STORAGE_KEYS.blockedSites]) ? res[STORAGE_KEYS.blockedSites] : [],
          workContext: res[STORAGE_KEYS.workContext] || '',
          aiBlockedSites: Array.isArray(res[STORAGE_KEYS.aiBlockedSites]) ? res[STORAGE_KEYS.aiBlockedSites] : [],
          aiAutoBlock: typeof res[STORAGE_KEYS.aiAutoBlock] === 'undefined' ? true : Boolean(res[STORAGE_KEYS.aiAutoBlock])
        });
      }
    );
  });
}

async function setState(partial) {
  return new Promise((resolve) => {
    chrome.storage.local.set(partial, resolve);
  });
}

async function applyBlockingRules() {
  try {
    const { isFocusModeOn, blockedSites, aiBlockedSites } = await getState();

    // Get all current dynamic rules and remove them first
    const currentRules = await chrome.declarativeNetRequest.getDynamicRules();
    const ourRuleIds = currentRules.map((r) => r.id);

    // Only add rules if focus mode is ON and we have sites to block
    let rulesToAdd = [];
    if (isFocusModeOn) {
      // Combine manually blocked sites and AI-blocked sites
      const allBlockedSites = [...new Set([...blockedSites, ...aiBlockedSites])];
      if (allBlockedSites.length > 0) {
        rulesToAdd = buildRulesForDomains(allBlockedSites);
      }
    }

    console.log('Applying blocking rules:', {
      isFocusModeOn,
      blockedSites: [...new Set([...blockedSites, ...aiBlockedSites])],
      rulesToAdd: rulesToAdd.length,
      rulesToRemove: ourRuleIds.length
    });

    // Always update rules - remove old ones and add new ones
    const updateOptions = {};
    
    if (ourRuleIds.length > 0) {
      updateOptions.removeRuleIds = ourRuleIds;
    }
    
    if (rulesToAdd.length > 0) {
      updateOptions.addRules = rulesToAdd;
    }
    
    // Only call updateDynamicRules if we have something to do
    if (ourRuleIds.length > 0 || rulesToAdd.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules(updateOptions);
      console.log('Rules updated successfully. Active rules:', rulesToAdd.length);
      
      // Verify rules were applied
      const verifyRules = await chrome.declarativeNetRequest.getDynamicRules();
      console.log('Verified active rules count:', verifyRules.length);
    } else {
      console.log('No rules to update - focus mode off and no existing rules');
    }
  } catch (error) {
    console.error('Error applying blocking rules:', error);
    throw error;
  }
}

// AI function to determine if a site is work-related
async function isWorkRelated(domain, workContext) {
  const domainLower = domain.toLowerCase();
  
  // Check if it's in the work-related list
  if (WORK_RELATED_DOMAINS.some(workDomain => domainLower.includes(workDomain))) {
    return true;
  }

  // Check if it's in the distracting sites list
  if (DISTRACTING_SITES.some(distracting => domainLower.includes(distracting))) {
    return false;
  }

  // If we have work context, use AI-based classification
  if (workContext) {
    try {
      // Use a simple heuristic: check if domain keywords match work context
      const contextLower = workContext.toLowerCase();
      const contextWords = contextLower.split(/\s+/);
      
      // Check if domain contains any work-related keywords
      const workKeywords = ['dev', 'code', 'tech', 'learn', 'tutorial', 'docs', 'api', 'git', 'stack', 'overflow'];
      const hasWorkKeyword = workKeywords.some(keyword => domainLower.includes(keyword));
      
      if (hasWorkKeyword) {
        return true;
      }

      // Check if domain matches context (e.g., "react" in context and "react" in domain)
      const matchesContext = contextWords.some(word => 
        word.length > 3 && domainLower.includes(word)
      );
      
      if (matchesContext) {
        return true;
      }

      // For unknown sites, use AI API (optional - can be extended with OpenAI/HuggingFace)
      // For now, default to blocking if it's not clearly work-related
      return false;
    } catch (error) {
      console.error('Error in AI classification:', error);
      // On error, default to blocking (safer for focus)
      return false;
    }
  }

  // If no work context, default to allowing (user can manually block)
  return true;
}

// Extract domain from URL
function extractDomain(url) {
  // Never process extension URLs
  if (isExtensionUrl(url) || isExtensionInternalPage(url)) {
    return '';
  }
  
  try {
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
    let domain = urlObj.hostname.replace(/^www\./i, '');
    return domain.split('/')[0];
  } catch {
    return url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0];
  }
}

// Check if URL matches any manually blocked keywords
function urlMatchesBlockedKeywords(url, blockedSites) {
  // Never block extension URLs or internal extension pages
  if (isExtensionUrl(url) || isExtensionInternalPage(url)) {
    return false;
  }
  
  const urlLower = url.toLowerCase();
  
  for (const blockedSite of blockedSites) {
    const keywords = extractKeywords(blockedSite);
    for (const keyword of keywords) {
      if (urlLower.includes(keyword.toLowerCase())) {
        return true;
      }
    }
  }
  
  return false;
}

// Check and auto-block non-work-related sites
async function checkAndBlockSite(url) {
  try {
    // Never block extension URLs or internal extension pages
    if (isExtensionUrl(url) || isExtensionInternalPage(url)) {
      return;
    }

    const { isFocusModeOn, workContext, blockedSites, aiBlockedSites } = await getState();
    
    if (!isFocusModeOn) {
      return; // Don't block if focus mode is off
    }

  const stateFull = await getState();
  const aiAutoBlock = stateFull.aiAutoBlock;

    const urlLower = url.toLowerCase();
    
    if (!url) {
      return;
    }
    
    // First check if URL matches manually blocked keywords
    if (urlMatchesBlockedKeywords(url, blockedSites)) {
      // Already blocked by manual rules, no need to add to AI list
      return;
    }

    // Check if URL matches AI-blocked keywords
    if (urlMatchesBlockedKeywords(url, aiBlockedSites)) {
      // Already AI-blocked
      return;
    }

    const domain = extractDomain(url).toLowerCase();
    
    if (!domain) {
      return;
    }

    // Check if site is work-related
    const workRelated = await isWorkRelated(domain, workContext);
    
    if (!workRelated) {
      // Add domain to AI-blocked sites (will be used for pattern matching)
      if (aiAutoBlock) {
        if (!aiBlockedSites.includes(domain)) {
          const updatedAiBlocked = [...aiBlockedSites, domain];
          await setState({ [STORAGE_KEYS.aiBlockedSites]: updatedAiBlocked });
          await applyBlockingRules();
          console.log(`AI blocked non-work-related site: ${domain}`);
        }
      } else {
        // If auto-block disabled, we still can surface suggestion logs
        console.log(`AI suggests blocking non-work-related site (auto-block disabled): ${domain}`);
      }
    }
  } catch (error) {
    console.error('Error in checkAndBlockSite:', error);
  }
}

// Listen for messages from popup to toggle focus mode or update sites
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    if (message?.type === 'TOGGLE_FOCUS_MODE') {
      await setState({ [STORAGE_KEYS.isFocusModeOn]: Boolean(message.on) });
      await applyBlockingRules();
      sendResponse({ ok: true });
      return;
    }

    if (message?.type === 'TOGGLE_AI_AUTO_BLOCK') {
      await setState({ [STORAGE_KEYS.aiAutoBlock]: Boolean(message.on) });
      sendResponse({ ok: true });
      return;
    }

    if (message?.type === 'ADD_BLOCKED_SITE') {
      const site = String(message.site || '').trim();
      if (!site) {
        sendResponse({ ok: false, error: 'Empty site' });
        return;
      }
      
      // Store the original input (could be domain or keyword)
      // This allows blocking by keyword pattern matching
      const normalized = site.toLowerCase().trim();

      if (!normalized) {
        sendResponse({ ok: false, error: 'Invalid site' });
        return;
      }

      const state = await getState();
      const blockedSites = state.blockedSites || [];
      if (!blockedSites.includes(normalized)) {
        blockedSites.push(normalized);
        await setState({ [STORAGE_KEYS.blockedSites]: blockedSites });
        console.log('Added blocked site/keyword:', normalized);
        console.log('Extracted keywords:', extractKeywords(normalized));
      }
      await applyBlockingRules();
      sendResponse({ ok: true, blockedSites });
      return;
    }

    if (message?.type === 'REMOVE_BLOCKED_SITE') {
      const siteToRemove = String(message.site || '').trim().toLowerCase();
      const { blockedSites, aiBlockedSites } = await getState();
      
      // Remove exact match and also check if any blocked site contains this as a keyword
      const next = blockedSites.filter((d) => {
        const dLower = d.toLowerCase();
        return dLower !== siteToRemove && !dLower.includes(siteToRemove);
      });
      
      // For AI-blocked sites, remove if domain matches
      const nextAi = aiBlockedSites.filter((d) => {
        const dLower = d.toLowerCase();
        return dLower !== siteToRemove && !urlMatchesBlockedKeywords(`https://${d}`, [siteToRemove]);
      });
      
      await setState({ 
        [STORAGE_KEYS.blockedSites]: next,
        [STORAGE_KEYS.aiBlockedSites]: nextAi
      });
      await applyBlockingRules();
      sendResponse({ ok: true, blockedSites: next });
      return;
    }

    if (message?.type === 'SAVE_WORK_CONTEXT') {
      const context = String(message.context || '').trim();
      await setState({ [STORAGE_KEYS.workContext]: context });
      // Re-check AI-blocked sites with new context
      const { aiBlockedSites } = await getState();
      const recheckedSites = [];
      for (const site of aiBlockedSites) {
        const isRelated = await isWorkRelated(site, context);
        if (!isRelated) {
          recheckedSites.push(site);
        }
      }
      await setState({ [STORAGE_KEYS.aiBlockedSites]: recheckedSites });
      await applyBlockingRules();
      sendResponse({ ok: true });
      return;
    }

    if (message?.type === 'GET_RULES_STATUS') {
      const state = await getState();
      const currentRules = await chrome.declarativeNetRequest.getDynamicRules();
      sendResponse({ 
        ok: true, 
        isFocusModeOn: state.isFocusModeOn,
        blockedSites: state.blockedSites,
        aiBlockedSites: state.aiBlockedSites,
        activeRulesCount: currentRules.length,
        rules: currentRules.map(r => ({ id: r.id, condition: r.condition }))
      });
      return;
    }

    if (message?.type === 'OPEN_POPUP') {
      // Open extension popup HTML in a new tab
      const popupUrl = chrome.runtime.getURL('popup.html');
      try {
        const tab = await chrome.tabs.create({ url: popupUrl });
        sendResponse({ ok: true, tabId: tab.id });
      } catch (error) {
        console.error('Error opening popup in new tab:', error);
        sendResponse({ ok: false, error: error.message });
      }
      return;
    }

    if (message?.type === 'OPEN_NEW_TAB') {
      // Open a new tab with the specified URL
      const url = message.url || 'chrome://newtab';
      try {
        const tab = await chrome.tabs.create({ url: url });
        sendResponse({ ok: true, tabId: tab.id });
      } catch (error) {
        console.error('Error opening new tab:', error);
        sendResponse({ ok: false, error: error.message });
      }
      return;
    }

    sendResponse({ ok: false, error: 'Unknown message' });
  })();

  // Return true to keep the message channel alive for async sendResponse
  return true;
});

// On install, initialize defaults
chrome.runtime.onInstalled.addListener(async () => {
  const state = await getState();
  if (!Array.isArray(state.blockedSites)) {
    await setState({ [STORAGE_KEYS.blockedSites]: [] });
  }
  if (!Array.isArray(state.aiBlockedSites)) {
    await setState({ [STORAGE_KEYS.aiBlockedSites]: [] });
  }
  await applyBlockingRules();
});

// Also apply rules on startup
chrome.runtime.onStartup.addListener(async () => {
  await applyBlockingRules();
});

// Also re-apply rules when storage changes (e.g., user updates list)
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && (changes[STORAGE_KEYS.isFocusModeOn] || changes[STORAGE_KEYS.blockedSites] || changes[STORAGE_KEYS.aiBlockedSites])) {
    applyBlockingRules();
  }
});

// Store blocked URLs for redirect (to prevent redirect loops)
const redirectingTabs = new Set();

// Listen for navigation events to check and auto-block sites
chrome.webNavigation.onBeforeNavigate.addListener(
  async (details) => {
    if (details.frameId !== 0) return; // Main frame only
    
    // Never block extension URLs or internal extension pages
    if (isExtensionUrl(details.url) || isExtensionInternalPage(details.url)) {
      return;
    }
    
    const blockedPageUrl = getBlockedPageUrl();
    
    // Skip if navigating to our blocked page or if we're already redirecting this tab
    if (details.url.startsWith(blockedPageUrl) || redirectingTabs.has(details.tabId)) {
      return;
    }
    
    const { isFocusModeOn } = await getState();
    
    if (!isFocusModeOn) {
      return;
    }
    
    // Check if URL should be blocked
    const state = await getState();
    const allBlockedSites = [...new Set([...state.blockedSites, ...state.aiBlockedSites])];
    
    if (urlMatchesBlockedKeywords(details.url, allBlockedSites)) {
      // Mark tab as redirecting to prevent loops
      redirectingTabs.add(details.tabId);
      
      // Update the tab URL to include the blocked URL as parameter
      const encodedUrl = encodeURIComponent(details.url);
      const redirectUrl = `${blockedPageUrl}?url=${encodedUrl}`;
      
      try {
        await chrome.tabs.update(details.tabId, { url: redirectUrl });
        console.log(`Redirected blocked URL: ${details.url} to ${redirectUrl}`);
        
        // Remove from redirecting set after a short delay
        setTimeout(() => {
          redirectingTabs.delete(details.tabId);
        }, 1000);
      } catch (error) {
        console.error('Error redirecting blocked URL:', error);
        redirectingTabs.delete(details.tabId);
      }
      return;
    }
    
    // Check and auto-block if needed (this will add to aiBlockedSites if not work-related)
    await checkAndBlockSite(details.url);
  },
  { url: [{ schemes: ['http', 'https'] }] }
);

// Also listen to tab updates as a backup
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only process when tab starts loading a new URL
  if (changeInfo.status !== 'loading' || !tab.url) {
    return;
  }
  
  // Never block extension URLs or internal extension pages
  if (isExtensionUrl(tab.url) || isExtensionInternalPage(tab.url)) {
    return;
  }
  
  const blockedPageUrl = getBlockedPageUrl();
  
  // Skip if navigating to our blocked page or if we're already redirecting
  if (tab.url.startsWith(blockedPageUrl) || redirectingTabs.has(tabId)) {
    return;
  }
  
  const { isFocusModeOn } = await getState();
  
  if (!isFocusModeOn) {
    return;
  }
  
  // Check if URL should be blocked
  const state = await getState();
  const allBlockedSites = [...new Set([...state.blockedSites, ...state.aiBlockedSites])];
  
  if (urlMatchesBlockedKeywords(tab.url, allBlockedSites)) {
    // Mark tab as redirecting
    redirectingTabs.add(tabId);
    
    // Redirect to blocked page
    const encodedUrl = encodeURIComponent(tab.url);
    const redirectUrl = `${blockedPageUrl}?url=${encodedUrl}`;
    
    try {
      await chrome.tabs.update(tabId, { url: redirectUrl });
      console.log(`Redirected blocked URL via onUpdated: ${tab.url}`);
      
      setTimeout(() => {
        redirectingTabs.delete(tabId);
      }, 1000);
    } catch (error) {
      console.error('Error redirecting blocked URL:', error);
      redirectingTabs.delete(tabId);
    }
    return;
  }
  
  // Check and auto-block if needed
  await checkAndBlockSite(tab.url);
});

// Clean up when tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  redirectingTabs.delete(tabId);
});


