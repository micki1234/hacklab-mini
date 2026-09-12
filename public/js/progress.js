const key = 'hacklab-mini-progress-v1';
const points = { 'idor-1': 100, 'idor-2': 150, 'sqli-1': 150, 'sqli-2': 200 };
let memory = { completed: [], xp: 0, hints: {}, stars: {} };
export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && typeof saved === 'object') memory = saved;
  } catch { /* Continue in this tab if storage is unavailable or damaged. */ }
  const completed = [...new Set(Array.isArray(memory.completed) ? memory.completed : [])].filter(id => Object.hasOwn(points, id));
  const hints = {}, stars = {};
  for (const id of Object.keys(points)) {
    hints[id] = Math.max(0, Math.min(3, Number(memory.hints?.[id]) || 0));
    stars[id] = Math.max(1, Math.min(3, Number(memory.stars?.[id]) || 3));
  }
  memory = { completed, xp: completed.reduce((sum, id) => sum + points[id], 0), hints, stars };
  return memory;
}
function save(progress) {
  memory = progress;
  try { localStorage.setItem(key, JSON.stringify(progress)); }
  catch { document.getElementById('storage-notice')?.removeAttribute('hidden'); }
  window.dispatchEvent(new Event('progresschange'));
}
export function revealHint(id) {
  const progress = readProgress();
  progress.hints[id] = Math.min(3, progress.hints[id] + 1);
  save(progress);
}
export function completeChallenge(id) {
  const progress = readProgress();
  const already = progress.completed.includes(id);
  if (!already) {
    progress.completed.push(id);
    progress.xp += points[id];
    progress.stars[id] = progress.hints[id] === 0 ? 3 : progress.hints[id] === 1 ? 2 : 1;
    save(progress);
  }
  return { already, stars: progress.stars[id] };
}
export function resetProgress() {
  save({ completed: [], xp: 0, hints: {}, stars: {} });
}
