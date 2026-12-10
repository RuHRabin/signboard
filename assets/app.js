// builder page: form, live preview, autosave, share links, download, pitch writer, hire form
(() => {
'use strict';
const C = window.SIGNBOARD || {}, OWNER = C.owner || {}, SB = window.SB;
const PKGS = (C.packages && C.packages.length) ? C.packages : [{ name: 'Put it online', price: '$79', note: 'one-time', points: [] }];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = SB.esc, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { const v = localStorage.getItem('sb:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('sb:' + k, JSON.stringify(v)); return true; } catch { return false; } } };
// on localhost use the real site url so the links I copy still work
const base = () => (/^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) ? location.origin + location.pathname.replace(/[^/]*$/, '') : (C.siteUrl || '').replace(/\/?$/, '/');
const DAYS = SB.LABELS.en.days;
const saved = store.get('draft', null);
let D = saved ? SB.clean(saved) : SB.defaults('salon');

// hero examples
(function gallery() {
  const ex = [
    Object.assign(SB.defaults('food'), { name: 'Sunrise Café', city: 'Riverside', phone: '+1 555 0134', address: '12 Market Street' }),
    Object.assign(SB.defaults('salon'), { name: 'Sharp & Co.', city: 'Riverside', phone: '+1 555 0188', address: '4 Station Road' }),
    Object.assign(SB.defaults('trades'), { name: 'Rapid Plumbing', city: 'Riverside', phone: '+1 555 0142', address: 'Serving all of Riverside' }),
  ];
  const devs = $$('#gallery .dev');
  // draw at 390px (phone width) and scale down to the frame
  const fit = () => devs.forEach((dv) => { const f = dv.querySelector('iframe'); if (!f) return; const k = (dv.clientWidth - 16) / 390; f.style.transform = `scale(${k})`; f.style.height = Math.ceil((dv.clientHeight - 16) / k) + 'px'; });
  devs.forEach((dv, i) => { const f = document.createElement('iframe'); f.title = ex[i].name + ' example'; f.loading = 'lazy'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.srcdoc = SB.render(ex[i], { map: false, noindex: true }); dv.append(f); });
  fit(); addEventListener('resize', fit);
})();

// form
const typesBox = $('#types');
typesBox.innerHTML = Object.entries(SB.TYPES).map(([k, t]) => `<label><input type="radio" name="type" value="${k}"><span>${SB.icon(k, 'ti')}${esc(t.label)}</span></label>`).join('');
$('#themes').innerHTML = Object.entries(SB.THEMES).map(([k, t]) => `<label><input type="radio" name="theme" value="${k}"><span><i style="background:linear-gradient(135deg,${t.bg} 0 55%,${t.dark ? '#5b8cff' : '#ff5a1f'} 55%);box-shadow:inset 0 0 0 1px ${t.line}"></i>${esc(t.label)}</span></label>`).join('');
const SW = ['#d9481f', '#b0367a', '#0f7c80', '#1f5fd6', '#2a7d3f', '#6b3fd6', '#e0322b', '#c28a12', '#222222'];
$('#sw').innerHTML = SW.map((c) => `<button type="button" style="background:${c}" data-c="${c}" aria-label="Colour ${c}" aria-pressed="false"></button>`).join('') + '<label class="sr" for="accent">Custom colour</label><input type="color" id="accent" title="Pick any colour">';

function listUI(box, arr, fields, max, onChange) {
  box.innerHTML = arr.map((it, i) => `<div class="item${fields.length === 2 && fields[1].full ? ' rq' : ''}" data-i="${i}">${fields.map((f) => f.ta ? `<textarea class="${f.full ? 'full' : ''}" rows="2" data-f="${f.k}" placeholder="${esc(f.ph)}" aria-label="${esc(f.ph)}" maxlength="${f.max || 300}">${esc(it[f.k] || '')}</textarea>` : `<input class="${f.full ? 'full' : ''}" data-f="${f.k}" value="${esc(it[f.k] || '')}" placeholder="${esc(f.ph)}" aria-label="${esc(f.ph)}" maxlength="${f.max || 120}">`).join('')}<div class="ctrl"><button type="button" class="ib" data-up aria-label="Move up">↑</button><button type="button" class="ib" data-del aria-label="Remove">×</button></div></div>`).join('');
  box.oninput = (e) => { const it = e.target.closest('.item'); if (!it) return; arr[+it.dataset.i][e.target.dataset.f] = e.target.value; onChange(); };
  box.onclick = (e) => { const it = e.target.closest('.item'); if (!it) return; const i = +it.dataset.i;
    if (e.target.closest('[data-del]')) { arr.splice(i, 1); listUI(box, arr, fields, max, onChange); onChange(); }
    if (e.target.closest('[data-up]') && i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; listUI(box, arr, fields, max, onChange); onChange(); } };
}
const F = {
  svc: [{ k: 'n', ph: 'Service or dish' }, { k: 'p', ph: 'Price', max: 30 }, { k: 'd', ph: 'Short description (optional)', full: true }],
  rv: [{ k: 'q', ph: 'What the customer said', ta: true, full: true, max: 280 }, { k: 'a', ph: 'Their name, e.g. Maria K. on Google', full: true, max: 60 }],
  faq: [{ k: 'q', ph: 'Question', full: true }, { k: 'a', ph: 'Answer', ta: true, full: true, max: 300 }],
};
function lists() {
  listUI($('#svcs'), D.services, F.svc, 12, changed);
  listUI($('#rvs'), D.reviews, F.rv, 6, changed);
  listUI($('#faqs'), D.faq, F.faq, 8, changed);
  const hl = D.highlights; while (hl.length < 3) hl.push('');
  $('#hls').innerHTML = hl.slice(0, 3).map((h, i) => `<input data-h="${i}" value="${esc(h)}" placeholder="Reason ${i + 1}" aria-label="Reason ${i + 1}" maxlength="70">`).join('');
}
$('#hls').addEventListener('input', (e) => { const i = e.target.dataset.h; if (i != null) { D.highlights[+i] = e.target.value; changed(); } });
$('#addsvc').onclick = () => { if (D.services.length >= 12) return; D.services.push({ n: '', p: '', d: '' }); lists(); changed(); $$('#svcs .item:last-child input')[0]?.focus(); };
$('#addrv').onclick = () => { if (D.reviews.length >= 6) return; D.reviews.push({ q: '', a: '' }); lists(); $$('#rvs .item:last-child textarea')[0]?.focus(); };
$('#addfaq').onclick = () => { if (D.faq.length >= 8) return; D.faq.push({ q: '', a: '' }); lists(); $$('#faqs .item:last-child input')[0]?.focus(); };

function hoursUI() {
  $('#hours').innerHTML = DAYS.map((d, i) => { const h = D.hours[i]; return `<div class="hr${h ? '' : ' off'}" data-i="${i}"><span class="d">${d.slice(0, 3)}<span class="sr">${d.slice(3)}</span></span><label><input type="checkbox" data-open ${h ? 'checked' : ''}> Open</label><input type="time" data-t="0" value="${h ? h[0] : '09:00'}" aria-label="${d} opens" ${h ? '' : 'disabled'}><input type="time" data-t="1" value="${h ? h[1] : '18:00'}" aria-label="${d} closes" ${h ? '' : 'disabled'}></div>`; }).join('');
}
$('#hours').addEventListener('input', (e) => {
  const r = e.target.closest('.hr'); if (!r) return; const i = +r.dataset.i, ts = $$('input[type=time]', r);
  if (e.target.matches('[data-open]')) { D.hours[i] = e.target.checked ? [ts[0].value || '09:00', ts[1].value || '18:00'] : null; r.classList.toggle('off', !e.target.checked); ts.forEach((t) => t.disabled = !e.target.checked); }
  else if (D.hours[i] && e.target.value) D.hours[i][+e.target.dataset.t] = e.target.value;
  changed();
});
$('#copyhrs').onclick = () => { for (let i = 1; i <= 4; i++) D.hours[i] = D.hours[0] ? D.hours[0].slice() : null; hoursUI(); changed(); };

function fill() {
  $$('[data-k]').forEach((el) => { el.value = D[el.dataset.k] ?? ''; });
  ($(`input[name=type][value="${D.type}"]`) || {}).checked = true;
  ($(`input[name=theme][value="${D.theme}"]`) || {}).checked = true;
  $('#accent').value = D.accent; $$('#sw button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c.toLowerCase() === D.accent.toLowerCase())));
  ['logo', 'cover'].forEach((k) => { const im = $('#' + k + 'img'); im.hidden = !D[k]; if (D[k]) im.src = D[k]; $('#' + k + 'x').hidden = !D[k]; });
  lists(); hoursUI();
}
$('#f').addEventListener('input', (e) => { const k = e.target.dataset.k; if (k) { D[k] = e.target.value; changed(); } });
typesBox.addEventListener('change', (e) => {
  const prev = SB.defaults(D.type), next = SB.defaults(e.target.value), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // only replace starter text the user hasn't touched yet
  ['tagline', 'about', 'cta', 'theme', 'accent'].forEach((k) => { if (D[k] === prev[k] || !D[k]) D[k] = next[k]; });
  ['services', 'highlights', 'hours'].forEach((k) => { if (same(D[k], prev[k]) || !D[k].length) D[k] = next[k]; });
  D.type = e.target.value; fill(); changed();
});
$('#themes').addEventListener('change', (e) => { D.theme = e.target.value; changed(); });
$('#sw').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; D.accent = b.dataset.c; fill(); changed(); });
$('#accent').addEventListener('input', (e) => { D.accent = e.target.value; $$('#sw button').forEach((b) => b.setAttribute('aria-pressed', 'false')); changed(); });
// resize images first. logo stays png, jpeg made transparent logos black
function readImg(file, max, png) {
  return new Promise((res, rej) => { const url = URL.createObjectURL(file), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('unreadable')); };
    im.onload = () => { URL.revokeObjectURL(url);
      const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .82)); };
    im.src = url; });
}
['logo', 'cover'].forEach((k) => {
  $('#' + k).addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { D[k] = await readImg(f, k === 'logo' ? 256 : 1400, k === 'logo'); fill(); changed(); } catch { alertSoft('That image couldn’t be read. Try a JPG or PNG.'); } e.target.value = ''; });
  $('#' + k + 'x').addEventListener('click', () => { delete D[k]; fill(); changed(); });
});
$('#reset').onclick = () => { if (!confirmSoft()) return; D = SB.defaults(D.type); fill(); changed(); };
let resetArmed = 0;
let resetTimer = 0;
function confirmSoft() { const b = $('#reset'); clearTimeout(resetTimer); if (Date.now() - resetArmed < 4000) { resetArmed = 0; b.textContent = 'Start over'; return true; } resetArmed = Date.now(); b.textContent = 'Click again to clear everything'; resetTimer = setTimeout(() => { b.textContent = 'Start over'; }, 4000); return false; }
function alertSoft(msg) { const s = $('#saved'); s.textContent = msg; }

