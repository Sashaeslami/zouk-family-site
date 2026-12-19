/* Zouk Family 2027 application: the form itself. Content and options live in data.js. */
(function () {
  'use strict';
  const C = window.ZF_CONFIG, O = window.ZF_OPTIONS, FAQ = window.ZF_FAQ, CATS = window.ZF_FAQ_CATS, GF = window.ZF_GF;
  const L = C.links, P = C.prices, T = C.tier;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US');
  const KEY = 'zf-apply-2027-draft-v2';
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- state ---------------- */
  const blank = () => ({
    step: 'welcome', done: false, type: '', name: '', nick: '', email: '', emailOk: false, ig: '', wa: '', city: '', role: '',
    startYear: '', bzdc: '', video: '', videoLater: false, opposite: '', zoukExtra: '', partner: '', vouch: '', referrer: '',
    excited: '', gift: '', giftExp: '', postYear: '', postPaid: '', postMethod: '', preEdition: '',
    tue: '', sun: '', mon: false, place: '', room: '', hotelFlex: '', backup: [], ifOzen: [], ifHotel: [], acc: '', bed: '', cottage: [], soloBackup: false, openTo: '',
    sibling: '', esg: '', esgBg: '', music: '', musicBg: '', cer: '', cerBg: '',
    logi: '', ladder: '', spanish: '', camera: '', mop: '', boxes: '', avail: [], rule: '',
    zoukmx: '', plant: '', paid: '', method: '', proof: false, terms: false, other: '',
    gEmail: '', gKind: '', gApplied: false
  });
  let S = blank(), resumeStep = '', canStore = false, dir = 'fwd', lastTotal = null, popDay = '', faqCat = 'all';
  try { localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); canStore = true; } catch (e) { canStore = false; }

  function merge(data) {
    const b = blank();
    Object.keys(b).forEach(k => { if (data && typeof data[k] === typeof b[k] && Array.isArray(data[k]) === Array.isArray(b[k])) b[k] = data[k]; });
    if (!b.place && b.room) b.place = /^oz/.test(b.room) ? 'ozen' : /^ho/.test(b.room) ? 'hotel' : b.room;   // drafts from before the place question
    if (b.room === 'any') { b.ifOzen = [b.ifOzen[0] || 'share']; b.ifHotel = [b.ifHotel[0] || 'share']; } else b.ifHotel = [];   // "No preference" is one pick per place
    return b;
  }
  let saveTimer;
  function save() {
    if (!canStore) return;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { return; }
    const el = $('#saved'); if (!el || S.step === 'welcome') return;
    el.textContent = 'Saved ✓'; el.classList.add('on');
    clearTimeout(saveTimer); saveTimer = setTimeout(() => el.classList.remove('on'), 1800);
  }

  /* ---------------- steps ---------------- */
  const NAMES = {
    signin: 'Sign in', type: 'You & Zouk Family', you: 'About you', zouk: 'Your Zouk', people: 'Your people', gift: 'Your gift',
    postponed: 'Your postponed pass', pre: 'Your approval', stay: 'Your stay', sleep: 'Where you sleep',
    teams: 'Co-create', curious: 'Just curious', pay: 'Deposit', review: 'Review & send'
  };
  function stepList() {
    const a = signinOn ? ['signin', 'type', 'you'] : ['type', 'you'];
    if (S.type === 'new') a.push('zouk', 'gift');
    if (S.type === 'postponed') a.push('postponed');
    if (S.type === 'pre') a.push('pre');
    a.push('stay', 'sleep', 'teams', 'pay', 'review');
    return a;
  }

  /* ---------------- conditions for show / hide ---------------- */
  const interested = v => v === 'yes' || v === 'lead';
  const gmail = e => /@(gmail|googlemail)\.com$/i.test(e.trim());
  const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
  const validWa = w => /^\+[\d\s().-]{8,}$/.test(w.trim()) && w.replace(/\D/g, '').length >= 8;
  const validUrl = u => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+\S*$/i.test(u.trim());
  const isOzen = r => /^oz/.test(r), isHotel = r => /^ho/.test(r);
  const TYPOS = { 'gmial.com': 1, 'gmai.com': 1, 'gamil.com': 1, 'gmal.com': 1, 'gmil.com': 1, 'gnail.com': 1, 'gmaill.com': 1, 'gmail.co': 1, 'gmail.con': 1, 'gmail.cm': 1, 'gmail.om': 1, 'gmail.comm': 1, 'gmail.cim': 1, 'gmail.vom': 1, 'gmail.xom': 1, 'gmailcom': 1, 'gmail': 1, 'googlemail.con': 1 };
  const fixEmail = e => { e = e.trim().toLowerCase(); const at = e.lastIndexOf('@'); if (at < 1) return ''; return TYPOS[e.slice(at + 1)] ? e.slice(0, at) + '@gmail.com' : ''; };
  /* Google sign-in with autofill (data.js: signin). In preview it runs on sample people, because Google's button only works on our own domain. */
  const MAIL = C.mail || {}; const SI = C.signin || {}, signinOn = !!SI.endpoint && (C.live ? !!(SI.start || SI.clientId) : true);
  const gOk = s => !!s.gEmail && s.email.trim().toLowerCase() === s.gEmail;
  /* "No preference": the person picks ONE option for Ozen and ONE for the hotel (shared is the default for both). In words, for the review and the sheet. */
  const anyPick = (list, vs) => (list.find(o => o.v === vs[0]) || list[0]).s;
  const openTo = s => s.room !== 'any' ? [] : ['Ozen: ' + anyPick(O.anyOzen, s.ifOzen), 'Hotel: ' + anyPick(O.ifHotel, s.ifHotel)];
  const anyPlain = s => (s.ifOzen[0] || 'share') === 'share' && (s.ifHotel[0] || 'share') === 'share';
  /* The sheet's bed question takes one answer. With "No preference" it says shared unless both picks are solo rooms. */
  const anyBed = s => {
    const shared = s.ifOzen.some(v => v !== 'solo') || s.ifHotel.includes('share'), oz = s.ifOzen.includes('solo'), ho = s.ifHotel.includes('solo');
    return shared || (!oz && !ho) ? 'share' : ho ? 'soloHotel' : 'soloOzen';
  };
  const cond = {
    gVerified: gOk, gFilled: s => gOk(s) && (s.gKind === 'past' || s.gKind === 'postponed'),
    isNew: s => s.type === 'new', isPast: s => s.type === 'past', isPostponed: s => s.type === 'postponed',
    isLead: s => s.role === 'Lead', isFollow: s => s.role === 'Follow',
    emailNonGmail: s => validEmail(s.email) && !gmail(s.email) && !fixEmail(s.email) && !gOk(s), emailTypo: s => !!fixEmail(s.email),
    year2026: s => s.startYear === '2026',
    videoNow: s => !s.videoLater, videoLater: s => s.videoLater,
    tueYes: s => s.tue === 'yes', bothNights: s => s.tue === 'yes' && s.sun === 'yes', oneNight: s => (s.tue === 'yes') !== (s.sun === 'yes') && !!s.tue && !!s.sun,
    isNearby: s => s.room === 'nearby', hotelPick: s => isHotel(s.room), ozSoloPick: s => s.room === 'ozSolo',
    sharePick: s => s.room === 'ozShare' || s.room === 'hoShare' || (s.room === 'any' && anyBed(s) === 'share'),
    backupSingle: s => s.room === 'ozSingle', backupQueen: s => s.room === 'ozQueen',
    ifOzenOpen: s => s.room === 'hoShare' && s.hotelFlex === 'flex', isAny: s => s.room === 'any',
    cottageCard: s => ['ozShare', 'ozSingle', 'ozQueen'].includes(s.room) || ((s.room === 'any' || (s.room === 'hoShare' && s.hotelFlex === 'flex')) && s.ifOzen.some(v => v !== 'solo')),
    placeOzen: s => s.place === 'ozen', placeHotel: s => s.place === 'hotel', placeRooms: s => s.place === 'ozen' || s.place === 'hotel',
    ozenTip: s => s.place === 'ozen' && s.room !== 'ozSolo' && !(s.tue === 'yes' && s.sun === 'yes'), ozenBoth: s => s.place === 'ozen' && s.tue === 'yes' && s.sun === 'yes',
    earlyNoTue: s => s.logi === 'yes' && s.avail.includes('early') && s.tue === 'no',
    ozenFirst: s => s.tue === 'yes' && s.sun === 'yes' && s.acc !== 'hotelOnly' && s.acc !== 'nearby',
    bothNoOzen: s => s.tue === 'yes' && s.sun === 'yes' && (s.acc === 'hotelOnly' || s.acc === 'nearby'),
    esgYes: s => interested(s.esg), musicYes: s => interested(s.music), cerYes: s => interested(s.cer),
    logiYes: s => s.logi === 'yes', ruleNo: s => s.logi === 'yes' && s.rule === 'no',
    paidNo: s => s.paid === 'no', paidYes: s => s.paid === 'yes', methodPicked: s => !!s.method,
    notPostponed: s => s.type !== 'postponed'
  };

  /* ---------------- price ---------------- */
  function price() {
    const items = [{ t: 'Tier ' + T.n + ' pass <small>Wed to Sun, all-inclusive</small>', a: T.price }];
    if (S.tue === 'yes' && S.mon) items.push({ t: 'Monday early arrival <small>Feb 15</small>', a: P.mon });
    if (S.tue === 'yes') items.push({ t: 'Tuesday Pre-Party <small>Feb 16</small>', a: P.tue });
    if (S.sun === 'yes') items.push({ t: 'Sunday Integration Party <small>Feb 21</small>', a: P.sun });
    if (S.room === 'nearby') items.push({ t: 'Not staying at Ozen or the hotel', a: P.nearby });
    else if (S.room === 'hoSolo') items.push({ t: 'Solo room at the hotel', a: P.soloHotel });
    else if (S.room === 'ozSolo') items.push({ t: 'Solo room at Ozen <small>2× the pass</small>', a: T.price });
    else if (S.room === 'ozQueen') items.push({ t: 'Own queen bed in an Ozen cottage <small>if you get one</small>', a: P.ownQueen });
    else if (S.room === 'ozSingle') items.push({ t: 'Own single bed in an Ozen cottage <small>if you get one</small>', a: P.ownSingle });
    return { items, total: items.reduce((n, i) => n + i.a, 0) };
  }
  function stay() {
    const from = S.tue === 'yes' ? (S.mon ? 'Mon, Feb 15' : 'Tue, Feb 16') : 'Wed, Feb 17';
    const to = S.sun === 'yes' ? 'Mon, Feb 22' : 'Sun, Feb 21';
    const nights = 4 + (S.tue === 'yes' ? 1 : 0) + (S.tue === 'yes' && S.mon ? 1 : 0) + (S.sun === 'yes' ? 1 : 0);
    return { from, to, nights };
  }

  /* ---------------- small builders ---------------- */
  const info = id => `<button type="button" class="info" data-act="faq" data-id="${id}" aria-label="More about this">i</button>`;
  const more = (id, text) => `<button type="button" class="linkbtn" data-act="faq" data-id="${id}">${text}</button>`;
  function field(id, label, inner, o) {
    o = o || {};
    return `<div class="field" data-field="${id}"${o.iff ? ` data-if="${o.iff}"` : ''}>
      <${o.group ? 'p' : 'label'} class="field__label" id="l-${id}"${o.group ? '' : ` for="f-${id}"`}>${label}${o.optional ? ' <em>optional</em>' : ''}${o.faq ? info(o.faq) : ''}</${o.group ? 'p' : 'label'}>
      ${o.hint ? `<p class="field__hint">${o.hint}</p>` : ''}${inner}
      <p class="field__err" data-err="${id}" role="alert"></p></div>`;
  }
  const inp = (id, attrs) => `<input class="input" id="f-${id}" name="${id}" enterkeyhint="next" ${attrs || 'type="text"'}>`;
  const area = (id, ph, rows) => `<textarea class="input input--area" id="f-${id}" name="${id}" rows="${rows || 4}" placeholder="${esc(ph || '')}"></textarea>`;
  const norm = list => list.map(o => typeof o === 'string' ? { v: o, t: o } : o);
  function choices(id, list, o) {
    o = o || {}; const type = o.multi ? 'checkbox' : 'radio';
    return `<div class="opts ${o.cls || ''}" role="${o.multi ? 'group' : 'radiogroup'}" aria-labelledby="l-${o.labelId || id}">` + norm(list).map((x, i) =>
      `<label class="opt ${o.optCls || ''}"${x.iff ? ` data-if="${x.iff}"` : ''}><input type="${type}" name="${id}" value="${esc(x.v)}" id="f-${o.idp || id}-${i}">
        <span class="opt__body">${x.icon ? `<span class="opt__icon" aria-hidden="true">${x.icon}</span>` : ''}<span class="opt__text">${x.tag ? `<span class="opt__line"><b>${x.t}</b><span class="opt__tag">${x.tag}</span></span>` : `<b>${x.t}</b>`}${x.d ? `<small>${x.d}</small>` : ''}</span><span class="opt__check" aria-hidden="true"></span></span></label>`).join('') + '</div>';
  }
  const chips = (id, list) => choices(id, list, { cls: 'opts--row', optCls: 'opt--chip' });
  /* A question with 5 or more one-pick answers is a dropdown: one compact row, and the phone's own picker. */
  const drop = (id, list, ph) => `<div class="selwrap"><select class="input sel" id="f-${id}" name="${id}"><option value="">${ph || 'Choose one'}</option>${norm(list).map(x => `<option value="${esc(x.v)}">${x.t}</option>`).join('')}</select></div>`;
  const check = (id, text) => `<label class="opt"><input type="checkbox" name="${id}" id="f-${id}"><span class="opt__body"><span class="opt__text"><b>${text}</b></span><span class="opt__check" aria-hidden="true"></span></span></label>`;
  const head = (eyebrow, title, sub) => `<header class="step__head"><span class="eyebrow">${eyebrow}</span><h1 class="step__title" id="step-title" tabindex="-1">${title}</h1>${sub ? `<p class="step__sub">${sub}</p>` : ''}</header>`;
  const note = (icon, html, cls, iff) => `<div class="note ${cls || ''}"${iff ? ` data-if="${iff}"` : ''}><span aria-hidden="true">${icon}</span><div>${html}</div></div>`;
  const acc = (title, body, id) => `<details class="acc"${id ? ` id="${id}"` : ''}><summary>${title}</summary><div class="acc__body">${body}</div></details>`;
  const wa = (text, cls) => `<a class="btn btn--wa ${cls || ''}" href="${L.whatsapp}" target="_blank" rel="noopener">${text}</a>`;

  /* ---------------- live slots (re-drawn when answers change) ---------------- */
  const slots = {
    signin() {
      if (noGoogle && !S.gEmail) return `<div class="gsign gsign--none"><span class="gsign__ico" aria-hidden="true">🙋</span>
          <b class="gsign__title">No Google account?</b>
          <p class="gsign__sub">Your application and your attendee dashboard both run on Google sign-in, so everyone needs one. Creating one is free and takes about 2 minutes.</p>
          <a class="btn btn--primary" href="https://accounts.google.com/signup" target="_blank" rel="noopener">Create a Google account <span aria-hidden="true">↗</span></a>
          <p class="gsign__lock"><span aria-hidden="true">💬</span><span><b>Absolutely cannot have one?</b> Message us on WhatsApp and we will sort out your application together.</span></p>
          ${wa('Message us on WhatsApp')}
          <button type="button" class="linkbtn gsign__skip" data-act="g-back">← Back to sign-in</button></div>`;
      if (gBusy) return `<div class="gsign"><span class="gsign__ico" aria-hidden="true">🔎</span><b class="gsign__title">Looking you up…</b><p class="gsign__sub">One moment.</p></div>`;
      if (S.gEmail) {
        const back = S.gKind === 'past' || S.gKind === 'postponed', first = esc((S.nick || S.name).trim().split(/\s+/)[0] || '');
        return `<div class="gsign"><span class="gsign__ico" aria-hidden="true">${back ? '🌴' : '✅'}</span>
          <b class="gsign__title">${back ? `Welcome back${first ? ', ' + first : ''}!` : 'You are signed in'}</b>
          <p class="gsign__sub">Signed in as <span class="gsign__mail">${esc(S.gEmail)}</span>.<br>${back ? `We filled in your details from ${S.gKind === 'postponed' ? 'your postponed 2026 pass' : 'your 2026 registration'}.` : 'Your email is in. We found no 2026 registration under it, so you fill in the rest yourself. Used another email in 2026? Sign out and try that one.'}</p>
          ${S.gApplied ? `<p class="gsign__warn">You already have a 2027 application under this email. <a href="${esc(SI.portal || '#')}" target="_blank" rel="noopener">Check it in your dashboard</a> before sending a second one.</p>` : ''}
          <button type="button" class="btn btn--primary" data-act="next">${back ? 'Check my details' : 'Continue'} <span aria-hidden="true">→</span></button>
          <button type="button" class="linkbtn" data-act="g-out">Not you? Sign out</button></div>`;
      }
      const G = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.600s.3-3.2.8-4.600l-8-6.200C.9 16.500 0 20.100 0 24s.9 7.500 2.600 10.800l8-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-5 2.300-8.200 2.300-6.200 0-11.500-4.100-13.400-9.800l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
      const btn = gFail ? '<p class="gsign__warn">Google sign-in could not load in this browser. Check your connection, switch off any content blocker for this page, or open it in Safari or Chrome, then reload.</p>'
        : C.live && SI.start ? `${gNote ? `<p class="gsign__warn" role="alert">${gNote}</p>` : ''}<a class="gfake" data-act="g-go" href="${esc(SI.start + '?to=' + encodeURIComponent(location.origin + location.pathname))}">${G}<span>Continue with Google</span></a>`
        : C.live ? '<div id="gbtn" class="gbtn"></div>'
        : `<button type="button" class="gfake" data-act="g-demo" data-id="past">${G}<span>Continue with Google</span></button>`;
      return `<div class="gsign">
          ${btn}
          <p class="gsign__lock"><span aria-hidden="true">🔒</span><span>We only use your email, nothing else from Google. Same sign-in as your Zouk Family dashboard. <button type="button" class="linkbtn" data-act="faq" data-id="google">Why Google?</button></span></p>
          ${MAIL.reminders ? '<p class="gsign__lock gsign__lock--mail"><span aria-hidden="true">💌</span><span>If you sign in and do not finish, we email you up to 3 friendly reminders. Every one has an unsubscribe link.</span></p>' : ''}
          ${inApp ? '<p class="gsign__warn">Opened this from Instagram or Facebook? Google sign-in may not open here. Open this page in Safari or Chrome instead.</p>' : ''}
          ${C.live ? '' : `<div class="gsign__pv"><span>👀 Preview only. Google's real button switches on once the form is on your domain. Try it as</span>
            <span class="gsign__chips"><button type="button" class="pvchip" data-act="g-demo" data-id="past">a 2026 attendee</button><button type="button" class="pvchip" data-act="g-demo" data-id="postponed">someone postponed</button><button type="button" class="pvchip" data-act="g-demo" data-id="new">someone new</button></span></div>`}
          <button type="button" class="linkbtn gsign__skip" data-act="g-none">Don't have a Google account?</button>
        </div>`;
    },
    typeHint() {
      const m = {
        past: ['🏡', '<b>Welcome back!</b> Past attendees are automatically approved. Send the $250 deposit now, and the rest is due within 48 hours of your confirmation. About 4 minutes from here.'],
        postponed: ['⏳', '<b>Your spot is reserved.</b> Depending on how much you paid before, you may need to cover the difference. About 4 minutes from here.'],
        pre: ['✅', '<b>Good to have you back.</b> Send us a screenshot of your approval message on WhatsApp for faster processing. Never got an approval before? Then pick New attendee.'],
        new: ['🌱', `<b>So glad you found us.</b> We'll ask about your Zouk, a dance video (you can send it later) and the gift you'd like to bring. We reply within ${C.reviewTime}. About 8 minutes from here.`]
      }[S.type];
      return m ? note(m[0], '<p>' + m[1] + '</p>', 'note--mint reveal') : '';
    },
    strip() {
      const d = (k, wd, n, o) => {
        if (o.core) return `<div class="day day--core"><small>${wd}</small><b>${n}</b><i>${o.l}</i></div>`;
        const on = o.on, dis = false;
        return `<button type="button" class="day day--add${on ? ' on' : ''}${popDay === k ? ' pop' : ''}" data-act="night" data-id="${k}" aria-pressed="${on}"${dis ? ' disabled' : ''} aria-label="${o.a}"><small>${wd}</small><b>${n}</b><i>${on ? 'added ✓' : '+$100'}</i></button>`;
      };
      return d('mon', 'MON', 15, { on: S.tue === 'yes' && S.mon, a: 'Monday early arrival, Feb 15' }) + d('tue', 'TUE', 16, { on: S.tue === 'yes', a: 'Tuesday Pre-Party, Feb 16' }) +
        d('', 'WED', 17, { core: 1, l: 'day 1' }) + d('', 'THU', 18, { core: 1, l: 'day 2' }) + d('', 'FRI', 19, { core: 1, l: 'day 3' }) + d('', 'SAT', 20, { core: 1, l: 'day 4' }) +
        d('sun', 'SUN', 21, { on: S.sun === 'yes', a: 'Sunday Integration Party, Feb 21' });
    },
    ozenNights() {
      const tue = S.tue === 'yes', sun = S.sun === 'yes'; if (tue && sun) return '';
      const b = (id, label, cls) => `<button type="button" class="btn ${cls} btn--sm" data-act="add-nights" data-id="${id}">${label}</button>`;
      const why = `<div class="warnbox__why"><h3>Why is that?</h3><ul>
          <li><span aria-hidden="true">🛖</span><span><b>Ozen is small.</b> It has fewer beds than we have dancers, so part of the family always sleeps at the hotel in Playa.</span></li>
          <li><span aria-hidden="true">🌙</span><span><b>Both extra nights happen at Ozen</b>, and the shuttles run on their own, lighter schedule on those days. The people who are there Tuesday to Monday are the ones who most need a bed on site.</span></li>
          <li><span aria-hidden="true">🏨</span><span><b>The hotel is not a downgrade.</b> Same dance floor, same food, same programme, with round-the-clock shuttles on the retreat days, plus A/C and the beach.</span></li>
        </ul></div>`;
      if (!tue && !sun) return `<div class="warnbox"><div class="warnbox__head"><span aria-hidden="true">⚠️</span><h2>No extra nights yet, so Ozen is not a sure thing</h2></div>
        <p>Ozen beds go first to people staying the extra nights: the <b>Tuesday Pre-Party</b> and the <b>Sunday Integration Party</b>. With retreat nights only, you may be placed at the hotel.</p>
        ${why}
        <div class="warnbox__row">${b('both', 'Add both nights · +' + money(P.tue + P.sun), 'btn--primary')}${b('tue', 'Only Tuesday · +' + money(P.tue), 'btn--ghost')}${b('sun', 'Only Sunday · +' + money(P.sun), 'btn--ghost')}</div>
        <p class="warnbox__foot">Both nights puts you first in line. ${more('whoozen', 'Who gets a spot at Ozen?')}</p></div>`;
      const m = tue ? ['sun', 'Sunday Integration Party', 'Tuesday', P.sun] : ['tue', 'Tuesday Pre-Party', 'Sunday', P.tue];
      return `<div class="warnbox warnbox--soft"><div class="warnbox__head"><span aria-hidden="true">💡</span><h2>One more night puts you first in line</h2></div>
        <p>You are staying ${m[2]} night. Ozen beds go first to people staying <b>both</b> extra nights.</p>
        ${why}
        <div class="warnbox__row">${b(m[0], 'Add the ' + m[1] + ' · +' + money(m[3]), 'btn--primary')}</div></div>`;
    },
    anysum() {
      const t = openTo(S);
      return t.length ? '✓ ' + esc(t.join(' · ')) : '';
    },
    staysum() {
      const s = stay();
      return `${s.from} → ${s.to} · ${s.nights} nights<small>${S.sun === 'yes' ? 'You keep your bed on Sunday and leave on Monday.' : 'Check-out is Sunday by 12 pm (noon).'}</small>`;
    },
    emailfix() { const f = fixEmail(S.email); return f ? `<p>Did you mean <b>${esc(f)}</b>?</p><p><button type="button" class="btn btn--sun btn--sm" data-act="fix-email">Yes, fix it</button></p>` : ''; },
    cottage() {
      const pick = isOzen(S.room) ? [S.room === 'ozSingle' ? 'single' : 'queen'] : S.ifOzen, q = S.room !== 'ozSolo' && (pick.includes('queen') || pick.includes('share')), s = pick.includes('single');
      return `<svg viewBox="0 0 380 262" role="img" aria-label="A two-story Ozen cottage: single beds upstairs, a queen bed and the bathroom downstairs">
        <path d="M190 8 L364 86 H16 Z" fill="#c4ec56" stroke="#0b6b43" stroke-width="2" stroke-linejoin="round"/>
        <rect x="36" y="86" width="308" height="166" rx="10" fill="#fffbef" stroke="#0b6b43" stroke-width="2"/>
        <line x1="36" y1="164" x2="344" y2="164" stroke="#0b6b43" stroke-width="2" stroke-dasharray="6 5"/>
        <text class="lbl lbl--s" x="48" y="104">UPSTAIRS · a few steps up</text>
        <g class="${s ? 'on' : ''}"><rect class="bedshape" x="48" y="112" width="120" height="42" rx="9"/><rect class="pillow" x="55" y="121" width="24" height="24" rx="6"/><text class="lbl" x="88" y="137">Single bed</text></g>
        <g><rect class="bedshape" x="180" y="112" width="120" height="42" rx="9"/><rect class="pillow" x="187" y="121" width="24" height="24" rx="6"/><text class="lbl" x="220" y="137">Single bed</text></g>
        <path d="M312 154v-10h8v-10h8v-10h8" fill="none" stroke="#0b6b43" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="lbl lbl--s" x="48" y="182">DOWNSTAIRS</text>
        <g class="${q ? 'on' : ''}"><rect class="bedshape" x="48" y="190" width="176" height="52" rx="10"/><rect class="pillow" x="56" y="197" width="24" height="17" rx="5"/><rect class="pillow" x="56" y="218" width="24" height="17" rx="5"/><text class="lbl" x="92" y="220">Queen bed</text></g>
        <rect x="238" y="190" width="94" height="52" rx="10" fill="#e6f6d5" stroke="#0b6b43" stroke-width="2"/><text class="lbl" x="243" y="221">🚿 Bathroom</text>
      </svg>`;
    },
    receipt() {
      if (!S.type) return '';
      const p = price(), post = S.type === 'postponed';
      return `<div class="receipt"><h3>Your pass, so far <small>estimate</small></h3>
        <ul>${p.items.map(i => `<li class="${i.a < 0 ? 'neg' : ''}"><span>${i.t}</span><b>${money(i.a)}</b></li>`).join('')}</ul>
        <div class="receipt__total"><span>Estimated total</span><b>${money(p.total)}</b></div>
        <div class="receipt__due">${post
          ? '<div><span>Already paid</span><span>we deduct it</span></div><span>You only cover the difference, if there is one. If you paid more in previous years, there is no refund for the difference.</span>'
          : `<div><span>Due now, to apply</span><span>${money(C.deposit)}</span></div><div><span>${S.type === 'new' ? 'After you are approved' : 'After your confirmation'}</span><span>${money(p.total - C.deposit)}</span></div><span>The rest is due within 48 hours of your ${S.type === 'new' ? 'approval' : 'confirmation'}. ${S.type === 'new' ? 'Not approved? You get 100% of the deposit back.' : ''}</span>`}</div>
        <p class="receipt__fine">No need to worry about the math. After you complete the form, we confirm your exact total. Your tier is the one open when you apply.</p></div>`;
    },
    copyrow() {
      const m = C.pay.find(x => x.v === S.method);
      if (!m) return '';
      return `<div class="copyrow reveal"><span><small>Send ${money(C.deposit)} USD on ${m.label || m.v} to</small>${esc(m.handle)}</span><button type="button" class="btn btn--sun btn--sm" data-act="copy" data-id="${esc(m.handle)}">Copy</button></div>`;
    }
  };
  function drawSlots(root) {
    $$('[data-slot]', root || document).forEach(el => { const h = slots[el.dataset.slot](); if (el._h !== h) { el.innerHTML = h; el._h = h; } });
    popDay = '';
  }

  /* ---------------- step screens ---------------- */
  const screens = {
    welcome() {
      const resume = resumeStep ? `<div class="card reveal"><h2 class="card__title">👋 Welcome back${S.nick ? ', ' + esc(S.nick) : ''}!</h2><p>Your answers are still here on this device.</p><button type="button" class="btn btn--primary btn--block" data-act="resume">Continue where I left off <span aria-hidden="true">→</span></button><button type="button" class="linkbtn" data-act="restart" style="justify-self:center">Start over instead</button></div>` : '';
      return `<section class="step">
        <div class="hero"><img src="img/hero.jpg" alt="Family members floating in the lagoon pool at Ozen" width="720" height="1280">
          <span class="leaf" aria-hidden="true">🌿</span><span class="leaf" aria-hidden="true">🦋</span><span class="leaf" aria-hidden="true">🌺</span>
          <div class="hero__in"><span class="eyebrow">🌴 Feb 17–21, 2027 · Playa del Carmen</span>
            <h1 id="step-title" tabindex="-1">Apply to join <em>the family</em></h1>
            <p>An apply-only, all-inclusive Zouk retreat deep in the jungle.</p>
            <span class="hand">welcome home 💚</span>
            <button type="button" class="btn btn--sun btn--block hero__cta" data-act="${resumeStep ? 'resume' : 'start'}">${resumeStep ? 'Continue my application' : 'Start my application'} <span aria-hidden="true">→</span></button><small class="hero__meta">4 to 8 minutes · saves as you go</small></div></div>
        ${resume}
        <div class="chips"><span class="chip">🥗 Bed, food &amp; dancing included</span><span class="chip">👨‍👩‍👧‍👦 150 people max</span><span class="chip chip--sun">💸 Tier ${T.n} · ${money(T.price)}</span></div>
        <div class="gallery" aria-label="Photos of Ozen">
          <figure><img src="img/pool.jpg" alt="The lagoon-shaped pool at Ozen, surrounded by jungle" loading="lazy" width="640" height="480"><figcaption>The lagoon pool</figcaption></figure>
          <figure><img src="img/cottage.jpg" alt="A stone cottage with a glowing window among the trees" loading="lazy" width="640" height="426"><figcaption>Your jungle cottage</figcaption></figure>
          <figure><img src="img/top.jpg" alt="A round mosaic platform seen from above, in the middle of the jungle" loading="lazy" width="640" height="406"><figcaption>Ozen from above</figcaption></figure>
          <figure><img src="img/night.jpg" alt="Lit jungle paths and round tables at night" loading="lazy" width="640" height="426"><figcaption>Jungle nights</figcaption></figure>
        </div>
        <div class="card"><h2 class="card__title">How it works</h2>
          <ol class="how how--mini">
            <li><div><b>Fill out this form</b></div></li>
            <li><div><b>Pay the ${money(C.deposit)} deposit</b><span>100% refunded if you are not accepted</span></div></li>
            <li><div><b>WhatsApp us the screenshot</b></div></li>
            <li><div><b>Welcome to the family!</b></div></li>
          </ol></div>
        <div class="cta">${resumeStep ? '' : '<button type="button" class="btn btn--primary btn--xl" data-act="start">Start my application <span aria-hidden="true">→</span></button>'}
          <button type="button" class="linkbtn" data-act="faq">Questions first? Open the FAQ</button></div>
      </section>`;
    },

    signin() {
      return `<section class="step">${head('🔑 One tap to start', 'Sign in with <em>Google</em>', 'It adds your email for you. If you joined us in 2026, or postponed from 2026, your details fill themselves in too.')}
        <div class="card gsigncard" data-slot="signin"></div></section>`;
    },

    type() {
      return `<section class="step">${head('🌿 First things first', 'Which one <em>are you?</em>', 'Pick one and the form shapes itself around you. No extra questions you do not need.')}
        ${field('type', 'Which best describes you', choices('type', O.type), { group: 1 })}
        <div data-slot="typeHint"></div></section>`;
    },

    you() {
      return `<section class="step">${head('👋 About you', 'Nice to <em>meet you</em>', 'The basics, so we know who is who and how to reach you.')}
        ${note('🪄', '<p><b>Filled in from your 2026 registration.</b> Check each line and fix anything that changed, like a new number or city.</p>', 'note--mint', 'gFilled')}
        <div class="card">
          <div class="grid2">
            ${field('name', 'Your full name', inp('name', 'type="text" autocomplete="name" placeholder="Brittney Spears"'))}
            ${field('nick', 'What friends call you', inp('nick', 'type="text" autocomplete="nickname" placeholder="Brittney BIATCH"'), { hint: '' })}
          </div>
          ${field('email', 'Your Gmail address', inp('email', 'type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="you@gmail.com"'), { faq: 'after', hint: 'Please use a Google email (Gmail). It is the only way to access your account details later for very important settings, like roommate selection and accommodations.' })}
          <p class="gbadge" data-if="gVerified"><span aria-hidden="true">✓</span> Verified with Google. This is the email you will use for your dashboard.</p>
          <div class="note note--warn" data-if="emailTypo"><span aria-hidden="true">✍️</span><div data-slot="emailfix"></div></div>
          <div class="note note--warn" data-if="emailNonGmail"><span aria-hidden="true">✋</span><div><p>That does not look like a Gmail address. You will sign in to your dashboard with Google, so this email must be a Google account.</p>${check('emailOk', 'Yes, I sign in to Google with this email')}<p class="field__err" data-err="emailOk" role="alert"></p></div></div>
          ${field('ig', 'Instagram username', `<div class="inputwrap"><span aria-hidden="true">@</span>${inp('ig', 'type="text" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="ZoukFamilyRetreat"')}</div>`)}
          ${field('wa', 'WhatsApp number', inp('wa', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="+1 415 555 0123"'), { hint: 'Include your country code, like +1. This is where we send your approval and next steps.' })}
          ${field('city', 'City &amp; country you primarily live in', inp('city', 'type="text" autocomplete="address-level2" placeholder="Montreal, Canada"'))}
        </div>
        <div class="card">
          ${field('role', 'Are you primarily a lead or a follow?', choices('role', O.role, { cls: 'opts--2', optCls: 'opt--big' }), { group: 1, faq: 'ratio' })}
          ${note('⚖️', `<p>We keep leads and follows balanced, so there is always someone to dance with. When more follows than leads have applied, follow approvals can take longer. A lead who applies and mentions your name speeds things up for both of you. ${more('ratio', 'How it works')}</p>`, 'note--white', 'isFollow')}
        </div></section>`;
    },

    zouk() {
      return `<section class="step">${head('💃 Your Zouk', 'Tell us about <em>your dancing</em>', 'Zouk Family is for experienced Zouk dancers. There are no beginner classes, so we want every dance to be a great one for both people.')}
        <div class="card">
          ${field('startYear', 'When did you start dancing and training seriously in Zouk?', drop('startYear', O.startYear, 'Choose a year'))}
          ${note('🌱', '<p>Heads up: we cannot accept beginners with less than 6 months of dancing. If that is you, we would love to see you next year. ' + more('who', 'Why?') + '</p>', 'note--warn', 'year2026')}
          ${field('bzdc', 'Do you have any BZDC points? If so, how many?', inp('bzdc', 'type="text" inputmode="text" placeholder="For example: 12 points, Intermediate"'), { optional: 1 })}
        </div>
        <div class="card">
          ${field('video', 'A social dance video of you dancing Zouk', inp('video', 'type="url" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://www.instagram.com/reel/…"'), { faq: 'video', hint: 'Not ready yet? No stress 😌 Leave this empty and send it to our WhatsApp within 7 days. We review your application as soon as we have it.' })}
          <p class="field__hint">Real social dancing (no choreo or class demo), on a link anyone can open.</p>
        </div>
        <div class="card">
          ${field('opposite', 'How comfortable are you dancing the opposite role?', choices('opposite', O.opposite), { group: 1, hint: 'Following instead of leading, or leading instead of following.' })}
          ${field('zoukExtra', 'Anything else you want to mention about your Zouk experience?', area('zoukExtra', 'Teachers you trained with, events you love, your Zouk story…', 3), { optional: 1 })}
        </div>
        <div class="card"><h2 class="card__title">🫶 Your people <small>optional</small></h2>
          ${field('vouch', 'Which past Zouk Family member knows you well and can vouch for you?', `<div class="inputwrap"><span aria-hidden="true">@</span>${inp('vouch', 'type="text" autocapitalize="off" spellcheck="false" placeholder="their Instagram handle"')}</div>`, { optional: 1, hint: 'Not mandatory, but it definitely helps.' })}
          ${field('partner', "Applying together with a partner? Their name", inp('partner', 'type="text" placeholder="Justin Timberlake (JT)"'), { optional: 1, faq: 'partner', hint: 'Only if you two must be approved together. They fill in this form too.' })}
          ${field('referrer', 'Did a follow ask you to mention their name?', inp('referrer', 'type="text" placeholder="Their full name"'), { optional: 1, iff: 'isLead', faq: 'ratio', hint: 'It helps us keep leads and follows balanced.' })}
        </div></section>`;
    },


    gift() {
      return `<section class="step">${head('🎁 Your gift', 'Everyone <em>brings something</em>', 'This is a community-led project inspired by events such as Burning Man. The people who come co-create the whole thing.')}
        <div class="pcard"><div class="pcard__img"><img src="img/gift.jpg" alt="A fire performer spinning flames at a Zouk Family night" width="560" height="400"><span class="pcard__badge">🔥 last year: over 30 workshops</span></div>
          <div class="pcard__body"><p>We all have wonderful gifts within us, and we invite you to consider what you would like to share with the rest of the family. It can be as little or as big as you want, in <b>any</b> field and form whatsoever.</p>
            <ul class="perks"><li>🤸 a workshop</li><li>🎸 live music</li><li>🧘 yoga or breathwork</li><li>💆 massage</li><li>🎨 art or decor</li><li>📸 photography</li><li>🍫 a ceremony</li><li>🦄 something wonderfully weird</li></ul></div></div>
        <div class="card">
          ${field('excited', 'What makes you excited about this event?', area('excited', 'What pulled you in?'))}
          ${field('gift', 'What is the gift you would like to offer to the community?', area('gift', 'Be as specific as you can. Any workshop or activity, on any topic, or anything else you can think of.'), { hint: 'If you need a budget for materials, imagine we can cover that cost.' })}
          ${field('giftExp', 'What experience, expertise or qualifications do you have in that area?', area('giftExp', 'How long you have done it, where you learned it, where you have shared it…', 3), { hint: 'Save this answer if you want. We may ask you again later.' })}
        </div>
        ${acc('🌈 The culture you are saying yes to', '<ul><li><b>Safety</b>, emotional and physical, comes first.</li><li><b>Radical inclusion</b>, curiosity and kindness.</li><li><b>Initiative</b> and <b>extreme participation</b>: everyone is invited to work, everyone is invited to play.</li><li><b>Communal effort</b> and <b>gifting</b>: a gift is unconditional.</li></ul><p><b>Not welcome:</b> segregation and division, hate speech, consumption without participation, and transactional norms. No selling, buying, bartering or conditional gifting between members during the event.</p>')}
      </section>`;
    },

    postponed() {
      return `<section class="step">${head('⏳ Your postponed pass', 'Welcome <em>back</em>', 'You were approved and registered for a past edition, paid a deposit or more, asked us to postpone and we confirmed it.')}
        <div class="card">
          ${field('postYear', 'What year are you postponing from?', drop('postYear', O.postYear, 'Choose a year'))}
          ${field('postPaid', 'How much have you paid before?', inp('postPaid', 'type="text" inputmode="text" placeholder="$700"'))}
          ${field('postMethod', 'What method did you use for payment, and what is your username there?', inp('postMethod', 'type="text" placeholder="Venmo, @myusername"'), { hint: 'For example Venmo, PayPal, Wise, Revolut… or special favors 🤪' })}
        </div>
        ${note('🧭', '<p><b>What next?</b> We have your spot reserved for this Zouk Family edition and will communicate next steps with you later. Depending on how much you have paid, you may need to cover the difference.</p><p>If you paid more for a pass in previous years, there is no refund for the difference.</p>')}
      </section>`;
    },

    pre() {
      return `<section class="step">${head('✅ Your approval', 'Already <em>approved</em>', 'You personally and directly completed an application for a past edition and got approved, but did not pay a deposit.')}
        <div class="card">
          ${field('preEdition', 'Which Zouk Family edition did you get approved for?', area('preEdition', 'For example: Zouk Family 2026', 2))}
          ${note('📸', '<p>For faster processing, send us a screenshot of your approval message on WhatsApp.</p>', 'note--mint')}
          ${wa('Send the screenshot on WhatsApp', 'btn--sm')}
        </div>
        ${note('🌱', '<p>Never received an approval in the past? Then please go back and apply as a new attendee.</p>', 'note--white')}
      </section>`;
    },

    stay() {
      return `<section class="step">${head('⏳ Your stay', 'Four nights. Or stay <em>a little longer</em>', 'The retreat runs Wednesday to Sunday. Tap the extra days to add them.')}
        <div class="card"><div class="strip" data-slot="strip"></div><p class="staysum" data-slot="staysum"></p></div>
        ${note('🛖', '<p><b>Want to sleep at Ozen?</b> Ozen spots go first to people staying both extra nights, Tuesday and Sunday. ' + more('whoozen', 'Why?') + '</p>', 'note--mint')}
        <div class="pcard" data-field="tue"><div class="pcard__img"><img src="img/fire.jpg" alt="The stone fire circle in a jungle clearing at Ozen" width="640" height="492"><span class="pcard__badge">🌅 Tuesday, Feb 16</span><span class="pcard__price">+$100</span></div>
          <div class="pcard__body"><h3 id="l-tue">Early stay: the Pre-Party</h3>
            <p>Arrive a day earlier to meet others and dance in a cozier atmosphere. The indigenous Temazcal ceremony is on this day, and it is <b>the only night</b> we dance in the open air, under the stars.</p>
            <ul class="perks"><li>🔥 Temazcal</li><li>🌌 dancing under the stars</li><li>🛏️ bed, food &amp; programming included</li></ul>
            ${choices('tue', O.yesno, { cls: 'opts--2' })}<p class="field__err" data-err="tue" role="alert"></p>
            <p class="field__hint">Check-in from 3 pm. For hotel guests, shuttles to and from Ozen run on a different schedule on this day.</p></div></div>
        <label class="opt" data-if="tueYes"><input type="checkbox" name="mon" id="f-mon"><span class="opt__body"><span class="opt__icon" aria-hidden="true">🧳</span><span class="opt__text"><b>Add Monday early arrival, Feb 15</b><small>A quiet evening with the organisers and the setup crew. Only together with Tuesday.</small></span><span class="opt__tag">+$100</span><span class="opt__check" aria-hidden="true"></span></span></label>
        <div class="pcard" data-field="sun"><div class="pcard__img"><img src="img/hug.jpg" alt="Two family members laughing in a close embrace on the dance floor" width="560" height="380"><span class="pcard__badge">🫶 Sunday, Feb 21</span><span class="pcard__price">+$100</span></div>
          <div class="pcard__body"><h3 id="l-sun">Late stay: the Integration Party</h3>
            <p>Instead of checking out on Sunday, stay one more night with a cozy group. We dance some more and do integration activities, so the experience has time to land before you head back to everyday life.</p>
            <ul class="perks"><li>🏡 cozy house party vibe</li><li>🧘 integration activities</li><li>🛏️ bed, food &amp; programming included</li></ul>
            ${choices('sun', O.yesno, { cls: 'opts--2' })}<p class="field__err" data-err="sun" role="alert"></p></div></div>
        ${note('🙌', '<p>Both extra nights: you are first in line for Ozen, and you get the full arc from the soft landing to the integration.</p>', 'note--mint', 'ozenFirst')}
        ${note('🙌', '<p>Both extra nights: you get the full arc, from the soft landing to the integration.</p>', 'note--mint', 'bothNoOzen')}
        ${acc('🕒 The times that matter, for your flights', '<ul><li><b>Wednesday, Feb 17:</b> check-in from 10 am at Ozen, from 3 pm at the hotel. We kick off at 2 pm.</li><li><b>Arrive before 10 pm on Wednesday.</b> No latecomers: the opening ceremonies and orientation are for everybody.</li><li><b>Sunday, Feb 21:</b> check-out by 12 pm (noon). Staying for the Integration Party? You leave on Monday, Feb 22.</li><li>Early arrivals (Monday or Tuesday) check in from 3 pm.</li><li>Fly into Cancún (CUN), 45 to 60 minutes from the venue.</li></ul>')}
      </section>`;
    },

    sleep() {
      const vs = (v, top, title, items, cta) => `<label class="vs vs--pick"><input type="radio" name="place" value="${v}" id="f-place-${v}">${top}<h3>${title}</h3>
          <ul>${items.map(i => `<li><span>${i[0]}</span><span>${i[1]}</span></li>`).join('')}</ul><span class="vs__cta" aria-hidden="true"><span class="vs__off">${cta}</span><span class="vs__on">✓ Chosen</span></span></label>`;
      return `<section class="step">${head('🛏️ Where you sleep', 'Jungle or <em>civilization?</em>', 'Same dance floor, same food, same programme. Pick your place first, then your bed.')}
        <div class="places" data-field="place">
          <div class="versus" role="radiogroup" aria-label="Ozen or the hotel">
            ${vs('ozen', '<div class="vs__img"><img src="img/ozen.jpg" alt="Thatched cottages rising out of the jungle at Ozen" width="640" height="426"></div>', '🛖 Ozen',
              [['🌴', 'At the venue: wake up and walk to the dance floor'], ['📵', 'Almost no signal or Wi-Fi'], ['🌀', 'A fan, no A/C'], ['🛏️', 'Shared queen, or your own bed for extra'], ['🕷️', 'Full jungle immersion, bugs included']], 'Choose Ozen')}
            ${vs('hotel', '<div class="vs__art" role="img" aria-label="A hotel by the beach in Playa del Carmen"><span class="a1">🏨</span><span class="a2">🌴</span><span class="a3">☀️</span><span class="a4">🏖️</span></div>', '🏨 The hotel',
              [['🚐', 'Centre of Playa del Carmen, 30 to 45 min by shuttle'], ['📶', 'Cell service and fast internet'], ['❄️', 'Air conditioning'], ['🛏️', 'Shared room, or a solo room for extra'], ['🚿', 'A room at Ozen to shower and change any time']], 'Choose the hotel')}
          </div>
          <p class="places__more"><span aria-hidden="true">🤔</span> Not sure yet? ${more('ozenhotel', 'Compare Ozen and the hotel in detail')}</p>
          <div class="altplace"><p class="altplace__label" id="l-place-alt">Neither one?</p>${choices('place', O.placeOther, { cls: 'opts--2', idp: 'place-alt', labelId: 'place-alt' })}</div>
          <p class="field__err" data-err="place" role="alert"></p>
        </div>
        <div data-if="ozenTip" data-slot="ozenNights"></div>
        ${note('🙌', '<p>You are staying both extra nights, so you are first in line for Ozen.</p>', 'note--mint', 'ozenBoth')}
        <div class="rooms" data-field="room" data-if="placeRooms">
          <div class="card" data-if="placeOzen"><h2 class="card__title" id="l-room-oz">Your bed at Ozen</h2>${choices('room', O.roomOzen, { idp: 'room-oz', labelId: 'room-oz' })}</div>
          <div class="card" data-if="placeHotel"><h2 class="card__title" id="l-room-ho">Your room at the hotel</h2>${choices('room', O.roomHotel, { idp: 'room-ho', labelId: 'room-ho' })}
            <p class="field__hint">Round-the-clock shuttles between the hotel and Ozen are included.</p></div>
          <p class="field__err" data-err="room" role="alert"></p>
        </div>
        <div class="card" data-if="hotelPick">
          ${field('hotelFlex', 'And if the hotel fills up?', choices('hotelFlex', O.hotelFlex, { cls: 'opts--2' }), { group: 1 })}
          <div data-if="ifOzenOpen">${field('ifOzen', 'If you land at Ozen, which beds work for you?', choices('ifOzen', O.ifOzen, { multi: 1, cls: 'opts--row', optCls: 'opt--chip', idp: 'flex-oz', labelId: 'ifOzenFlex' }), { group: 1, optional: 1, faq: 'cottage', hint: 'Pick all that would work. You only pay extra if you get one.' }).replace('id="l-ifOzen"', 'id="l-ifOzenFlex"')}</div>
        </div>
        <div class="card anycard" data-if="isAny">
          <h2 class="card__title">What would you like at each place?</h2>
          <p>You could land at either one, so pick <b>one option for each</b>. We place you where it fits you and the group best, and you only pay extra for what you get.</p>
          ${field('ifOzen', '🛖 If you land at Ozen', choices('ifOzen', O.anyOzen, { cls: 'opts--row', optCls: 'opt--chip', idp: 'any-oz' }), { group: 1, faq: 'cottage' })}
          ${field('ifHotel', '🏨 If you land at the hotel', choices('ifHotel', O.ifHotel, { cls: 'opts--row', optCls: 'opt--chip' }), { group: 1 })}
          <p class="anysum" data-slot="anysum"></p>
        </div>
        <div class="card" data-if="cottageCard">
          <h2 class="card__title">Your Ozen cottage</h2>
          <p>Two floors, one bathroom, 3 people at most: a queen bed downstairs, single beds upstairs.</p>
          <figure class="cottage"><div data-slot="cottage" style="width:100%;display:grid;justify-items:center"></div></figure>
          <div data-if="backupSingle">${field('backup', 'If the single beds are gone, I am also happy with', choices('backup', O.backupForSingle, { multi: 1, cls: 'opts--row', optCls: 'opt--chip', idp: 'backup-s', labelId: 'backup' }), { group: 1, optional: 1, hint: 'Own beds are limited, first come, first served.' })}</div>
          <div data-if="backupQueen"><div class="field"><p class="field__label">If the queen beds are gone, I am also happy with <em>optional</em></p><p class="field__hint">Own beds are limited, first come, first served.</p>${choices('backup', O.backupForQueen, { multi: 1, cls: 'opts--row', optCls: 'opt--chip', idp: 'backup-q', labelId: 'backup' })}</div></div>
        </div>
        ${note('🛖', '<p>A room and queen bed fully to yourself. Solo rooms at Ozen are very limited.</p>', 'note--mint', 'ozSoloPick')}
        ${note('💌', '<p>You pick your bedmate later in your attendee dashboard, and they pick you back. Nobody in mind? We match you with someone based on your criteria, as much as possible (for example, same gender).</p>', 'note--mint', 'sharePick')}
        ${note('📍', '<p>Got it: you sleep at your own place nearby and join us at Ozen. Only for long-term residents of the area, 1 year or more.</p>', 'note--mint', 'isNearby')}
        <p class="step__foot">Final rooms are assigned around late January / early February. ${more('whoozen', 'Who gets a spot at Ozen?')}</p>
      </section>`;
    },

    teams() {
      const team = (icon, bg, title, tag, body) => `<div class="team"><div class="team__head"><div class="team__icon" style="background:${bg}" aria-hidden="true">${icon}</div><div><h3>${title}</h3><p>${tag}</p></div></div>${body}</div>`;
      const sub = (id, q, list) => field(id, q, chips(id, list), { group: 1 });
      const what = html => acc('What is involved?', html);
      return `<section class="step">${head('🙌 Co-create', 'Want to help <em>make the magic?</em>', 'Volunteer teams you can join. All optional, except the last question.')}
        <div data-if="isPast">${team('🧑‍🤝‍🧑', 'var(--sunny)', 'Big Brother / Sister', 'Guide a new attendee through the retreat', `${field('sibling', 'Adopt a little brother or sister?', chips('sibling', O.sibling), { group: 1, optional: 1 })}`)}</div>
        ${team('🫂', '#ffe0ea', 'Emotional Support Guardians', 'Help the retreat feel safe and supported', `${what('<ul><li>Offer 1:1 emotional support when you are available and interested</li><li>Participate in team meetings</li><li>Hold a steady, grounded and compassionate presence for others when needed</li></ul>')}
          ${field('esg', 'Interested in joining?', chips('esg', O.esg), { group: 1, optional: 1 })}
          <div data-if="esgYes">${field('esgBg', 'Any relevant background or experience?', area('esgBg', 'Experience or skills in space holding…', 3), { optional: 1 })}</div>`)}
        ${team('🎸', '#d9f3f2', 'Live Music Team', 'Calling our musical Zouk fam', `${what('<ul><li>Coordinate songs</li><li>Sing, bring instruments…</li><li>Plan song circles and rehearsals</li><li>Perform music together</li></ul><p>We reimburse up to $50 of extra luggage fees for instruments.</p>')}
          ${field('music', 'Interested in joining?', chips('music', O.music), { group: 1, optional: 1 })}
          <div data-if="musicYes">${field('musicBg', 'Any relevant background or experience?', area('musicBg', 'Which instruments do you play, and to what level? Are you OK bringing your instrument?', 3), { optional: 1 })}</div>`)}
        ${team('🪶', 'var(--mint)', 'Ceremonies Team', '5 spiritual zoukers', `${what(`<ul><li>Co-lead the opening ceremony choreo (rehearsal on Wednesday afternoon, the first official day)</li><li>Be a guardian at the Hapé ceremony, if you have the experience needed</li><li>Support the closing integration, before the last day's social</li></ul><p><a href="${L.ceremonyVideo}" target="_blank" rel="noopener">Watch a video for reference</a></p>`)}
          ${field('cer', 'Interested in joining?', chips('cer', O.cer), { group: 1, optional: 1 })}
          <div data-if="cerYes">${field('cerBg', 'Any relevant background or experience?', area('cerBg', 'Any experience serving Hapé (Rapé)?', 3), { optional: 1 })}</div>`)}
        ${team('🧰', '#ffe9d6', 'Logistics Volunteer / Manager', 'Get $200 reimbursed for 15 hours', `<p>From clean-up to decorations or social media, matched to your skills and what the event needs. You pay the full price first and are reimbursed a week after the event. ${more('volunteerpay', 'How it works')}</p>
          ${field('logi', 'Interested in being a Logistics Volunteer?', chips('logi', O.logi), { group: 1 })}
          <div class="subq" data-if="logiYes">
            <p><b>A few quick ones</b> to match you to a role.</p>
            ${sub('ladder', 'Can you climb a very tall ladder to set up or tear down some items?', O.ladder)}
            ${sub('spanish', 'Do you speak good Spanish?', O.spanish)}
            ${sub('camera', 'Can you operate a professional camera, just basic point and shoot?', O.camera)}
            ${sub('mop', 'OK with light mopping and brooming of the social dance floor when necessary?', O.mop)}
            ${sub('boxes', 'OK with moving boxes of up to 15 kg (30 lbs) up and down from storage?', O.boxes)}
            ${field('avail', 'Can you work at Ozen from Tuesday noon (pre-party day), or stay until 7 pm on Sunday?', choices('avail', O.avail, { multi: 1 }), { group: 1, hint: 'Not mandatory, but very helpful. Volunteers get 50% off the pre-party day.' })}
            ${note('🗓️', '<p>You said no to the Tuesday Pre-Party. Working from Tuesday noon means arriving that day, so we sort the details with you if you are chosen.</p>', 'note--white', 'earlyNoTue')}
            ${field('rule', 'If chosen, you still pay full price, and you are reimbursed a week after the event on satisfactory completion. OK?', chips('rule', O.rule), { group: 1, hint: 'We have had many volunteers not show up for their duties, so we had to put this rule in place.' })}
          </div>`)}
        <div class="card"><h2 class="card__title">📊 Just curious <small>optional</small></h2>
          ${field('zoukmx', 'How likely are you to attend ZoukMX?', drop('zoukmx', O.zoukmx), { optional: 1 })}
          ${field('plant', 'Any experience with psychedelic plant medicine, such as 🍄 or Ayahuasca?', drop('plant', O.plant), { optional: 1 })}
        </div>
      </section>`;
    },


    pay() {
      const pm = C.pay.map((m, i) => `<label class="opt pm"><input type="radio" name="method" value="${m.v}" id="f-method-${i}"><span class="opt__body"><span class="pm__logo ${m.tone}" aria-hidden="true">${m.icon}</span><span class="opt__text"><b>${m.label || m.v}</b><span class="pm__handle">${esc(m.handle).replace("@", "<wbr>@")}</span></span><span class="opt__check" aria-hidden="true"></span></span></label>`).join('');
      return `<section class="step">${head('💸 Deposit', 'Last step: <em>seal the deal</em>', S.type === 'postponed' ? 'You already paid towards a pass, so this one is quick.' : 'Only the $250 deposit is needed now. This is how we know you are serious 😉')}
        <div data-slot="receipt"></div>
        <div class="card">
          ${field('method', S.type === 'postponed' ? 'Which payment method did you use for your last payment?' : 'Pick how you pay the deposit', `<div class="paygrid" role="radiogroup" aria-labelledby="l-method">${pm}</div>`, { group: 1, faq: 'pay' })}
          <div data-slot="copyrow"></div>
          ${note('🤝', '<p>Always choose <b>friends and family</b> and pay in <b>USD</b>, so there are no extra fees for us. Otherwise you are responsible for any extra fees incurred.</p>')}
        </div>
        <div class="card">
          ${field('paid', 'Did you send the payment already?', choices('paid', O.paid.map(o => o.v === 'na' ? Object.assign({ iff: 'isPostponed' }, o) : o)), { group: 1, faq: 'deposit', hint: 'For new attendees: your application will NOT be considered without the deposit. It is 100% refundable if you do not get approved.' })}
          ${note('🫣', '<p>No deposit, no review: we only look at applications once the deposit is in. You can still submit now and pay right after. Your tier is held from the moment you apply.</p>', 'note--warn', 'paidNo')}
        </div>
        <div class="card">
          <h2 class="card__title">📸 Send proof of payment</h2>
          <p>Send a screenshot of your payment to our WhatsApp, <b>with the name you put on this application</b>. Otherwise your application will not be processed.</p>
          ${wa('Open WhatsApp to send it')}
          <div class="field" data-field="proof">${check('proof', 'Makes sense, otherwise my application is not processed.')}<p class="field__err" data-err="proof" role="alert"></p></div>
        </div>
        ${acc('💵 Discounts, financial aid and payment plans', `<p>Our goal is to make Zouk Family affordable for attendees with different circumstances. Discounts are given based on priority.</p><ul><li><b>Up to $200:</b> Logistics Volunteer, for everyone</li><li><b>Up to $150:</b> lower-income countries</li><li><b>Up to $300:</b> professional zoukers / artists</li><li><b>Up to $100:</b> outside of North America</li></ul><p><a href="${L.discounts}" target="_blank" rel="noopener">Apply for discounts here</a></p><p>In special cases, if you absolutely need a payment plan, message our WhatsApp and describe your situation.</p>`)}
        ${acc('⭐️ Refund &amp; postponing policy, in short', FAQ.find(f => f.id === 'refund').a)}
      </section>`;
    },

    review() {
      const lab = (list, v) => { const o = norm(list).find(o => o.v === v); return o ? o.t : ''; };
      const s = stay(), p = price();
      const teamsIn = [interested(S.esg) && 'Emotional Support', interested(S.music) && 'Live Music', interested(S.cer) && 'Ceremonies', S.sibling === 'yes' && 'Big Brother / Sister', S.logi === 'yes' && 'Logistics Volunteer'].filter(Boolean);
      const room = O.roomAll.find(o => o.v === S.room), names = vs => vs.map(v => lab(O.ifOzen, v)).join(', ');
      const secs = [
        ['you', 'About you', [['I am a', lab(O.type, S.type) + ', ' + S.role.toLowerCase()], ['Name', S.name + (S.nick ? ' (' + S.nick + ')' : '')], ['Gmail', S.email], ['Instagram', '@' + S.ig], ['WhatsApp', S.wa], ['Home', S.city]]],
        S.type === 'new' && ['zouk', 'Your Zouk', [['Dancing since', S.startYear], ['BZDC', S.bzdc], ['Video', S.video.trim() || 'Sending on WhatsApp within 7 days'], ['Opposite role', lab(O.opposite, S.opposite)], ['Partner', S.partner], ['Vouched by', S.vouch && '@' + S.vouch], ['Referred by', S.role === 'Lead' && S.referrer]]],
        S.type === 'new' && ['gift', 'Your gift', [['Excited about', S.excited], ['My gift', S.gift], ['My experience', S.giftExp]]],
        S.type === 'postponed' && ['postponed', 'Your postponed pass', [['Postponing from', S.postYear], ['Paid before', S.postPaid], ['Paid with', S.postMethod]]],
        S.type === 'pre' && ['pre', 'Your approval', [['Approved for', S.preEdition]]],
        ['stay', 'Your stay', [['Dates', s.from + ' → ' + s.to + ' (' + s.nights + ' nights)'], ['Pre-Party, Tue', lab(O.yesno, S.tue)], ['Integration, Sun', lab(O.yesno, S.sun)]]],
        ['sleep', 'Where you sleep', [['Your bed', room && room.long], ['If the hotel is full', isHotel(S.room) && lab(O.hotelFlex, S.hotelFlex)], ['Backup', (S.room === 'ozSingle' || S.room === 'ozQueen') && names(S.backup)], ['If at Ozen', cond.ifOzenOpen(S) && names(S.ifOzen)], ['If Ozen', S.room === 'any' && anyPick(O.anyOzen, S.ifOzen)], ['If the hotel', S.room === 'any' && anyPick(O.ifHotel, S.ifHotel)]]],
        ['teams', 'Co-create', [['Teams', teamsIn.length ? teamsIn.join(', ') : 'None this time']]],
        ['pay', 'Deposit', [['Estimated total', money(p.total)], ['Paying with', (C.pay.find(m => m.v === S.method) || {}).label || S.method], ['Deposit sent', lab(O.paid, S.paid)]]]
      ].filter(Boolean);
      return `<section class="step">${head('🌴 Review &amp; send', 'Almost <em>family</em>', 'A last look. Tap Edit to change anything.')}
        ${C.live ? '' : '<p class="preview-flag">Preview for Sasha · sending is switched off, nothing leaves this page</p>'}
        ${secs.map(([step, title, rows]) => `<div class="sumsec"><div class="sumsec__head"><h3>${title}</h3><button type="button" class="btn btn--ghost btn--sm" data-act="goto" data-id="${step}">Edit</button></div><dl>${rows.filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl></div>`).join('')}
        <div class="card">
          ${field('other', "Any other information you'd like to provide about your application?", area('other', 'Anything we should know.', 3), { optional: 1 })}
        </div>
        <div class="card terms">
          <h2 class="card__title">📜 Terms &amp; Waiver</h2>
          <p>By submitting this form you agree to all the terms in <a href="${L.terms}" target="_blank" rel="noopener">Zouk Family's Terms &amp; Waiver</a>. The short version of what is in there:</p>
          <ul class="ticks">
            <li><div>You take part voluntarily and at your own risk, in the jungle, on the dance floor and on the way there.</div></li>
            <li><div>You are well enough to participate, and you sort out your own travel and health insurance.</div></li>
            <li><div>You follow the code of conduct: integrity, respect and consent. Harassment or unsafe behaviour means removal without refund.</div></li>
            <li><div>What is shared at the retreat stays confidential.</div></li>
            <li><div>We may photograph and film the retreat and use it publicly. You can ask to remove or blur media where you are the main subject within 14 days of its release.</div></li>
            <li><div>The <button type="button" class="linkbtn" data-act="faq" data-id="refund">refund &amp; postponing policy</button> applies. You are 18 or older.</div></li>
          </ul>
          <p class="field__hint">This summary is only a guide. The full document is what counts.</p>
          <div class="field" data-field="terms">${check('terms', 'Yes, I fully agree to all terms mentioned.')}<p class="field__err" data-err="terms" role="alert"></p></div>
        </div>
        ${S.type === 'new' ? note('🧐', `<p><b>What happens next:</b> we unleash our research team on you and get back to you within ${C.reviewTime}, ${C.reviewFast}. If accepted, you get the pricing rate of the moment you submitted, and then you have 48 hours to make the rest of the payment.</p>`, 'note--mint') : note('🥳', '<p><b>What happens next:</b> if you have made the payment, count yourself in (for the most part 😅). ZF organizers have the right to refuse any registration and refund all the payment made towards it.</p>', 'note--mint')}
      </section>`;
    },

    done() {
      const isNew = S.type === 'new', p = price();
      const steps = [
        S.paid === 'yes' || S.paid === 'na' ? null : `<li><div><b>Send the ${money(C.deposit)} deposit</b><span>${(C.pay.find(m => m.v === S.method) || {}).label || 'Venmo, Revolut, PayPal or Wise'}${S.method ? ' to ' + esc((C.pay.find(m => m.v === S.method) || {}).handle) : ''}, friends and family, in USD.</span></div></li>`,
        S.paid === 'na' ? null : '<li><div><b>WhatsApp us the payment screenshot</b><span>With the name on your application. Without it, your application is not processed.</span></div></li>',
        S.type === 'pre' ? '<li><div><b>Send a screenshot of your approval message</b><span>On the same WhatsApp, for faster processing.</span></div></li>' : null,
        isNew && !S.video.trim() ? '<li><div><b>Send your dance video within 7 days</b><span>On the same WhatsApp, otherwise you lose your tier standing.</span></div></li>' : null,
        MAIL.confirm ? `<li><div><b>Check your inbox</b><span>A confirmation email with all your answers and these next steps is on its way to ${esc(S.email.trim()) || 'your email'}. Nothing after a few minutes? Look in spam or promotions.</span></div></li>` : null,
        '<li><div><b>Add “ZoukFamily Retreat” on Facebook</b><span>So our messages do not end up in your spam box. We message you the next steps.</span></div></li>',
        isNew ? `<li><div><b>We review your application</b><span>Within ${C.reviewTime}, ${C.reviewFast}. If accepted, you keep the pricing rate of today, and the rest is due within 48 hours. Wait for your approval before booking anything non-refundable.</span></div></li>`
          : '<li><div><b>We confirm you on WhatsApp</b><span>The rest is due within 48 hours of your confirmation. Then you set your bedmate and nights in your attendee dashboard.</span></div></li>'
      ].filter(Boolean).join('');
      const msg = 'Hi Zouk Family! I just sent my 2027 application 🌴\nName: ' + S.name.trim() + (S.nick.trim() ? ' (' + S.nick.trim() + ')' : '') +
        (S.type === 'postponed' ? '\nI am a postponed registrant' + (S.postYear ? ' from ' + S.postYear : '') + '.' : S.paid === 'yes' ? '\nHere is my ' + money(C.deposit) + ' deposit screenshot 👇' : '\nMy ' + money(C.deposit) + ' deposit is on its way.') +
        (isNew && !S.video.trim() ? '\nMy dance video follows within 7 days.' : '');
      const rows = payload().map(r => `<tr><td>${esc(r.f.title)}</td><td>${esc(Array.isArray(r.v) ? r.v.join(', ') : r.v)}</td></tr>`).join('');
      return `<section class="step done"><div class="done__badge" aria-hidden="true">🌴</div>
        <header class="step__head" style="justify-items:center"><h1 class="step__title" id="step-title" tabindex="-1">You did it${S.nick ? ', <em>' + esc(S.nick) + '</em>' : ''}!</h1>
          <p class="step__sub">${C.live ? 'Your application is in.' : 'In the live version, your application would now be in.'} ${isNew ? 'Fingers crossed, and thank you for wanting to be part of this.' : 'So good to have you back.'}</p><span class="hand">see you in the jungle 💚</span></header>
        ${C.live ? '' : '<p class="preview-flag">Preview · nothing was sent</p>'}
        <div class="card"><h2 class="card__title">What happens next</h2><ol class="how">${steps}</ol></div>
        <div class="card"><h2 class="card__title">💬 Your WhatsApp message, ready to paste</h2><p class="msgbox">${esc(msg).replace(/\n/g, '<br>')}</p>
          <button type="button" class="btn btn--sun btn--block" data-act="copy" data-id="${esc(msg)}" data-toast="Copied. Paste it in WhatsApp.">Copy message</button></div>
        <div class="done__actions">${wa('Open WhatsApp', 'btn--block')}
          <a class="btn btn--ghost btn--block" href="${L.facebook}" target="_blank" rel="noopener">Add ZoukFamily Retreat on Facebook</a>
          <a class="btn btn--ghost btn--block" href="${L.group}" target="_blank" rel="noopener">Join the public WhatsApp group</a>
          <a class="btn btn--ghost btn--block" href="${L.instagram}" target="_blank" rel="noopener">Follow @ZoukFamilyRetreat</a></div>
        <div class="receipt" style="width:100%;text-align:left"><h3>Your estimate <small>we confirm the exact total</small></h3><div class="receipt__total"><span>Estimated total</span><b>${money(p.total)}</b></div></div>
        ${C.live ? '' : `<details class="acc payload"><summary>For Sasha: the row this adds to the responses sheet</summary><div class="acc__body"><p>Each answer goes to the same Google Form question as today, so the sheet, the dashboard and the attendee login keep working unchanged.</p><table>${rows}</table></div></details>`}
        <button type="button" class="linkbtn" data-act="restart">${C.live ? 'Start another application' : 'Start the preview again'}</button>
      </section>`;
    }
  };

  /* ---------------- validation ---------------- */
  function errors(step) {
    const e = [], need = (k, m) => { if (!String(S[k]).trim()) e.push([k, m]); };
    if (step === 'type') need('type', 'Pick the one that fits you.');
    if (step === 'you') {
      if (S.name.trim().length < 2) e.push(['name', 'Tell us your full name.']);
      need('nick', 'What do friends call you? Your first name is fine.');
      if (!validEmail(S.email)) e.push(['email', 'Enter a valid email address, like you@gmail.com.']);
      else if (!gmail(S.email) && !S.emailOk && !gOk(S)) e.push(['emailOk', 'Use a Gmail address, or confirm this email signs in with Google.']);
      need('ig', 'Add your Instagram username.');
      if (!S.wa.trim()) e.push(['wa', 'Add your WhatsApp number.']);
      else if (!validWa(S.wa)) e.push(['wa', 'Start with + and your country code, like +1 415 555 0123.']);
      need('city', 'Tell us your city and country.');
      need('role', 'Pick lead or follow.');
    }
    if (step === 'zouk') {
      need('startYear', 'Pick the year you started.');
      if (S.video.trim() && !validUrl(S.video)) e.push(['video', 'That does not look like a link. It should start with https://, or leave it empty to send it later.']);
      need('opposite', 'Pick the one closest to you.');
    }
    if (step === 'gift') { need('excited', 'A sentence or two is plenty.'); need('gift', 'Tell us what you would love to share. Small is fine.'); need('giftExp', 'Tell us a little about your experience with it.'); }
    if (step === 'postponed') { need('postYear', 'Pick the year.'); need('postPaid', 'Tell us roughly how much you paid.'); need('postMethod', 'Tell us the method and your username.'); }
    if (step === 'pre') need('preEdition', 'Tell us which edition you were approved for.');
    if (step === 'stay') { need('tue', 'Hellz yeah or nah? Pick one for Tuesday.'); need('sun', 'Hellz yeah or nah? Pick one for Sunday.'); }
    if (step === 'sleep') { need('place', 'Pick Ozen or the hotel first.'); if (S.place === 'ozen' || S.place === 'hotel') need('room', 'Pick the one that fits you.'); if (isHotel(S.room)) need('hotelFlex', 'Pick one, so we know what to do if the hotel is full.'); }
    if (step === 'teams') {
      need('logi', 'One last answer needed here: yes or no?');
      if (S.logi === 'yes') { ['ladder', 'spanish', 'camera', 'mop', 'boxes', 'rule'].forEach(k => need(k, 'Pick one.')); if (!S.avail.length) e.push(['avail', 'Tick at least one.']); }
    }
    if (step === 'pay') { need('method', 'Pick a payment method.'); need('paid', 'Let us know if the deposit is on its way.'); if (!S.proof) e.push(['proof', 'Please tick this so we know you saw it.']); }
    if (step === 'review' && !S.terms) e.push(['terms', 'Please agree to the Terms & Waiver to send your application.']);
    return e;
  }
  function showErrors(list) {
    $$('.has-error').forEach(el => el.classList.remove('has-error'));
    list.forEach(([k, m]) => {
      const err = $(`[data-err="${k}"]`); if (err) err.textContent = m;
      const f = (err && err.closest('.field, .pcard, .note')) || $(`[data-field="${k}"]`); if (f) f.classList.add('has-error');
    });
    const first = list[0] && $(`[data-err="${list[0][0]}"]`);
    if (first) {
      const box = first.closest('.has-error') || first;
      box.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      const focusable = $('input:not([type=hidden]), textarea, select', box); if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 350);
      toast(list.length === 1 ? 'One thing still needs your answer' : list.length + ' things still need your answer');
    }
  }
  function clearErr(k) {
    const err = $(`[data-err="${k}"]`); if (!err) return;
    err.textContent = ''; const f = err.closest('.has-error'); if (f) f.classList.remove('has-error');
  }

  /* ---------------- rendering ---------------- */
  function hydrate(root) {
    $$('input[name], textarea[name], select[name]', root).forEach(el => {
      const v = S[el.name]; if (v === undefined) return;
      if (el.tagName === 'SELECT') { el.value = v; if (el.value !== v) el.value = ''; el.classList.toggle('is-set', !!el.value); return; }
      if (el.type === 'radio') el.checked = Array.isArray(v) ? v[0] === el.value : v === el.value;
      else if (el.type === 'checkbox') el.checked = Array.isArray(v) ? v.includes(el.value) : !!v;
      else { if (el.value !== v) el.value = v; const f = el.closest('.field'); if (f && okay[el.name]) f.classList.toggle('is-ok', !!v && okay[el.name](v)); }
    });
  }
  function applyConds(animate) {
    $$('[data-if]').forEach(el => {
      const f = cond[el.dataset.if]; if (!f) return;
      const show = (!C.live && PV.all) || !!f(S);
      if (el.hidden === show || el._init === undefined) { el.hidden = !show; if (show && animate && el._init !== undefined) { el.classList.remove('reveal'); void el.offsetWidth; el.classList.add('reveal'); } }
      el._init = 1;
    });
  }
  function chrome() {
    const list = stepList(), i = list.indexOf(S.step), inFlow = i >= 0;
    $('#progress').hidden = !inFlow; $('#nav').hidden = !inFlow;
    $('#layout').classList.toggle('has-aside', inFlow && !!S.type);
    if (inFlow) {
      const pct = Math.round(((i + 1) / (list.length + 1)) * 100);
      $('#progress-fill').style.width = pct + '%'; $('#progress-leaf').style.left = pct + '%';
      $('.progress__track').setAttribute('aria-valuenow', pct);
      $('#progress-label').innerHTML = `Step ${i + 1} of ${list.length} · <b>${NAMES[S.step]}</b>`;
      $('#btn-next').innerHTML = S.step === 'review' ? 'Send it 🌴' : 'Continue <span aria-hidden="true">→</span>';
      $('#btn-next').hidden = S.step === 'signin' && !S.gEmail;
    }
    const pill = $('#btn-price'), show = inFlow && !!S.type;
    pill.classList.toggle('on', show);
    if (show) {
      const t = price().total;
      pill.innerHTML = `<span aria-hidden="true">💸</span><span><small>your estimate</small><b>${money(t)}</b></span>`;
      if (lastTotal !== null && lastTotal !== t) { pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
      lastTotal = t;
    }
    const aside = $('#aside');
    const h = inFlow && S.type ? (S.step === 'pay' ? '' : slots.receipt()) + `<div class="glance"><h3>At a glance</h3><ul><li><span>📅</span><span>Feb 17–21, 2027, Wed to Sun</span></li><li><span>⏰</span><span>Arrive before 10 pm on Wednesday</span></li><li><span>🛬</span><span>Fly into Cancún (CUN)</span></li><li><span>🥗</span><span>3 vegetarian meals a day</span></li><li><span>📵</span><span>Almost no signal at Ozen</span></li></ul><button type="button" class="btn btn--ghost btn--sm" data-act="faq">Open Info &amp; FAQ</button>${wa('Ask a human on WhatsApp', 'btn--sm')}</div>` : '';
    if (aside._h !== h) { aside.innerHTML = h; aside._h = h; }
  }
  /* ---------------- preview tools (only while not live) ---------------- */
  const PV = { req: false, all: false };
  function pvbar() {
    const el = $('#pvbar'); if (!el) return;
    if (C.live) { el.hidden = true; return; }
    const list = stepList(), paths = [['new', 'New'], ['past', 'Past'], ['postponed', 'Postponed'], ['pre', 'Pre-approved']];
    el.hidden = false;
    const h = `<span class="pvbar__tag">👀 Preview</span>
      <label class="pvbar__sel"><span>Jump to</span><select id="pv-jump" aria-label="Jump to a step"><option value="welcome">Welcome</option>${list.map((k, i) => `<option value="${k}"${k === S.step ? ' selected' : ''}>${i + 1}. ${NAMES[k]}</option>`).join('')}<option value="done"${S.step === 'done' ? ' selected' : ''}>After sending</option></select></label>
      <span class="pvbar__grp">${paths.map(x => `<button type="button" class="pvchip${S.type === x[0] ? ' on' : ''}" data-act="pv-path" data-id="${x[0]}">${x[1]}</button>`).join('')}</span>
      <button type="button" class="pvchip${PV.all ? ' on' : ''}" data-act="pv-all">Show every follow-up</button>
      <button type="button" class="pvchip${PV.req ? ' on' : ''}" data-act="pv-req">Required checks ${PV.req ? 'on' : 'off'}</button>`;
    if (el._h !== h) { el.innerHTML = h; el._h = h; }
  }
  /* ---------------- Google sign-in + autofill ---------------- */
  let gBusy = false, gLoading = false, gFail = false, noGoogle = false, gNote = '';
  const inApp = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|Snapchat/i.test(navigator.userAgent || '');
  const DEMO = {
    past: { email: 'sample.dancer@gmail.com', found: true, kind: 'past', profile: { name: 'Sample Dancer', instagram: 'sampledancer', whatsapp: '+1 415 555 0123', city: 'Montreal, Canada', role: 'Follow' } },
    postponed: { email: 'sample.postponed@gmail.com', found: true, kind: 'postponed', profile: { name: 'Sample Postponed', instagram: 'samplepostponed', whatsapp: '+52 984 555 0123', city: 'Playa del Carmen, Mexico', role: 'Lead' } },
    new: { email: 'sample.newbie@gmail.com', found: false }
  };
  const jwtData = t => { try { const b = String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(atob(b).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''))); } catch (e) { return {}; } };
  /* d: what the lookup answered ({ email, found, kind, profile, applied }). Only the signed-in person's own basics ever arrive here. */
  function signedIn(d) {
    const email = String(d && d.email || '').trim().toLowerCase();
    if (!validEmail(email)) { toast('Google sign-in did not work. Please type your details instead.'); return; }
    const p = d.found && d.profile || {}, back = d.found && (d.kind === 'past' || d.kind === 'postponed');
    S.gEmail = email; S.email = email; S.emailOk = false; S.gApplied = !!d.applied; S.gKind = back ? d.kind : 'new';
    ['email', 'emailOk', 'type'].forEach(clearErr);
    if (back) {
      S.type = d.kind; rules('type');
      if (p.name) { S.name = String(p.name); if (!S.nick.trim()) S.nick = S.name.trim().split(/\s+/)[0]; }
      if (p.instagram) S.ig = String(p.instagram);
      if (p.whatsapp) S.wa = String(p.whatsapp).trim().replace(/^00/, '+');
      if (p.city) S.city = String(p.city);
      if (p.role === 'Lead' || p.role === 'Follow') { S.role = p.role; rules('role'); }
      go('you'); toast('Welcome back 🌴 Your details are filled in');
    } else {
      if (S.step !== 'signin' && stepList().includes('signin')) go('signin'); else { hydrate($('#stage')); changed(true); }
      toast('Signed in ✓ Your email is in');
    }
  }
  function gCredential(res) {
    const token = res && res.credential, who = jwtData(token); if (!token) return;
    const plain = () => signedIn({ email: who.email_verified ? who.email : '', found: false });   // the email is the only thing we take from Google
    gBusy = true; drawSlots();
    fetch(SI.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credential: token }) })
      .then(r => r.json().then(d => { gBusy = false; if (r.ok && d && d.email) signedIn(d); else plain(); }))
      .catch(() => { gBusy = false; plain(); });
  }
  /* Back from Google through the portal: the page address carries a short-lived signed ticket. The portal reads it
     and answers with the email Google verified (plus the 2026 details of a returning person). */
  function gTicket(ticket) {
    let mail = ''; try { mail = String(JSON.parse(atob(ticket.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))).e || ''); } catch (e) { mail = ''; }
    const plain = () => signedIn({ email: mail, found: false });   // the portal did not answer: keep the email, the person types the rest
    const again = () => { gNote = 'That sign-in has expired. Please continue with Google once more.'; drawSlots(); };
    gBusy = true; gNote = ''; drawSlots();
    fetch(SI.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket }) })
      .then(r => r.json().catch(() => null).then(d => { gBusy = false; if (r.ok && d && d.email) signedIn(d); else if (r.status === 400 || r.status === 401) again(); else plain(); }))
      .catch(() => { gBusy = false; plain(); });
  }
  const G_PROBLEMS = { cancelled: 'Google sign-in was cancelled. Tap the button to try again.', expired: 'That took a little too long. Please continue with Google once more.', failed: 'Google sign-in did not go through. Please try again in a moment.' };
  /* Draws Google's own button into the card. Live only: in preview the card offers sample people instead. */
  function gMount() {
    const el = $('#gbtn'); if (!C.live || !signinOn || !el || el.firstChild) return;
    const draw = () => { const box = $('#gbtn'); if (!box || box.firstChild || !window.google || !google.accounts || !google.accounts.id) return;
      if (!gMount.ready) { google.accounts.id.initialize({ client_id: SI.clientId, callback: gCredential, auto_select: false, cancel_on_tap_outside: true }); gMount.ready = true; }
      google.accounts.id.renderButton(box, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'left', width: Math.max(200, Math.min(320, box.clientWidth || 280)) }); };
    if (window.google && google.accounts && google.accounts.id) { draw(); return; }
    if (gLoading) return; gLoading = true;
    const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.defer = true;
    sc.onload = draw; sc.onerror = () => { gFail = true; drawSlots(); };   // blocked or offline: the form works without it
    document.head.appendChild(sc);
  }
  function render() {
    const stage = $('#stage');
    stage.innerHTML = (screens[S.step] || screens.welcome)();
    const el = stage.firstElementChild; el.classList.add(dir === 'back' ? 'enter-back' : 'enter-fwd');
    hydrate(stage); applyConds(false); drawSlots(stage); chrome(); pvbar(); gMount();
    window.scrollTo(0, 0);
    const t = $('#step-title'); if (t && S.step !== 'welcome') t.focus({ preventScroll: true });
  }
  function go(step, d) { dir = d || 'fwd'; S.step = step; save(); render(); }
  function changed(animate) { applyConds(animate); drawSlots(); chrome(); pvbar(); gMount(); save(); }

  /* ---------------- answer rules ---------------- */
  /* One bed choice fills in the three questions the responses sheet already has: accommodation, bed and Ozen bed options. */
  function derive() {
    const hotel = S.hotelFlex === 'only' ? 'hotelOnly' : 'hotelPref', own = v => [v].concat(S.backup.filter(x => x !== v));
    const m = {
      ozShare: ['ozenPref', 'share', ['share']], ozSingle: ['ozenPref', 'share', own('single')], ozQueen: ['ozenPref', 'share', own('queen')], ozSolo: ['ozenPref', 'soloOzen', []],
      hoShare: [hotel, 'share', S.hotelFlex === 'flex' ? S.ifOzen.slice() : []], hoSolo: [hotel, 'soloHotel', []],
      any: ['none', anyBed(S), S.ifOzen.slice()], nearby: ['nearby', '', []]
    }[S.room] || ['', '', []];
    S.acc = m[0]; S.bed = m[1]; S.cottage = m[2].filter(v => v !== 'solo'); S.soloBackup = S.room !== 'any' && m[2].includes('solo'); S.openTo = S.room === 'any' && !anyPlain(S) ? openTo(S).join('; ') : '';
  }
  function rules(k, el) {
    if (k === 'avail' && el) { if (el.value === 'none' && el.checked) S.avail = ['none']; else S.avail = S.avail.filter(v => v !== 'none'); }
    if (k === 'tue' && S.tue !== 'yes') S.mon = false;
    if (k === 'place') {
      if (S.place === 'any' || S.place === 'nearby') S.room = S.place;
      else if ((S.place === 'ozen' && !isOzen(S.room)) || (S.place === 'hotel' && !isHotel(S.room))) S.room = '';
      if (S.place !== 'hotel') S.hotelFlex = '';
      S.ifOzen = S.room === 'any' ? ['share'] : []; S.ifHotel = S.room === 'any' ? ['share'] : [];
      S.backup = []; clearErr('room'); derive();
    }
    if (k === 'room') S.backup = [];
    if (k === 'room' || k === 'hotelFlex' || k === 'backup' || k === 'ifOzen' || k === 'ifHotel') derive();
    if (k === 'rule' && S.rule === 'no') { S.logi = 'no'; S.rule = ''; toast('No problem, you are off the logistics list 👋'); }
    if (k === 'role' && S.role !== 'Lead') S.referrer = '';
    if (k === 'type' && S.type !== 'postponed' && S.paid === 'na') S.paid = '';
    if (k === 'email') S.emailOk = false;
    hydrate($('#stage'));
  }
  const tidy = {
    ig: v => v.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?].*$/, '').replace(/^@+/, ''),
    vouch: v => v.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[/?].*$/, '').replace(/^@+/, ''),
    wa: v => { v = v.trim().replace(/^00/, '+'); return v; },
    email: v => v.trim().toLowerCase(),
    video: v => { v = v.trim(); return v && !/^https?:\/\//i.test(v) && validUrl(v) ? 'https://' + v : v; }
  };
  const okay = { name: v => v.trim().length > 1, nick: v => !!v.trim(), email: v => validEmail(v) && (gmail(v) || S.emailOk || gOk(S)), ig: v => !!v.trim(), wa: validWa, city: v => v.trim().length > 2, video: validUrl };

  /* ---------------- sending ---------------- */
  function payload() {
    const rows = [];
    GF.fields.forEach(f => { if (f.when && !f.when(S)) return; const v = f.get(S); if (Array.isArray(v) ? v.length : v) rows.push({ f, v }); });
    return rows;
  }
  async function send() {
    const body = new URLSearchParams();
    payload().forEach(r => { const k = r.f.key || 'entry.' + r.f.entry; (Array.isArray(r.v) ? r.v : [r.v]).forEach(x => body.append(k, x)); });
    body.append('pageHistory', GF.pages(S).join(',')); body.append('fvv', '1');
    await fetch(C.formAction, { method: 'POST', mode: 'no-cors', body });
  }
  /* Asks the attendee portal to email the confirmation. The row can take a moment to reach the sheet, so it asks three times
     (the portal sends at most one). The portal also checks every hour, so a missed call only delays the email. */
  function confirmMail(email) {
    if (!MAIL.confirm || !SI.confirm || !email) return;
    [6000, 30000, 90000].forEach(ms => setTimeout(() => {
      fetch(SI.confirm, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }).catch(() => {});
    }, ms));
  }
  async function submit() {
    const btn = $('#btn-next');
    if (C.live) {
      btn.disabled = true; btn.textContent = 'Sending…';
      try { await send(); } catch (e) { btn.disabled = false; chrome(); toast('That did not go through. Check your connection and try again.'); return; }
      btn.disabled = false; confirmMail(S.email.trim().toLowerCase());
    }
    S.done = true; go('done'); confetti();
  }

  /* ---------------- sheets: FAQ and price ---------------- */
  let lastFocus = null;
  function openSheet(title, html) {
    lastFocus = document.activeElement;
    $('#sheet-title').textContent = title; $('#sheet-body').innerHTML = html; $('#sheet-body').scrollTop = 0;
    $('#sheet').hidden = false; document.body.style.overflow = 'hidden'; $('#sheet-close').focus({ preventScroll: true });
  }
  function sheetShow(d, top) {
    const b = $('#sheet-body'), head = b.querySelector('.faqsearch'), pad = (head ? head.offsetHeight : 0) + 10;
    const br = b.getBoundingClientRect(), dr = d.getBoundingClientRect();
    let y = null;
    if (top || dr.top < br.top + pad) y = b.scrollTop + dr.top - br.top - pad;
    else if (dr.bottom > br.bottom - 12) y = b.scrollTop + Math.min(dr.top - br.top - pad, dr.bottom - br.bottom + 16);
    if (y !== null) b.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' });
  }
  function closeSheet() { $('#sheet').hidden = true; document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  function faqList(q) {
    q = (q || '').trim().toLowerCase();
    const strip = h => h.replace(/<[^>]+>/g, ' ').toLowerCase();
    const items = FAQ.filter(f => (faqCat === 'all' || f.cat === faqCat || q) && (!q || q.split(/\s+/).every(w => (f.q.toLowerCase() + ' ' + strip(f.a)).includes(w))));
    return items.length ? items.map(f => `<details class="acc" id="faq-${f.id}"><summary>${f.q}</summary><div class="acc__body">${f.a}</div></details>`).join('')
      : `<p class="faqempty">Nothing found for that. Ask us on WhatsApp instead, real humans reply 💚</p><p style="text-align:center">${wa('Message us on WhatsApp', 'btn--sm')}</p>`;
  }
  function openFaq(id) {
    faqCat = 'all';
    openSheet('Info & FAQ', `<div class="faqwa"><span><b>Got a question?</b> Ask us directly, real humans reply 💚</span>${wa('Message us on WhatsApp', 'btn--sm')}</div>
      <div class="faqsearch"><input class="input" id="faq-q" type="search" placeholder="Search: hotel, refund, video, Wi-Fi…" aria-label="Search the FAQ" autocomplete="off">
      <div class="faqcats" id="faq-cats">${CATS.map(c => `<button type="button" data-act="faqcat" data-id="${c.v}" class="${c.v === 'all' ? 'on' : ''}">${c.t}</button>`).join('')}</div></div>
      <div id="faq-list" style="display:grid;gap:10px">${faqList('')}</div>`);
    if (id) setTimeout(() => { const d = $('#faq-' + id); if (d) { d.open = true; d.classList.add('flash'); sheetShow(d, true); } }, 120);
  }
  function openPrice() {
    openSheet('Your price, so far', slots.receipt() + `<div style="height:6px"></div>` + acc('What do the upgrades cost?', FAQ.find(f => f.id === 'addons').a) + acc('When is the rest due?', FAQ.find(f => f.id === 'rest').a));
  }

  /* ---------------- little delights ---------------- */
  let toastTimer;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2400); }
  function confetti() {
    if (reduced) return;
    const cv = $('#confetti'), ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
    const bits = ['🌿', '🍃', '🌺', '💚', '🦋', '✨', '🌴'];
    const ps = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: -Math.random() * H * .6, vx: (Math.random() - .5) * 2 * dpr, vy: (2 + Math.random() * 4) * dpr, r: Math.random() * 6.3, vr: (Math.random() - .5) * .12, s: (18 + Math.random() * 20) * dpr, c: bits[Math.floor(Math.random() * bits.length)] }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, W, H); const age = t - t0;
      ps.forEach(p => { p.x += p.vx + Math.sin((t + p.s * 40) / 500) * dpr; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 2600) / 1400); ctx.font = p.s + 'px serif'; ctx.fillText(p.c, 0, 0); ctx.restore(); });
      if (age < 4000) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    })(t0);
  }

  /* ---------------- events ---------------- */
  document.addEventListener('toggle', e => { const d = e.target; if (d.open && d.matches && d.matches('#sheet details.acc')) setTimeout(() => sheetShow(d, false), 60); }, true);
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.id === 'faq-q') { $('#faq-list').innerHTML = faqList(el.value); return; }
    if (!el.name || !(el.name in S) || el.type === 'radio' || el.type === 'checkbox' || el.tagName === 'SELECT') return;
    S[el.name] = el.value; clearErr(el.name);
    if (el.name === 'email') { S.emailOk = false; const c = $('#f-emailOk'); if (c) c.checked = false; }
    changed(true);
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'pv-jump') { go(el.value); return; } if (!el.name || !(el.name in S)) return;
    if (el.type === 'radio') S[el.name] = Array.isArray(S[el.name]) ? [el.value] : el.value;
    else if (el.tagName === 'SELECT') { S[el.name] = el.value; el.classList.toggle('is-set', !!el.value); }
    else if (el.type === 'checkbox') { if (Array.isArray(S[el.name])) { S[el.name] = S[el.name].filter(v => v !== el.value); if (el.checked) S[el.name].push(el.value); } else S[el.name] = el.checked; }
    else {
      if (tidy[el.name]) { S[el.name] = tidy[el.name](el.value); el.value = S[el.name]; }
      const f = el.closest('.field'); if (f && okay[el.name]) f.classList.toggle('is-ok', !!S[el.name] && okay[el.name](S[el.name]));
      save(); return;
    }
    if (el.name === 'emailOk') { const m = $('#f-email'), mf = m && m.closest('.field'); if (mf) mf.classList.toggle('is-ok', okay.email(S.email)); }
    if (el.type === 'checkbox' && Array.isArray(S[el.name])) $$('input[type="checkbox"][name="' + el.name + '"]').forEach(i => { if (i !== el) i.checked = S[el.name].includes(i.value); });
    clearErr(el.name); rules(el.name, el); changed(true);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, id = b.dataset.id;
    if (act === 'g-go') { save(); return; }   // a real link: the browser follows it to Google and back
    if (act === 'start') go(stepList()[0]);
    else if (act === 'resume') { const s = resumeStep; resumeStep = ''; go(stepList().includes(s) ? s : stepList()[0]); }
    else if (act === 'restart') { S = blank(); resumeStep = ''; lastTotal = null; try { localStorage.removeItem(KEY); } catch (err) { /* nothing stored */ } go('welcome', 'back'); }
    else if (act === 'next') {
      if (S.step === 'signin' && !S.gEmail) { toast('Sign in with Google to continue.'); return; }
      const errs = C.live || PV.req ? errors(S.step) : []; if (errs.length) { showErrors(errs); return; }
      if (S.step === 'review') { submit(); return; }
      const l = stepList(); go(l[l.indexOf(S.step) + 1]);
    }
    else if (act === 'back') { const l = stepList(), i = l.indexOf(S.step); go(i > 0 ? l[i - 1] : 'welcome', 'back'); }
    else if (act === 'goto') go(id, 'back');
    else if (act === 'g-demo') signedIn(DEMO[id] || DEMO.new);
    else if (act === 'g-none' || act === 'g-back') { noGoogle = act === 'g-none'; changed(true); const t = $('.gsigncard a.btn, .gsigncard .gfake, .gsigncard .linkbtn'); if (t) t.focus({ preventScroll: true }); }
    else if (act === 'g-out') { S.gEmail = ''; S.gKind = ''; S.gApplied = false; try { google.accounts.id.disableAutoSelect(); } catch (err) { /* not loaded */ } changed(true); toast('Signed out. Your answers are still here.'); }
    else if (act === 'pv-path') { S.type = id; rules('type'); const l = stepList(); go(l.includes(S.step) ? S.step : l[l.indexOf('you') + 1]); }
    else if (act === 'pv-all') { PV.all = !PV.all; render(); }
    else if (act === 'pv-req') { PV.req = !PV.req; pvbar(); }
    else if (act === 'faq') { if ($('#sheet').hidden || !id) openFaq(id); else { closeSheet(); openFaq(id); } }
    else if (act === 'faqcat') { faqCat = id; $$('#faq-cats button').forEach(x => x.classList.toggle('on', x === b)); $('#faq-q').value = ''; $('#faq-list').innerHTML = faqList(''); }
    else if (act === 'price') openPrice();
    else if (act === 'fix-email') { const f = fixEmail(S.email); if (f) { S.email = f; S.emailOk = false; clearErr('email'); clearErr('emailOk'); hydrate($('#stage')); changed(true); } }
    else if (act === 'add-nights') {
      if (id !== 'sun') S.tue = 'yes'; if (id !== 'tue') S.sun = 'yes'; ['tue', 'sun'].forEach(clearErr);
      changed(true); toast(S.tue === 'yes' && S.sun === 'yes' ? 'Both nights added 🙌 You are first in line for Ozen' : 'Night added ✓');
    }
    else if (act === 'close-sheet') closeSheet();
    else if (act === 'night') {
      if (id === 'mon') { if (S.tue !== 'yes') { S.tue = 'yes'; S.mon = true; clearErr('tue'); toast('Monday comes with Tuesday, so we added both 🧳'); } else S.mon = !S.mon; }
      else { S[id] = S[id] === 'yes' ? 'no' : 'yes'; clearErr(id); rules(id); }
      popDay = id; hydrate($('#stage')); changed(true);
    }
    else if (act === 'copy') {
      if (b.dataset.busy) return; const label = b.textContent;
      const ok = () => { b.dataset.busy = '1'; b.textContent = 'Copied ✓'; toast(b.dataset.toast || 'Copied. Paste it in your payment app.'); setTimeout(() => { b.textContent = label; delete b.dataset.busy; }, 1800); };
      const old = () => { try { const t = document.createElement('textarea'); t.value = id; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.select(); const done = document.execCommand('copy'); t.remove(); if (done) ok(); else toast('Could not copy. Press and hold the text to copy it.'); } catch (err) { toast('Could not copy. Press and hold the text to copy it.'); } };
      try { navigator.clipboard.writeText(id).then(ok, old); } catch (err) { old(); }
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('#sheet').hidden) { closeSheet(); return; }
    const el = e.target;
    if (e.key === 'Enter' && el.matches && el.matches('#stage input.input')) {        // Enter moves to the next field, like the Next key on a phone keyboard
      e.preventDefault();
      const all = $$('#stage input.input, #stage textarea.input').filter(x => x.offsetParent), nxt = all[all.indexOf(el) + 1];
      if (nxt) nxt.focus(); else el.blur();
    }
  });

  /* ---------------- boot ---------------- */
  function start(data) {
    if (data && data.step) { S = merge(data); }           // the page was refreshed under the person: put them back where they were
    else if (canStore) {
      try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.step) { S = merge(d); if (S.room === 'any') derive(); if (!S.done && S.step !== 'welcome') { resumeStep = S.step; S.step = 'welcome'; } } } catch (e) { S = blank(); }
    }
    if (S.step !== 'welcome' && S.step !== 'done' && !stepList().includes(S.step)) S.step = 'welcome';
    const back = C.live && /^#zfa(-problem)?=([\w.\-%]+)$/.exec(location.hash || '');
    if (back) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
      if (!S.done) { resumeStep = ''; S.step = 'signin'; if (back[1]) gNote = G_PROBLEMS[back[2]] || G_PROBLEMS.failed; }
    }
    render();
    if (back && !back[1] && !S.done) gTicket(back[2]);
  }
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => S);
  if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start); else start((window.claude && window.claude.hot && window.claude.hot.data) || {});
})();
