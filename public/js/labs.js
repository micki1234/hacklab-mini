import { isSimulated } from './edition.js';
import { lessons, labLink, api } from './app.js';
import { readProgress, revealHint, completeChallenge } from './progress.js';

const id = location.pathname === '/profile' ? 'idor-2' : new URLSearchParams(location.search).get('challenge');
const lesson = lessons.find(item => item.id === id);
if (!lesson) {
  document.getElementById('main').innerHTML = '<h1>That lab was not found.</h1><p>Choose one of the four training challenges.</p><a class="button primary" href="/challenges.html">Back to labs</a>';
} else {
  const index = lessons.indexOf(lesson);
  let sessionReady;
  let referrer=null;
  try { referrer=localStorage.getItem('hacklab-referrer'); } catch {}
  const startSession = () => api('/api/community/start', {challengeId:id,referrer}).catch(() => null);
  sessionReady=startSession();
  const byId = id => document.getElementById(id);
  const text = (id, value) => { byId(id).textContent = value; };
  document.title = `${lesson.name} — HackLab Mini`;
  text('lab-title', lesson.name);
  text('lab-category', lesson.category);
  text('lab-meta', `${lesson.difficulty} · +${lesson.xp} XP`);
  text('lab-number', `0${index + 1} / 04`);
  text('mission', lesson.mission);
  text('goal', lesson.goal);
  function renderHints() {
    const count = readProgress().hints[id];
    text('hint-count', `${count} / 3 used`);
    byId('hints').replaceChildren();
    lesson.hints.slice(0, count).forEach((hint, i) => {
      const p = document.createElement('p');
      p.className = 'hint';
      p.textContent = `${i + 1}. ${hint}`;
      byId('hints').append(p);
    });
    byId('show-hint').disabled = count >= 3;
    text('show-hint', count >= 3 ? 'All hints revealed' : `Show hint ${count + 1}`);
  }
  byId('show-hint').addEventListener('click', () => { revealHint(id); renderHints(); });
  renderHints();

  const store = byId('store-content');
  function showData(data, label) {
    const output = byId('response-output');
    output.hidden = false;
    output.textContent = `${label}\n\n${JSON.stringify(data, null, 2)}`;
  }
  async function loadProfile() {
    const profile = await api('/api/profile?user_id=7');
    text('profile-name', profile.name);
    text('profile-email', profile.email);
    text('profile-note', profile.private_note);
  }
  async function search(query) {
    const results = byId('products');
    results.replaceChildren();
    text('search-feedback', 'Searching…');
    byId('search-submit').disabled = true;
    try {
      const data = await api(`/api/search?q=${encodeURIComponent(query)}`);
      text('search-feedback', `${data.rows.length} result${data.rows.length === 1 ? '' : 's'}`);
      for (const row of data.rows) {
        const card = document.createElement('article');
        card.className = 'product';
        const icon = document.createElement('div');
        icon.className = 'product-art';
        icon.textContent = row.hidden === 1 ? '◇' : ({ 1: '▦', 2: '◒', 3: '♩', 4: '⌑' }[row.id] || '▧');
        const name = document.createElement('h3');
        name.textContent = String(row.name ?? 'Untitled result');
        const price = document.createElement('p');
        price.textContent = row.hidden === 1 ? 'Internal · hidden product' : typeof row.price === 'number' ? `$${row.price.toFixed(2)}` : String(row.price ?? '');
        card.append(icon, name, price);
        results.append(card);
      }
      if (!data.rows.length) text('search-feedback', 'No products found. Try a different search.');
      const flagOutput = byId('search-flag');
      flagOutput.hidden = !data.flag;
      flagOutput.textContent = data.flag ? `Hidden product found!\n${data.flag}` : '';
    } catch (error) { text('search-feedback', error.message); }
    finally { byId('search-submit').disabled = false; }
  }
  async function loadStore() {
    if (id === 'idor-1') {
      store.innerHTML = '<p class="eyebrow">YOUR RECENT PURCHASE</p><h2>Your order</h2><p class="muted">Thanks for shopping with us, Alice.</p><div class="order-card"><div class="keyboard-art small-keyboard" aria-hidden="true"><div class="keyboard-keys"></div></div><div><span class="small muted">ORDER #1001</span><h3>Mechanical Keyboard</h3><span class="pill">Delivered</span></div></div><button id="view-order" class="button shop-button">View order ↗</button><pre id="response-output" class="response" hidden></pre>';
      byId('view-order').insertAdjacentHTML('afterend', `<section class="request-editor" aria-label="Training request practice"><p class="eyebrow">REQUEST PRACTICE</p><p>Change the order number and send a new request to this fake shop.</p><form id="order-request-form"><label for="order-number">Order number</label><div class="request-controls"><code>GET /api/orders/</code><input id="order-number" value="1001" inputmode="numeric" pattern="[0-9]{1,8}" maxlength="8" required><button class="button shop-button" id="send-order">Send request</button></div></form><a id="open-order" href="/api/orders/1001" target="_blank" rel="noopener">Open this request in a new tab ↗</a><p id="order-feedback" role="status"></p></section>`);
      async function requestOrder(number) {
        text('order-feedback', 'Sending request…');
        byId('response-output').hidden = true;
        byId('send-order').disabled = true;
        byId('view-order').disabled = true;
        try {
          showData(await api(`/api/orders/${encodeURIComponent(number)}`), `GET /api/orders/${number}`);
          text('order-feedback', 'Response received. Read the owner and any flag below.');
        } catch (error) { text('order-feedback', error.message); }
        finally { byId('send-order').disabled = false; byId('view-order').disabled = false; }
      }
      byId('order-number').addEventListener('input', () => {
        byId('open-order').href = `/api/orders/${encodeURIComponent(byId('order-number').value)}`;
      });
      byId('order-request-form').addEventListener('submit', event => {
        event.preventDefault(); requestOrder(byId('order-number').value);
      });
      byId('view-order').addEventListener('click', () => {
        byId('order-number').value = '1001';
        byId('open-order').href = '/api/orders/1001';
        requestOrder('1001');
      });
    } else if (id === 'idor-2') {
      text('store-tab', 'Your profile');
      store.innerHTML = '<p class="eyebrow">YOUR ACCOUNT</p><h2>Your profile</h2><p class="muted">Your details, all in one place.</p><div class="profile-card"><span class="big-avatar">A</span><h3 id="profile-name">Loading…</h3><dl><dt>Email address</dt><dd id="profile-email"></dd><dt>Private note</dt><dd id="profile-note"></dd></dl></div><button id="reload-profile" class="button shop-button">Reload profile ↻</button>';
      byId('reload-profile').addEventListener('click', () => loadProfile().catch(error => text('lab-feedback', error.message)));
      await loadProfile();
    } else {
      text('store-tab', 'Shop products');
      store.innerHTML = '<p class="eyebrow">GOOD THINGS FOR YOUR DESK</p><h2>Find your next upgrade.</h2><form id="search-form" class="search-form"><label class="sr-only" for="search-input">Search products</label><input id="search-input" name="search" placeholder="Search products…" maxlength="300" autocomplete="off" spellcheck="false"><button id="search-submit" class="button shop-button">Search</button></form><p id="search-feedback" role="status" class="small muted"></p><pre id="search-flag" class="response" hidden></pre><div id="products" class="products"></div><details class="guide query-guide"><summary>How this shop searches · query guide</summary><p>SQL is the language the shop uses to ask its database for products. This is the query used by this training shop:</p><pre>SELECT id, name, price, hidden\nFROM products\nWHERE hidden = 0\nAND name LIKE \'%YOUR_SEARCH%\'</pre><p>The % marks mean “any text”. Quotes surround text. AND needs both conditions to be true. OR needs just one. A hidden value of 1 means the product should stay out of the shop.</p><p>For the final lab: UNION SELECT joins results from another query. Both queries must return the same number of columns. The fake secret_notes table has id and message columns.</p></details>';
      byId('search-form').addEventListener('submit', event => { event.preventDefault(); search(byId('search-input').value); });
      if (isSimulated) {
        const guide = store.querySelector('.query-guide');
        guide.querySelector('p').textContent = 'This online edition simulates the query below. It does not run SQL. Normal searches match literal product names.';
        guide.insertAdjacentHTML('beforeend', '<p><strong>Supported practice:</strong> close the search with a single quote, add OR with an equality check (such as two equal numbers), then end with --. For the last lab, use UNION SELECT with id, message, 0, 0 FROM secret_notes after the quote and finish with --. Spaces and letter case can vary. Other SQL commands are not simulated.</p>');
      }
      await search('');
    }
  }
  loadStore().catch(error => text('lab-feedback', error.message));
  byId('reset-lab').addEventListener('click', async () => {
    if (!confirm('Restore the fake shop and clear your current search? Your XP and completed labs will stay saved.')) return;
    byId('reset-lab').disabled = true;
    try { await api('/api/reset-lab', {}); await loadStore(); text('lab-feedback', 'Lab reset. Your XP and progress are safe.'); }
    catch (error) { text('lab-feedback', error.message); }
    finally { byId('reset-lab').disabled = false; }
  });
  byId('flag-form').addEventListener('submit', async event => {
    event.preventDefault();
    const submit = event.currentTarget.querySelector('button');
    submit.disabled = true;
    try {
      await sessionReady;
      const session=await startSession();
      const result = await api(session ? '/api/community/complete' : '/api/submit-flag', { challengeId: id, flag: byId('flag-input').value });
      if (!result.correct) { text('flag-feedback', 'Not quite. Copy the full flag, including FLAG{ and the closing }.'); return; }
      const completed = completeChallenge(id);
      text('flag-feedback', 'Correct flag. Lab complete!');
      text('found', lesson.found);
      text('reward', completed.already ? `${lesson.xp} XP already earned` : `+${result.xp} XP`);
      text('stars', '★'.repeat(completed.stars) + '☆'.repeat(3 - completed.stars));
      byId('stars').setAttribute('aria-label', `${completed.stars} out of 3 stars`);
      text('why', lesson.why); text('fix', lesson.fix);
      text('bad-logic', lesson.bad); text('good-logic', lesson.good);
      const next = lessons[index + 1];
      byId('next-lab').href = next ? labLink(next) : '/challenges.html';
      text('next-lab', next ? 'Next challenge ↗' : 'See your progress ↗');
      if(result.me) {
      const seconds=result.seconds;
      text('capture-stats', `${result.me.handle} · Challenge ${String(index+1).padStart(2,'0')} · ${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')} · Rank #${result.me.rank} / ${result.total}`);
      text('capture-next', result.me.founding ? `Founding Hacker #${String(result.me.founding).padStart(3,'0')} — download your badge` : result.me.completed===4 ? '2/2 tracks captured — reserve Mission #03 access' : 'View your rank and invite hackers');
      } else { text('capture-stats','Flag captured. Community recording is unavailable; replay this challenge later to record your rank.'); text('capture-next','View community status'); }
      byId('completion').showModal();
    } catch (error) { text('flag-feedback', error.message); }
    finally { submit.disabled = false; }
  });
  byId('close-completion').addEventListener('click', () => byId('completion').close());
}