// preview + autosave
const pv = $('#pv'); let t = 0, y = 0;
pv.addEventListener('load', () => { try { pv.contentWindow.scrollTo(0, y); } catch {} });
function paint() { try { y = pv.contentWindow?.scrollY || 0; } catch { y = 0; } pv.srcdoc = SB.render(D, { noindex: true }); }
function changed() {
  clearTimeout(t); t = setTimeout(() => {
    paint();
    // big photos can blow the localStorage limit, so save the text without them
    const ok = store.set('draft', D) || (store.set('draft', Object.assign({}, D, { logo: undefined, cover: undefined })) && 'text');
    $('#saved').textContent = ok === true ? 'Saved in this browser' : ok ? 'Text saved. Photos are too big to keep here, so download to keep them.' : 'Couldn’t save in this browser. Download to keep your work.';
  }, 280);
}
$$('.seg [data-dev]').forEach((b) => b.addEventListener('click', () => { $$('.seg [data-dev]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); $('#phone-f').classList.toggle('desk', b.dataset.dev === 'desk'); }));

// modals
let lastFocus = null;
function openM(id) { lastFocus = document.activeElement; const m = $('#' + id); m.hidden = false; document.body.style.overflow = 'hidden'; ($('input,button,a', m.querySelector('.mbody')) || $('.x', m)).focus(); }
function closeM(m) { m.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus({ preventScroll: true }); }
$$('.modal').forEach((m) => { m.addEventListener('pointerdown', (e) => { if (e.target === m) closeM(m); }); m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeM(m); }); });
document.addEventListener('keydown', (e) => { const m = $('.modal:not([hidden])'); if (!m) return; if (e.key === 'Escape') closeM(m);
  if (e.key === 'Tab') { const f = $$('input,select,textarea,button,a[href],summary', m).filter((x) => x.offsetParent); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } } });
async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch { const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove(); return ok; } }

