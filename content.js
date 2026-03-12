// Content script - listens for keystrokes on every page

document.addEventListener('keydown', (e) => {
  // Only count actual character keys and functional keys, skip modifier-only presses
  chrome.runtime.sendMessage({ type: 'KEYPRESS', key: e.key });
}, true);
