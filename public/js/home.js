import './app.js';
const ranking = document.getElementById('home-ranking');
const status = document.getElementById('board-status');
const retry = document.getElementById('board-retry');
async function loadBoard() {
  retry.hidden = true;
  ranking.replaceChildren();
  status.textContent = 'Loading recorded captures…';
  try {
    const response = await fetch('/api/community', { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Unavailable');
    const data = await response.json();
    if (!Array.isArray(data.leaderboard)) throw new Error('Invalid board');
    for (const [index, player] of data.leaderboard.slice(0, 5).entries()) {
      const row = document.createElement('li');
      const rank = document.createElement('span');
      rank.className = 'board-rank';
      rank.textContent = String(index + 1).padStart(2, '0');
      const handle = document.createElement('strong');
      handle.textContent = player.handle;
      const score = document.createElement('span');
      score.className = 'board-score';
      score.textContent = player.completed + '/4';
      row.append(rank, handle, score);
      ranking.append(row);
    }
    status.textContent = data.leaderboard.length ? data.total + ' hackers with a recorded capture' : 'The board is open. Capture the first flag and set the pace.';
  } catch {
    status.textContent = 'The leaderboard is unavailable right now. You can still explore the labs.';
    retry.hidden = false;
  }
}
retry.addEventListener('click', loadBoard);
loadBoard();