// share link + pitch writer
let link = '';
async function makeLink() { return base() + 'view.html#' + await SB.encode(D); }
$('#share').addEventListener('click', async () => {
  link = await makeLink(); $('#shl').value = link; $('#sho').href = link;
  $('#shw').href = 'https://wa.me/?text=' + encodeURIComponent((D.name || 'Your business') + ' – website preview: ' + link);
  $('#shs').textContent = D.logo || D.cover ? 'Photos aren’t included in links. They’re in the download.' : '';
  $('#pme').value = store.get('me', OWNER.firstName || ''); pitch(); openM('shm');
});
$('#shc').addEventListener('click', async () => { $('#shs').textContent = (await copy(link)) ? 'Copied.' : 'Select the link and copy it.'; });
$('#ppr').innerHTML = PKGS.map((p, i) => `<option value="p${i}">${esc(p.name)} · ${esc(p.price)}${p.note ? ' ' + esc(p.note) : ''}</option>`).join('') + (C.localPrice ? `<option value="local">Local price · ${esc(C.localPrice)}</option>` : '');
$('#ppr').value = 'p' + (C.pitchPackage || 0);
function pitch() {
  const n = $('#pn').value.trim(), me = $('#pme').value.trim() || OWNER.firstName || 'me', bn = D.lang === 'bn', biz = D.name || (bn ? 'আপনার ব্যবসা' : 'your business');
  const v = $('#ppr').value, p = v === 'local' ? { price: C.localPrice, note: 'one-time' } : PKGS[+v.slice(1)] || PKGS[0];
  const care = PKGS.find((x) => /month/i.test(x.note || ''));
  const msg = bn
    ? [`আসসালামু আলাইকুম${n ? ' ' + n : ''},`, '', `গুগলে ${biz}-এর কোনো ওয়েবসাইট দেখলাম না, তাই আপনার জন্য একটা ফ্রি প্রিভিউ বানিয়েছি:`, link, '', 'এতে আপনার খোলার সময়, দাম, ম্যাপ আর কল/হোয়াটসঅ্যাপ বাটন আছে, মোবাইলে খুব দ্রুত চলে।', '', `পছন্দ হলে আমি এটা আপনার নিজের ডোমেইনে অনলাইনে দিয়ে দিতে পারি, মাত্র ${p.price}${care && p !== care ? `, আর চাইলে মাসে ${care.price}-এ আপডেট ও দেখাশোনা` : ''}।`, '', 'আগ্রহী হলে জানাবেন। ধন্যবাদ!', me, '', '(আগ্রহী না হলে শুধু “না” লিখবেন, আর মেসেজ দেব না।)']
    : [`Hi${n ? ' ' + n : ''},`, '', `I noticed ${biz} doesn’t have a website yet, so I made you a free preview:`, link, '', 'It has your opening hours, prices, a map and a big call/WhatsApp button, and it loads fast on phones.', '',
      `If you like it, I can put it online on your own domain for ${p.price}${p.note === 'one-time' ? '' : ' ' + (p.note || '')}${care && p !== care ? `, and keep it updated for ${care.price} a month if you want` : ''}. Happy to change anything first.`, '', 'Want me to go ahead?', '', me, OWNER.portfolio || '', '', '(Not interested? Just reply “no thanks” and I won’t message again.)'];
  $('#ptx').value = msg.join('\n'); updPitch();
}
function updPitch() {
  const ch = $('#pch').value, to = $('#pto').value.trim(), txt = $('#ptx').value, g = $('#pgo');
  $('#pto-w label').textContent = ch === 'wa' ? 'Their WhatsApp number (with country code)' : 'Their email';
  if (ch === 'wa') { g.textContent = 'Open in WhatsApp'; g.href = 'https://wa.me/' + to.replace(/\D/g, '') + '?text=' + encodeURIComponent(txt); }
  else { g.textContent = 'Open in email'; g.href = 'mailto:' + encodeURIComponent(to).replace(/%40/g, '@') + '?subject=' + encodeURIComponent('A free website preview for ' + (D.name || 'your business')) + '&body=' + encodeURIComponent(txt); }
  if (ch === 'wa') g.target = '_blank'; else g.removeAttribute('target');
}
['pn', 'pme', 'ppr', 'pch'].forEach((id) => $('#' + id).addEventListener('input', () => { if (id === 'pme') store.set('me', $('#pme').value.trim()); pitch(); }));
['pto', 'ptx'].forEach((id) => $('#' + id).addEventListener('input', updPitch));
$('#pcp').addEventListener('click', async () => { $('#pst').textContent = (await copy($('#ptx').value)) ? 'Copied.' : 'Select the text and copy it.'; });

