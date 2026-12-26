{
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // Sprache, Auswahl und Entwurf bleiben nur in diesem Browser
  const KEY = 'nebula-best-of';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const S = {
    lang: saved.lang || ((navigator.language || 'de').startsWith('de') ? 'de' : 'en'),
    now: 0, side: 'A', kind: 'all', q: '',
    picks: new Set((saved.picks || []).filter((id) => PROJECTS.some((p) => p.id === id))),
  };
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify({ lang: S.lang, picks: [...S.picks], what: $('what').value, who: $('who').value, when: $('when').value })); } catch {}
  };
  const t = (pair) => pair[S.lang === 'de' ? 0 : 1];
  const T = (de, en) => (S.lang === 'de' ? de : en);
  const num = (n) => n.toLocaleString(S.lang === 'de' ? 'de-DE' : 'en-GB');
  const link = (p) => (p.live ? (S.lang === 'en' && p.urlEn) || p.url : p.src);
  const linkText = (p) => (p.live ? T('Live ansehen', 'Open live') : T('Zum Repo', 'View repo'));
  const PLAY = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 1.5v13l11-6.5z"/></svg>';
  const STOP = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2.5 2h4v12h-4zM9.5 2h4v12h-4z"/></svg>';

  // ---------- Bühne ----------
  function stage() {
    const p = PROJECTS[S.now];
    for (const k of ['ground', 'ink', 'pop', 'sup']) root.style.setProperty('--' + k, p[k]);
    $('rank').textContent = T(`Platz ${S.now + 1}`, `No. ${S.now + 1}`) + (p.live ? '' : T(', pausiert', ', on hold'));
    $('name').textContent = p.name;
    $('line').textContent = t(p.line);
    $('open').href = link(p);
    $('open').textContent = linkText(p);
    $('sleeve').innerHTML = cover(p.id);
    $('label').innerHTML = cover(p.id);
    $('shot').src = 'shots/' + p.shot;
    $('shot').alt = t(p.shotAlt);
    document.querySelectorAll('#thumbs button').forEach((b, i) => b.setAttribute('aria-current', i === S.now));
    document.querySelectorAll('#list li').forEach((l) => l.classList.toggle('now', l.dataset.id === p.id));
    side(); controls(); floor();
  }
  function controls() {
    const p = PROJECTS[S.now], on = Sound.on, picked = S.picks.has(p.id);
    root.classList.toggle('playing', on);
    $('play').innerHTML = on ? STOP + T('Anhalten', 'Stop') : PLAY + T('Abspielen', 'Play');
    $('disc').setAttribute('aria-label', on ? T('Platte anhalten', 'Stop the record') : T(`${p.name} abspielen`, `Play ${p.name}`));
    $('want').textContent = picked ? T('Ist in der Anfrage', 'In your enquiry') : T('So etwas brauche ich', 'I need this');
    $('want').setAttribute('aria-pressed', picked);
  }
  function side() {
    const p = PROJECTS[S.now], a = S.side === 'A';
    for (const k of 'AB') { $('tab' + k).setAttribute('aria-selected', S.side === k); $('tab' + k).tabIndex = S.side === k ? 0 : -1; }
    $('side').setAttribute('aria-labelledby', 'tab' + S.side);
    $('side').innerHTML = a
      ? `<ul>${p.facts.map((f) => `<li>${esc(t(f))}</li>`).join('')}</ul>`
      : `<p>${esc(t(p.built))}</p>${p.stack.length ? `<div class="tags">${p.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</div>` : ''}${p.src ? `<p><a href="${p.src}" target="_blank" rel="noopener">${T('Repo auf GitHub', 'Repo on GitHub')}</a></p>` : ''}`;
  }
  function put(i, { play = Sound.on, scroll = false, hash = true } = {}) {
    S.now = (i + PROJECTS.length) % PROJECTS.length;
    const p = PROJECTS[S.now];
    if (play) startSound(p);
    stage();
    if (hash) history.replaceState(null, '', '#' + p.id);
    root.classList.remove('swap'); void $('deck').offsetWidth; root.classList.add('swap');
    showThumb(still.matches ? 'auto' : 'smooth');
    if (scroll) scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' });
  }
  function showThumb(behavior) {
    const box = $('thumbs'), th = box.children[S.now];
    box.scrollTo({ left: th.offsetLeft - box.offsetLeft - box.clientWidth / 2 + th.clientWidth / 2, behavior });
  }
  function startSound(p) { try { Sound.start(p.beat); } catch { Sound.stop(); } }
  function toggleSound() {
    if (Sound.on) Sound.stop(); else startSound(PROJECTS[S.now]);
    controls(); floor();
  }

  // Tanzboden: Kacheln in Zentralperspektive. Wechselt nur einmal pro Schlag, also gut zweimal pro Sekunde.
  let beatNo = 0;
  const mix = (a, b, k) => {
    const c = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = c(a), y = c(b);
    return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join()})`;
  };
  function floor() {
    const c = $('floor'), w = c.clientWidth, h = c.clientHeight, r = Math.min(devicePixelRatio || 1, 2), g = c.getContext('2d');
    if (!w) return;
    if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    g.setTransform(r, 0, 0, r, 0, 0);
    const p = PROJECTS[S.now], on = Sound.on && !still.matches, far = 3.6, rows = 6, tile = Math.max(120, w / 9);
    const Y = (z) => (h * (1 / z - 1 / far)) / (1 - 1 / far), X = (n, z) => w / 2 + (n * tile) / z;
    const base = mix(p.ground, '#000000', 0.26), dim = mix(p.ground, p.sup, 0.32), lit = [p.pop, p.sup, mix(p.ground, p.ink, 0.8)];
    g.fillStyle = mix(p.ground, '#000000', 0.42); g.fillRect(0, 0, w, h);
    const half = Math.ceil((w * far) / tile / 2) + 1;
    for (let row = 0; row < rows; row++) {
      const z0 = 1 + ((far - 1) * row) / rows, z1 = 1 + ((far - 1) * (row + 1)) / rows - 0.03;
      for (let n = -half; n < half; n++) {
        const k = Math.abs(n + 0.5) - 0.5 + row, m = (((k - (on ? beatNo : 0)) % 4) + 4) % 4;
        g.fillStyle = m === 0 ? (on ? lit[(row + beatNo) % 3] : dim) : m === 2 && on ? dim : base;
        g.beginPath(); g.moveTo(X(n + 0.02, z0), Y(z0)); g.lineTo(X(n + 0.98, z0), Y(z0)); g.lineTo(X(n + 0.98, z1), Y(z1)); g.lineTo(X(n + 0.02, z1), Y(z1)); g.fill();
      }
    }
  }
  Sound.onBeat((n) => { beatNo = n; floor(); });

  // ---------- Charts ----------
  function crate() {
    $('thumbs').innerHTML = PROJECTS.map((p, i) => `<button type="button" data-i="${i}" aria-label="${esc(T(`${p.name} auflegen`, `Put on ${p.name}`))}">${cover(p.id)}</button>`).join('');
  }
  function kinds() {
    const all = [['all', ['Alle', 'All']], ...Object.entries(KINDS), ['live', ['Nur live', 'Live only']]];
    $('kinds').innerHTML = all.map(([k, v]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${S.kind === k}">${t(v)}</button>`).join('');
  }
  function list() {
    const q = S.q.trim().toLowerCase();
    const hit = PROJECTS.map((p, i) => [p, i]).filter(([p]) =>
      (S.kind === 'all' || (S.kind === 'live' ? p.live : p.kind === S.kind)) &&
      (!q || [p.name, t(p.line), t(p.built), t(KINDS[p.kind]), ...p.stack, ...p.facts.map(t)].join(' ').toLowerCase().includes(q)));
    $('hits').textContent = hit.length === PROJECTS.length
      ? T('Tippe auf ein Projekt, um es aufzulegen.', 'Tap a project to put it on.')
      : T(`${hit.length} von ${PROJECTS.length} Projekten`, `${hit.length} of ${PROJECTS.length} projects`);
    $('list').innerHTML = hit.map(([p, i]) => `<li data-id="${p.id}" class="${i === S.now ? 'now' : ''}">
      <button class="put" type="button" data-i="${i}"><b>${i + 1}</b>${cover(p.id)}<span><strong>${esc(p.name)}</strong><small>${esc(t(p.line))}</small></span><small>${t(KINDS[p.kind])}<br>${p.live ? 'Live' : T('Pausiert', 'On hold')}</small></button>
      <a class="line" href="${link(p)}" target="_blank" rel="noopener" aria-label="${esc(p.name + ': ' + linkText(p))}">${linkText(p)}</a>
    </li>`).join('') || `<li id="none" style="display:block"><p>${T('Dazu gibt es noch keine Platte.', 'No record for that yet.')}</p><button class="line" type="button" id="reset">${T('Suche und Filter zurücksetzen', 'Clear search and filters')}</button></li>`;
  }

  // ---------- Mechanik 1: Drop mit Mindestmenge ----------
  const NEED = 26, D = { others: 17, mine: 0, stage: 0, from: 'DE', due: 0 };
  const DAYS = { DE: [1, 3], EU: [3, 7], US: [5, 10], CN: [7, 15] };
  const clock = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, '0')).join(':'); };
  function drop() {
    const n = D.others + D.mine, names = T(['Sammeln', 'Bezahlen', 'Versand', 'Geliefert'], ['Collecting', 'Payment', 'Shipping', 'Delivered']);
    const msg = [
      T(`Noch ${NEED - n} Vorbestellungen, dann startet die Produktion. Vorher zahlt niemand.`, `${NEED - n} more pre-orders and production starts. Nobody pays before that.`),
      `${T('Mindestmenge erreicht. Zeit zum Bezahlen:', 'Minimum reached. Time left to pay:')} <b id="due">${clock(D.due - Date.now())}</b>`,
      T(`Unterwegs aus ${D.from}, Lieferzeit ${DAYS[D.from].join(' bis ')} Tage.`, `On its way from ${D.from}, ${DAYS[D.from].join(' to ')} days.`),
      T('Angekommen. Für jeden Drop gibt es 25 Coins.', 'Delivered. Every drop earns 25 coins.'),
    ][D.stage];
    const act = [
      `<button class="solid" type="button" data-d="me">${T('Vorbestellen', 'Pre-order')}</button><button class="line" type="button" data-d="crowd">${T('5 andere bestellen vor', '5 others pre-order')}</button>`,
      `<button class="solid" type="button" data-d="go">${T('Bezahlen (Demo)', 'Pay (demo)')}</button>`,
      `<button class="solid" type="button" data-d="go">${T('Paket ist da', 'Parcel arrived')}</button>`,
      `<button class="solid" type="button" data-d="reset">${T('Neuen Drop starten', 'Start a new drop')}</button>`,
    ][D.stage];
    $('drop').innerHTML = `<h3>${T('Drop mit Mindestmenge', 'Drop with a minimum')}</h3>
      <p>${T('Beispiel: ein Hoodie, der erst ab 26 Vorbestellungen produziert wird.', 'Example: a hoodie that is only made once 26 people pre-order.')}</p>
      <div><p class="big">${n} / ${NEED}</p></div>
      <div class="tiles" aria-hidden="true">${Array.from({ length: NEED }, (_, i) => `<i class="${i < D.others ? 'on' : i < n ? 'me' : ''}"></i>`).join('')}</div>
      <ol class="steps">${names.map((s, i) => `<li class="${i <= D.stage ? 'on' : ''}"${i === D.stage ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>
      <p role="status">${msg}</p>
      <div class="end"><p style="margin-bottom:8px;font-weight:600">${T('Versand aus', 'Ships from')}</p><div class="row">${Object.keys(DAYS).map((k) => `<button class="chip" type="button" data-from="${k}" aria-pressed="${D.from === k}">${k}, ${DAYS[k].join('–')} ${T('Tage', 'days')}</button>`).join('')}</div></div>
      <div class="row">${act}</div>`;
  }
  function dropDo(what) {
    if (what === 'me') D.mine++;
    if (what === 'crowd') D.others = Math.min(D.others + 5, NEED - D.mine);
    if (what === 'go') D.stage++;
    if (what === 'reset') Object.assign(D, { others: 17, mine: 0, stage: 0 });
    if (D.stage === 0 && D.others + D.mine >= NEED) { D.stage = 1; D.due = Date.now() + 72 * 3600e3; }
    drop();
    ($('drop').querySelector(`[data-d="${what}"]`) || $('drop').querySelector('[data-d]')).focus({ preventScroll: true });
  }

  // ---------- Mechanik 2: Handzeichen ----------
  const HANDS = ['✋', '🤚', '🖐️', '✌️', '🤟', '🤘', '🤙', '👍', '👎', '👌', '🤏', '✊', '👊', '🤛', '🤜', '👏', '🙌', '🤝', '👐', '🤲'];
  const H = { hand: '🤙', until: Date.now() + 30 * 60e3, state: 'show' };
  function sign() {
    const late = H.state === 'show' && Date.now() >= H.until;
    const text = late ? T('Zeit abgelaufen. Zieh ein neues Zeichen.', 'Time is up. Draw a new sign.') : {
      show: `${T('Mach ein Foto von dir mit diesem Zeichen. Zeit:', 'Take a photo of yourself showing this sign. Time left:')} <b id="left">${clock(H.until - Date.now()).slice(3)}</b>`,
      sent: T('Ansicht im Admin-Bereich: Zeigt das Foto dieses Zeichen?', 'Admin view: does the photo show this sign?'),
      ok: T('Freigegeben. Die Bestellung läuft weiter.', 'Approved. The order goes ahead.'),
      no: T('Abgelehnt. Ein neues Zeichen ist nötig.', 'Rejected. A new sign is needed.'),
    }[H.state];
    const redraw = `<button class="${H.state === 'show' && !late ? 'line' : 'solid'}" type="button" data-h="new">${T('Neues Zeichen ziehen', 'Draw a new sign')}</button>`;
    $('sign').innerHTML = `<h3>${T('Handzeichen statt Ausweis', 'A hand sign instead of an ID')}</h3>
      <p>${T('Eines von 20 Zeichen, 30 Minuten gültig. So lässt sich kein altes Foto wiederverwenden. Eine Altersprüfung ersetzt das nicht.', 'One of 20 signs, valid for 30 minutes, so nobody can reuse an old photo. It does not replace an age check.')}</p>
      <div class="hand"><span role="img" aria-label="${T('Gezogenes Handzeichen', 'Drawn hand sign')}">${H.hand}</span><p role="status">${text}</p></div>
      <div class="row end">${H.state === 'show' && !late ? `<button class="solid" type="button" data-h="sent">${T('Foto schicken (Demo)', 'Send photo (demo)')}</button>${redraw}`
      : H.state === 'sent' ? `<button class="solid" type="button" data-h="ok">${T('Freigeben', 'Approve')}</button><button class="line" type="button" data-h="no">${T('Ablehnen', 'Reject')}</button>` : redraw}</div>`;
  }
  function signDo(what) {
    if (what === 'new') {
      const rest = HANDS.filter((h) => h !== H.hand);
      Object.assign(H, { hand: rest[Math.floor(Math.random() * rest.length)], until: Date.now() + 30 * 60e3, state: 'show' });
    } else H.state = what;
    sign();
    ($('sign').querySelector(`[data-h="${what}"]`) || $('sign').querySelector('[data-h]')).focus({ preventScroll: true });
  }
  setInterval(() => {
    const due = $('due'), left = $('left');
    if (due) due.textContent = clock(D.due - Date.now());
    if (left) { if (Date.now() >= H.until) sign(); else left.textContent = clock(H.until - Date.now()).slice(3); }
  }, 1000);

  // ---------- Mechanik 3: Coins und Stufen ----------
  const C = { orders: 6, cart: 35, invites: 2, drops: 3 };
  const SL = [['orders', 0, 40, ['Bestellungen', 'Orders']], ['cart', 5, 200, ['Euro pro Bestellung', 'Euros per order']], ['invites', 0, 20, ['Einladungen', 'Invites']], ['drops', 0, 20, ['Drops', 'Drops']]];
  const TIERS = [['Nutzer', {}], ['Kunde', { orders: 1, spent: 25 }], ['Nutzer Plus', { invites: 2, orders: 3, spent: 100 }], ['Kunde Plus', { invites: 5, orders: 10, spent: 250 }], ['VIP', { coins: 1000 }], ['Nebula', { coins: 5000 }]];
  function sliders() {
    $('sliders').innerHTML = SL.map(([k, a, b, l]) => `<div><label for="s-${k}">${t(l)} <output id="o-${k}">${C[k]}</output></label><input type="range" id="s-${k}" min="${a}" max="${b}" value="${C[k]}"></div>`).join('');
  }
  function tiers() {
    const spent = C.orders * C.cart, have = { orders: C.orders, invites: C.invites, spent, coins: Math.floor(spent * 5) + C.invites * 100 + C.drops * 25 };
    const unit = { orders: T('Bestellungen', 'orders'), invites: T('Einladungen', 'invites'), spent: T('Euro Umsatz', 'euros spent'), coins: 'Coins' };
    const off = spent >= 5000 ? 20 : spent >= 1500 ? 15 : spent >= 500 ? 10 : spent >= 100 ? 5 : 0;
    $('tiers').innerHTML = `<div><p class="big">${num(have.coins)} Coins</p><p style="margin-top:8px">${T(`Bei ${num(spent)} Euro Umsatz`, `At ${num(spent)} euros spent`)}${off ? T(`, dazu ${off} % Rabatt aus dem zweiten Shop-Repo.`, `, plus the ${off}% discount from the second shop repo.`) : T('. Ab 100 Euro kommt Rabatt dazu.', '. A discount starts at 100 euros.')}</p></div>
      <ol>${TIERS.map(([name, need], i) => {
        const miss = Object.entries(need).filter(([k, v]) => have[k] < v).map(([k, v]) => `${num(v - have[k])} ${unit[k]}`);
        return `<li class="${miss.length ? '' : 'on'}" style="--h:${40 + i * 12}%"><b>${name}</b><span>${miss.length ? T('Fehlen: ', 'Missing: ') + miss.join(', ') : need.coins ? T('Kaufbar', 'Can buy') : T('Erreicht', 'Reached')}</span></li>`;
      }).join('')}</ol>`;
  }

  // ---------- Anfrage ----------
  const WHEN = [['Noch offen', 'Not sure yet'], ['So bald wie möglich', 'As soon as possible'], ['In 1 bis 3 Monaten', 'In 1 to 3 months'], ['Später', 'Later']];
  function when() { const v = $('when').value || saved.when || '0'; $('when').innerHTML = WHEN.map((w, i) => `<option value="${i}">${t(w)}</option>`).join(''); $('when').value = WHEN[v] ? v : '0'; }
  function picks() {
    $('picks').innerHTML = PROJECTS.map((p) => `<button type="button" class="chip" data-id="${p.id}" aria-pressed="${S.picks.has(p.id)}">${esc(p.name)}</button>`).join('');
    $('count').hidden = !S.picks.size; $('count').textContent = S.picks.size;
  }
  function mail() {
    const names = PROJECTS.filter((p) => S.picks.has(p.id)).map((p) => p.name), what = $('what').value.trim(), who = $('who').value.trim();
    const like = names.length ? names.join(', ').replace(/, ([^,]*)$/, T(' und $1', ' and $1')) : '';
    const text = [
      T('Hallo Darius,', 'Hi Darius,'), '',
      like ? T(`ich brauche etwas in der Richtung von ${like}.`, `I need something along the lines of ${like}.`) : T('ich habe ein Projekt, bei dem ich Hilfe brauche.', 'I have a project I need help with.'), '',
      what || T('(Hier steht gleich, worum es geht.)', '(Your description goes here.)'), '',
      T('Zeitrahmen: ', 'Time frame: ') + t(WHEN[+$('when').value || 0]), '',
      T('Viele Grüße', 'Best regards'), ...(who ? [who] : []),
    ].join('\n');
    $('mail').textContent = text;
    $('send').href = `mailto:kontakt@kaufmeinewebsite.de?subject=${encodeURIComponent(like ? T('Projektanfrage: ', 'Project enquiry: ') + like : T('Projektanfrage', 'Project enquiry'))}&body=${encodeURIComponent(text)}`;
    $('copy').textContent = T('Text kopieren', 'Copy text');
    save();
  }
  function pick(id) { if (S.picks.has(id)) S.picks.delete(id); else S.picks.add(id); picks(); controls(); mail(); }

  // ---------- Alles zeichnen ----------
  function all() {
    root.lang = S.lang;
    $('lang').textContent = T('EN', 'DE');
    $('lang').setAttribute('aria-label', T('Switch to English', 'Auf Deutsch umstellen'));
    $('prev').setAttribute('aria-label', T('Vorherige Platte', 'Previous record'));
    $('next').setAttribute('aria-label', T('Nächste Platte', 'Next record'));
    $('q').placeholder = T('Name, Technik oder Thema', 'Name, tech or topic');
    $('what').placeholder = T('Zum Beispiel: ein Shop für 200 Einzelstücke', 'For example: a shop for 200 one-off pieces');
    crate(); kinds(); list(); stage(); drop(); sign(); sliders(); tiers(); when(); picks(); mail(); showThumb('auto');
  }

  const on = (id, ev, sel, f) => $(id).addEventListener(ev, (e) => { const b = e.target.closest(sel); if (b) f(b, e); });
  $('what').value = saved.what || ''; $('who').value = saved.who || '';
  $('lang').onclick = () => { S.lang = S.lang === 'de' ? 'en' : 'de'; all(); };
  $('play').onclick = $('disc').onclick = toggleSound;
  $('want').onclick = () => pick(PROJECTS[S.now].id);
  $('prev').onclick = () => put(S.now - 1);
  $('next').onclick = () => put(S.now + 1);
  on('thumbs', 'click', 'button', (b) => put(+b.dataset.i));
  on('list', 'click', '.put', (b) => put(+b.dataset.i, { scroll: true }));
  on('list', 'click', '#reset', () => { S.q = $('q').value = ''; S.kind = 'all'; kinds(); list(); $('q').focus(); });
  on('kinds', 'click', 'button', (b) => { S.kind = b.dataset.k; kinds(); list(); $('kinds').querySelector(`[data-k="${S.kind}"]`).focus(); });
  $('q').oninput = () => { S.q = $('q').value; list(); };
  on('drop', 'click', '[data-d]', (b) => dropDo(b.dataset.d));
  on('drop', 'click', '[data-from]', (b) => { D.from = b.dataset.from; drop(); $('drop').querySelector(`[data-from="${D.from}"]`).focus({ preventScroll: true }); });
  on('sign', 'click', '[data-h]', (b) => signDo(b.dataset.h));
  on('sliders', 'input', 'input', (b) => { const k = b.id.slice(2); C[k] = +b.value; $('o-' + k).textContent = b.value; tiers(); });
  on('picks', 'click', 'button', (b) => { const id = b.dataset.id; pick(id); $('picks').querySelector(`[data-id="${id}"]`).focus(); });
  $('form').oninput = mail;
  $('form').onsubmit = (e) => e.preventDefault();
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText($('mail').textContent); $('copy').textContent = T('Kopiert', 'Copied'); }
    catch { getSelection().selectAllChildren($('mail')); $('copy').textContent = T('Markiert, jetzt kopieren', 'Selected, now copy'); }
  };
  for (const k of 'AB') $('tab' + k).onclick = () => { S.side = k; side(); };
  $('tabA').parentElement.onkeydown = (e) => { if (/Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); S.side = S.side === 'A' ? 'B' : 'A'; side(); $('tab' + S.side).focus(); } };
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,textarea,select,[role=tab]')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); put(S.now - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); put(S.now + 1); }
  });
  const fromHash = () => PROJECTS.findIndex((p) => '#' + p.id === location.hash);
  addEventListener('hashchange', () => { const i = fromHash(); if (i >= 0) put(i, { scroll: true, hash: false }); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && Sound.on) toggleSound(); });
  const floorSize = new ResizeObserver(floor);

  S.now = Math.max(0, fromHash());
  all();
  floorSize.observe($('floor'));
}
