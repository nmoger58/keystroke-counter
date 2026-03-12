// Background service worker - aggregates keystroke counts from all tabs

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ 
    totalKeys: 0, 
    sessionKeys: 0,
    todayKeys: 0,
    lastDate: new Date().toDateString(),
    history: []
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'KEYPRESS') {
    chrome.storage.local.get(['totalKeys', 'sessionKeys', 'todayKeys', 'lastDate', 'history'], (data) => {
      const today = new Date().toDateString();
      let todayKeys = data.todayKeys || 0;
      let history = data.history || [];

      // Reset today's count if it's a new day
      if (data.lastDate !== today) {
        // Save yesterday to history
        if (data.todayKeys > 0) {
          history.push({ date: data.lastDate, count: data.todayKeys });
          if (history.length > 7) history = history.slice(-7); // keep last 7 days
        }
        todayKeys = 0;
      }

      const newTotal = (data.totalKeys || 0) + 1;
      const newSession = (data.sessionKeys || 0) + 1;
      todayKeys += 1;

      chrome.storage.local.set({
        totalKeys: newTotal,
        sessionKeys: newSession,
        todayKeys: todayKeys,
        lastDate: today,
        history: history
      });
    });
  }

  if (message.type === 'RESET_SESSION') {
    chrome.storage.local.set({ sessionKeys: 0 });
  }

  if (message.type === 'GET_STATS') {
    chrome.storage.local.get(null, (data) => {
      sendResponse(data);
    });
    return true; // keep channel open for async response
  }
});
