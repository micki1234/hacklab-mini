import { isSimulated } from './edition.js';
import { readProgress, resetProgress } from './progress.js';

export const lessons = [
  { id: 'idor-1', name: "Someone Else’s Order", category: 'Broken access control', difficulty: 'Easy', xp: 100, minutes: '5–10',
    mission: 'Someone thinks customers can see orders that do not belong to them.', goal: 'Find another customer’s order.',
    hints: ['Pay attention to the order number.', 'Use Request practice below the View order button. You can edit the order number there.', 'Change 1001 to 1002 and click Send request. Read the returned owner and copy the flag.'],
    why: 'The server knew Alice was logged in, but it did not check whether the order belonged to Alice.',
    fix: 'Check that the logged-in user owns the requested order before returning it.', found: 'Broken access control / IDOR',
    bad: 'Ask for an order → return the order', good: 'Ask for an order → check its owner → show it or block it' },
  { id: 'idor-2', name: 'Hidden Profile Request', category: 'Broken access control', difficulty: 'Easy', xp: 150, minutes: '5–10',
    mission: 'The profile page looks normal, but something happens in the background.', goal: 'Find another user’s profile.',
    hints: ['Not everything appears in the browser address bar.', 'Open Developer Tools. Reload the profile while the Network tab is open.', 'Open Network → Fetch/XHR and click the profile request. Under Headers, copy its Request URL into a new tab. Change user_id=7 to user_id=8 in the address bar and press Enter.'],
    why: 'Websites often load data using APIs. The server must check permissions for every request, not just the page.',
    fix: 'Use the logged-in user’s identity and check which profiles that user may see.', found: 'Broken access control / BOLA',
    bad: 'Trust the user number in the request', good: 'Check permission for every API request' },
  { id: 'sqli-1', name: 'Broken Product Search', category: 'SQL injection', difficulty: 'Easy', xp: 150, minutes: '10–15',
    mission: 'The shop search is acting strangely.', goal: 'Make the search show products that should normally stay hidden.',
    hints: ['Try unusual characters in the search box. A single quote is a useful place to start.', 'The search text is used inside a database query. Open the query guide below.', 'A quote can end the search text. OR can add an always-true condition; -- ignores the rest of a SQL line. Try combining these ideas.'],
    why: 'The application placed your text directly inside a SQL command.',
    fix: 'Real applications should use parameterized queries or prepared statements. Keep SQL and user input separate.', found: 'SQL injection',
    bad: 'SQL + user input', good: 'SQL query + parameter' },
  { id: 'sqli-2', name: 'Find the Hidden Flag', category: 'SQL injection', difficulty: 'Medium', xp: 200, minutes: '10–15',
    mission: 'The shop search may reveal more than products.', goal: 'Find the hidden flag stored inside the training database.',
    hints: ['The product search talks directly to the training database.', 'There is a secret_notes table with id and message columns. The shop query returns four columns.', 'UNION SELECT can add rows from another table. Match the four columns: id, message, 0, 0. Close the search quote first and use -- to ignore its ending.'],
    why: 'SQL injection can sometimes expose information that the application never meant to show.',
    fix: 'Never trust user input inside a SQL command. Use parameters and allow the database only the access it needs.', found: 'SQL injection / hidden data',
    bad: 'User text changes what the query reads', good: 'A prepared query treats user text only as a value' }
];
export function labLink(lesson) { return lesson.id === 'idor-2' ? '/profile' : `/lab.html?challenge=${lesson.id}`; }
export async function api(url, body) {
  let response;
  try { response = await fetch(url, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch { throw new Error('Cannot reach the lab. Check that the app is running, then try again.'); }
  let result;
  try { result = await response.json(); }
  catch { throw new Error('The lab service is unavailable. Reload the page and try again.'); }
  if (!response.ok) throw new Error(result.error || 'The request did not work. Try again.');
  return result;
}
if (isSimulated) {
  lessons[2].why = 'You simulated what happens when an app puts your text inside a SQL command.';
  lessons[3].why = 'You simulated how SQL injection can expose information the app did not mean to show.';
  lessons[2].hints[1] = 'Open the query guide. This simulation supports OR with a number or text equality check.';
  lessons[3].hints[0] = 'The online shop simulates a database query. No real database is connected.';
}
function updateProgress() {
  const progress = readProgress();
  document.querySelectorAll('[data-xp]').forEach(el => el.textContent = `${progress.xp} XP`);
  document.querySelectorAll('[data-count]').forEach(el => el.textContent = `${progress.completed.length} / 4`);
  document.querySelectorAll('progress').forEach(el => el.value = progress.completed.length);
  document.querySelectorAll('[data-lesson]').forEach(el => {
    const id = el.dataset.lesson;
    const done = progress.completed.includes(id);
    el.classList.toggle('solved', done);
    el.querySelector('.lesson-status').textContent = done ? `Completed · ${'★'.repeat(progress.stars[id])}` : 'Ready to start';
    el.querySelector('.card-action').textContent = done ? 'Revisit lab ↗' : 'Start lab ↗';
  });
  const next = lessons.find(lesson => !progress.completed.includes(lesson.id));
  const resume = document.getElementById('resume');
  if (resume) {
    resume.href = next ? labLink(next) : '/lab.html?challenge=idor-1';
    resume.textContent = progress.completed.length === 4 ? 'Revisit the labs ↗' : progress.completed.length ? 'Continue learning ↗' : 'Start your first lab ↗';
  }
  const complete = document.getElementById('all-complete');
  if (complete) complete.hidden = progress.completed.length !== 4;
}
document.querySelectorAll('[data-cards]').forEach(container => {
  const selected = container.dataset.cards === 'idor' ? lessons.slice(0, 2) : lessons.slice(2);
  for (const lesson of selected) {
    const index = lessons.indexOf(lesson);
    container.insertAdjacentHTML('beforeend', `<a class="lesson-card" data-lesson="${lesson.id}" href="${labLink(lesson)}"><div class="card-top"><span class="lesson-number">0${index + 1}</span><span class="pill ${lesson.difficulty === 'Medium' ? 'medium' : ''}">${lesson.difficulty}</span></div><h3>${lesson.name}</h3><p>${lesson.goal}</p><div class="card-meta"><span>${lesson.minutes} min</span><strong>+${lesson.xp} XP</strong></div><div class="card-bottom"><span class="lesson-status"></span><span class="card-action"></span></div></a>`);
  }
});
document.getElementById('reset-progress')?.addEventListener('click', () => {
  if (confirm('Reset all XP, completed labs, stars, and hints in this browser? This cannot be undone.')) resetProgress();
});
window.addEventListener('progresschange', updateProgress);
window.addEventListener('storage', updateProgress);
updateProgress();
