const totalEl = document.getElementById('totalKeys');
const todayEl = document.getElementById('todayKeys');
const sessionEl = document.getElementById('sessionKeys');
const barChart = document.getElementById('barChart');
const resetBtn = document.getElementById('resetBtn');

function formatNum(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
}

function getDayLabel(dateStr) {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  return days[new Date(dateStr).getDay()];
}

function renderChart(history, todayKeys, lastDate) {
  barChart.innerHTML = '';

  // Build 7-day array: history + today
  const allDays = [...history, { date: lastDate, count: todayKeys }];
  
  // Fill to 7 days
  const today = new Date();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toDateString();
    const found = allDays.find(h => h.date === dateStr);
    days.push({ date: dateStr, count: found ? found.count : 0, isToday: i === 0 });
  }

  const maxVal = Math.max(...days.map(d => d.count), 1);

  days.forEach(day => {
    const wrap = document.createElement('div');
    wrap.className = 'bar-wrap';

    const bar = document.createElement('div');
    bar.className = 'bar' + (day.isToday ? ' today' : '');
    const heightPct = Math.max((day.count / maxVal) * 100, 3);
    bar.style.height = heightPct + '%';
    bar.title = `${day.date}: ${day.count} keys`;

    const label = document.createElement('div');
    label.className = 'bar-day' + (day.isToday ? ' today' : '');
    label.textContent = day.isToday ? 'NOW' : getDayLabel(day.date);

    wrap.appendChild(bar);
    wrap.appendChild(label);
    barChart.appendChild(wrap);
  });
}

function loadStats() {
  chrome.runtime.sendMessage({ type: 'GET_STATS' }, (data) => {
    if (!data) return;

    const prev = parseInt(totalEl.textContent.replace(/[KM]/, '')) || 0;
    const curr = data.totalKeys || 0;

    totalEl.textContent = formatNum(curr);
    todayEl.textContent = formatNum(data.todayKeys || 0);
    sessionEl.textContent = formatNum(data.sessionKeys || 0);

    if (curr > prev) {
      totalEl.classList.add('bump');
      setTimeout(() => totalEl.classList.remove('bump'), 200);
    }

    renderChart(data.history || [], data.todayKeys || 0, data.lastDate || new Date().toDateString());
  });
}

// Poll for updates while popup is open
loadStats();
const interval = setInterval(loadStats, 500);
window.addEventListener('unload', () => clearInterval(interval));

resetBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'RESET_SESSION' }, () => {
    sessionEl.textContent = '0';
    resetBtn.textContent = 'RESET ✓';
    resetBtn.style.color = 'var(--accent)';
    resetBtn.style.borderColor = 'var(--accent)';
    setTimeout(() => {
      resetBtn.textContent = 'Reset Session';
      resetBtn.style.color = '';
      resetBtn.style.borderColor = '';
    }, 1500);
  });
});