// download
$('#dl').addEventListener('click', () => {
  const html = SB.render(D, { images: true });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = 'index.html';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  openM('dlm');
});

// hire me form
$('#pk').innerHTML = PKGS.map((p, i) => `<div class="pkc"><h3>${esc(p.name)}</h3><p class="price">${esc(p.price)}</p><p class="per">${esc(p.note || '')}</p><ul>${(p.points || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><button class="btn ${i === 0 ? 'o' : 'line'}" type="button" data-pk="${i}">Choose</button></div>`).join('');
$('#hp').innerHTML = PKGS.map((p) => `<option>${esc(p.name)} · ${esc(p.price)}${p.note ? ' ' + esc(p.note) : ''}</option>`).join('') + '<option>Not sure yet</option>';
$('#pk').addEventListener('click', (e) => { const b = e.target.closest('[data-pk]'); if (!b) return; $('#hp').selectedIndex = +b.dataset.pk; $('#hn').focus(); });
$('#goonline').addEventListener('click', () => { if (D.name && !$('#hb').value) $('#hb').value = D.name; $('#online').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => $('#hn').focus({ preventScroll: true }), 500); });
$('#hire').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, st = $('#hstat'), fd = Object.fromEntries(new FormData(f));
  if (!fd.name.trim() || !fd.contact.trim() || (/@/.test(fd.contact) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fd.contact.trim()))) { st.innerHTML = '<span style="color:var(--bad)">Add your name and a valid email or WhatsApp number.</span>'; return; }
  const att = $('#hattach').checked ? await makeLink() : '';
  const body = `Name: ${fd.name}\nContact: ${fd.contact}\nBusiness: ${fd.business}\nNeeds: ${fd.package}\n\n${fd.message}${att ? '\n\nTheir Signboard site: ' + att : ''}`;
  if (!C.web3formsKey) { location.href = `mailto:${OWNER.email || ''}?subject=${encodeURIComponent('Signboard: ' + (fd.business || fd.name))}&body=${encodeURIComponent(body)}`; st.textContent = 'Your email app should open with the message ready to send.'; return; }
  $('#hsend').disabled = true; st.textContent = 'Sending…';
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: C.web3formsKey, subject: 'Signboard: ' + (fd.package || 'website') + ' for ' + (fd.business || fd.name), from_name: 'Signboard', botcheck: fd.botcheck || '', message: body, name: fd.name, email: /@/.test(fd.contact) ? fd.contact.trim() : undefined }) });
    const j = await r.json().catch(() => ({})); if (!r.ok || j.success === false) throw new Error();
    st.innerHTML = '<span style="color:var(--ok)">Thanks! I’ll get back to you within a day.</span>'; f.reset(); $('#hattach').checked = true;
  } catch { st.innerHTML = `<span style="color:var(--bad)">Couldn’t send. Email <a href="mailto:${esc(OWNER.email)}">${esc(OWNER.email)}</a> instead.</span>`; }
  finally { $('#hsend').disabled = false; }
});

// footer link + ads
if (OWNER.portfolio) { const a = $('#ownerlink'); a.href = OWNER.portfolio; a.textContent = OWNER.name || a.textContent; }
if (C.adsenseClient) {
  const ad = $('#ad'); ad.hidden = false; ad.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${esc(C.adsenseClient)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
  const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous'; s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(C.adsenseClient); document.head.append(s);
  try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
}

// startup: load #edit= / #online= links, otherwise the saved draft
// pasting a link into an open tab only changes the hash, so reload
addEventListener('hashchange', () => { if (/^#(edit|online)=/.test(location.hash)) location.reload(); });
(async () => {
  const h = location.hash.match(/^#(edit|online)=(.+)$/);
  if (h) {
    let ok = true;
    try { D = await SB.decode(h[2]); store.set('draft', D); } catch { ok = false; }
    history.replaceState(null, '', location.pathname + location.search);
    fill(); paint();
    if (!ok) alertSoft('That link looks broken, so your saved draft is shown instead.');
    if (h[1] === 'online') { if (D.name) $('#hb').value = D.name; setTimeout(() => $('#online').scrollIntoView(), 50); }
    else setTimeout(() => $('#build').scrollIntoView(), 50);
    return;
  }
  fill(); paint();
})();
})();
