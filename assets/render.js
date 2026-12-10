// site generator. takes the form data and returns a full one-page website
// used by the builder (preview + download) and view.html
(function () {
'use strict';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const http = (u) => /^https?:\/\/[^\s<>"]+$/i.test(String(u || '').trim()) ? String(u).trim() : '';
const digits = (s) => String(s || '').replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const str = (v, max) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '').slice(0, max);
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const cut = s.slice(0, n - 1); return (cut.slice(0, cut.lastIndexOf(' ')) || cut).replace(/[\s,.;:–-]+$/, '') + '…'; };
// escape < so text can't close the <script> tag
const jsonScript = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

// icons, 24px stroke
const ICON = {
  food: '<path d="M4 8h12v5a6 6 0 0 1-6 6h0a6 6 0 0 1-6-6V8zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 2.5v3M12 2.5v3"/>',
  salon: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.3 8.3 20 20M8.3 15.7 20 4"/>',
  clinic: '<path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5z"/>',
  trades: '<path d="M14.7 6.3a4 4 0 0 0-5.3 5.3L3.5 17.5l3 3 5.9-5.9a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.3-.7-.7-2.3z"/>',
  shop: '<path d="M5 8h14l-1.2 13H6.2zM9 8V7a3 3 0 0 1 6 0v1"/>',
  tutor: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6"/>',
  photo: '<path d="M4 7.5h3.5L9.5 4.5h5l2 3H20v12H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
  fitness: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  other: '<path d="M12 3l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.6l-5.7 2.9 1.1-6.3-4.6-4.5 6.4-.9z"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>',
  wa: '<path d="M3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 8 19.3zM9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .9a5 5 0 0 1-2.8-2.8l.9-1-1-2z"/>',
  mail: '<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
  ig: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/>',
};
const svg = (k, cls) => `<svg class="${cls || 'ic'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ICON.other}</svg>`;

// business types with starter text
const TYPES = {
  food: { label: 'Restaurant or café', accent: '#d9481f', theme: 'warm', cta: 'call', menu: true,
    tagline: 'Fresh food, made to order', about: 'A neighbourhood kitchen serving home-style dishes made fresh every day. Eat in, take away, or call ahead and we’ll have it ready.',
    services: [['Signature breakfast', '$8', 'Eggs your way, toast, sausage and coffee'], ['Lunch special', '$10', 'Changes daily, ask what’s cooking'], ['Family platter', '$28', 'Feeds 4, with two sides']],
    highlights: ['Cooked fresh, every order', 'Takeaway ready in 15 minutes', 'Seating for groups'], hours: [['08:00', '21:00'], ['08:00', '21:00'], ['08:00', '21:00'], ['08:00', '21:00'], ['08:00', '22:00'], ['09:00', '22:00'], ['09:00', '20:00']] },
  salon: { label: 'Salon or barber', accent: '#b0367a', theme: 'elegant', cta: 'whatsapp',
    tagline: 'Look sharp, feel great', about: 'Cuts, colour and grooming by experienced stylists in a relaxed space. Walk-ins welcome, or message us to book a time.',
    services: [['Haircut', '$15', 'Wash, cut and style'], ['Beard trim', '$8', 'Shape and hot towel'], ['Colour', 'from $40', 'Full colour or highlights']],
    highlights: ['Experienced stylists', 'Easy booking on WhatsApp', 'Clean, relaxed space'], hours: [['10:00', '20:00'], ['10:00', '20:00'], ['10:00', '20:00'], ['10:00', '20:00'], ['10:00', '21:00'], ['09:00', '21:00'], null] },
  clinic: { label: 'Clinic or dentist', accent: '#0f7c80', theme: 'fresh', cta: 'call',
    tagline: 'Gentle care for the whole family', about: 'Friendly, modern care with short waiting times. New patients are always welcome. Call us to book an appointment.',
    services: [['Check-up', '$40', 'Exam and advice'], ['Cleaning', '$60', 'Scale and polish'], ['Emergency visit', 'Call us', 'Same-day appointments when possible']],
    highlights: ['Short waiting times', 'Same-day emergency slots', 'Clear prices, no surprises'], hours: [['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '17:00'], ['10:00', '14:00'], null] },
  trades: { label: 'Plumber, electrician or repairs', accent: '#1f5fd6', theme: 'bold', cta: 'call',
    tagline: 'Fast, reliable repairs near you', about: 'Licensed and insured, with honest quotes before any work starts. Call now and we’ll usually be there the same day.',
    services: [['Call-out & diagnosis', '$50', 'Find the problem, fixed quote to repair'], ['Emergency repairs', 'Call us', 'Leaks, outages and urgent jobs'], ['Installations', 'Free quote', 'New fittings, upgrades and more']],
    highlights: ['Same-day visits', 'Quote before we start', 'Work guaranteed'], hours: [['07:00', '19:00'], ['07:00', '19:00'], ['07:00', '19:00'], ['07:00', '19:00'], ['07:00', '19:00'], ['08:00', '16:00'], null] },
  shop: { label: 'Shop or store', accent: '#2a7d3f', theme: 'fresh', cta: 'whatsapp',
    tagline: 'Quality goods at fair prices', about: 'A local shop with a hand-picked range and friendly service. Message us to check stock or arrange delivery.',
    services: [['New arrivals', 'Weekly', 'Fresh stock every week'], ['Home delivery', 'Ask us', 'Order on WhatsApp'], ['Gift wrapping', 'Free', 'With any purchase']],
    highlights: ['Friendly, local service', 'Order on WhatsApp', 'Delivery available'], hours: [['10:00', '20:00'], ['10:00', '20:00'], ['10:00', '20:00'], ['10:00', '20:00'], ['10:00', '20:00'], ['10:00', '21:00'], ['12:00', '18:00']] },
  tutor: { label: 'Tutor or coaching centre', accent: '#6b3fd6', theme: 'fresh', cta: 'whatsapp',
    tagline: 'Better grades, more confidence', about: 'Small classes and one-to-one lessons with experienced teachers. Message us to book a free first session.',
    services: [['One-to-one lesson', '$15/hr', 'Any subject, any level'], ['Group class', '$40/month', 'Up to 8 students'], ['Exam preparation', 'Ask us', 'Mock tests and revision']],
    highlights: ['Small class sizes', 'Free first session', 'Progress reports for parents'], hours: [['15:00', '21:00'], ['15:00', '21:00'], ['15:00', '21:00'], ['15:00', '21:00'], ['15:00', '21:00'], ['10:00', '18:00'], null] },
  photo: { label: 'Photographer or studio', accent: '#222222', theme: 'night', cta: 'whatsapp',
    tagline: 'Photos you’ll keep forever', about: 'Weddings, portraits, products and events, shot with care and delivered fast. Message us with your date for a quote.',
    services: [['Portrait session', '$80', '1 hour, 20 edited photos'], ['Event coverage', 'from $250', 'Weddings, parties and corporate'], ['Product photos', 'from $5/photo', 'Clean shots for your online shop']],
    highlights: ['Edited photos in 7 days', 'Studio or on location', 'Clear packages'], hours: [['10:00', '19:00'], ['10:00', '19:00'], ['10:00', '19:00'], ['10:00', '19:00'], ['10:00', '19:00'], ['09:00', '20:00'], ['09:00', '20:00']] },
  fitness: { label: 'Gym or fitness', accent: '#e0322b', theme: 'bold', cta: 'whatsapp',
    tagline: 'Get stronger, every week', about: 'Modern equipment, friendly coaches and classes for every level. Message us for a free trial day.',
    services: [['Monthly membership', '$30', 'Unlimited gym access'], ['Personal training', '$20/session', 'Your own plan and coach'], ['Group classes', 'Included', 'HIIT, yoga and strength']],
    highlights: ['Free trial day', 'Coaches on the floor', 'Open early and late'], hours: [['06:00', '22:00'], ['06:00', '22:00'], ['06:00', '22:00'], ['06:00', '22:00'], ['06:00', '22:00'], ['08:00', '20:00'], ['08:00', '18:00']] },
  other: { label: 'Other business', accent: '#1f5fd6', theme: 'fresh', cta: 'call',
    tagline: 'Friendly, reliable, local', about: 'Tell people in two or three sentences what you do, who it’s for and why they should choose you.',
    services: [['Main service', '$', 'One line about it'], ['Second service', '$', 'One line about it'], ['Third service', '$', 'One line about it']],
    highlights: ['What makes you different', 'A promise you keep', 'Why customers come back'], hours: [['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], null, null] },
};

// themes
const BN = "'Hind Siliguri',";
const THEMES = {
  fresh: { label: 'Fresh', fonts: 'Plus+Jakarta+Sans:wght@400;600;800', head: "'Plus Jakarta Sans'", body: "'Plus Jakarta Sans'", bg: '#ffffff', surf: '#f4f6f5', ink: '#13201c', muted: '#5a6965', line: '#e3e8e6', r: '18px', hw: 800, up: false, dark: false },
  bold: { label: 'Bold', fonts: 'Archivo:wdth,wght@75..100,400..900', head: "'Archivo'", body: "'Archivo'", bg: '#ffffff', surf: '#f3f3f1', ink: '#111111', muted: '#55524d', line: '#e2e0dc', r: '6px', hw: 900, up: true, dark: false, stretch: '78%' },
  warm: { label: 'Warm', fonts: 'DM+Serif+Display&family=Inter:wght@400;600;700', head: "'DM Serif Display'", body: "'Inter'", bg: '#fbf6ef', surf: '#ffffff', ink: '#2b1d14', muted: '#6e5d50', line: '#eadfd2', r: '14px', hw: 400, up: false, dark: false },
  elegant: { label: 'Elegant', fonts: 'Playfair+Display:wght@500;700&family=Inter:wght@400;600', head: "'Playfair Display'", body: "'Inter'", bg: '#f7f6f4', surf: '#ffffff', ink: '#141414', muted: '#5f5f5f', line: '#dedbd6', r: '2px', hw: 500, up: false, dark: false },
  night: { label: 'Night', fonts: 'Sora:wght@400;600;700', head: "'Sora'", body: "'Sora'", bg: '#0f1115', surf: '#181b22', ink: '#f2f3f5', muted: '#a4abb8', line: '#262a33', r: '16px', hw: 700, up: false, dark: true },
};

// labels (en / bn)
const L = {
  en: { services: 'Services & prices', menu: 'Menu & prices', why: 'Why choose us', reviews: 'What customers say', hours: 'Opening hours', find: 'Find us', faq: 'Questions', call: 'Call', wa: 'WhatsApp', mail: 'Email', dir: 'Directions', open: 'Open now', closed: 'Closed now', until: 'until', opens: 'Opens', today: 'today', closedDay: 'Closed', contact: 'Contact', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], short: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], callUs: 'Call us', msgUs: 'Message us on WhatsApp', mailUs: 'Email us', hi: 'Hi! I found you online and have a question.' },
  bn: { services: 'সেবা ও মূল্য', menu: 'মেনু ও মূল্য', why: 'কেন আমাদের বেছে নেবেন', reviews: 'গ্রাহকদের কথা', hours: 'খোলার সময়', find: 'আমাদের ঠিকানা', faq: 'প্রশ্ন ও উত্তর', call: 'কল', wa: 'হোয়াটসঅ্যাপ', mail: 'ইমেইল', dir: 'পথনির্দেশ', open: 'এখন খোলা', closed: 'এখন বন্ধ', until: 'পর্যন্ত', opens: 'খুলবে', today: 'আজ', closedDay: 'বন্ধ', contact: 'যোগাযোগ', days: ['সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার', 'রবিবার'], short: ['সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি', 'রবি'], callUs: 'কল করুন', msgUs: 'হোয়াটসঅ্যাপে মেসেজ দিন', mailUs: 'ইমেইল করুন', hi: 'হ্যালো! আপনাদের অনলাইনে পেয়েছি, একটা প্রশ্ন ছিল।' },
};

function lum(hex) { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
const onColor = (hex) => (lum(hex) > .36 ? '#111111' : '#ffffff');
const safeHex = (h) => (/^#[0-9a-f]{6}$/i.test(h || '') ? h : '#1f5fd6');
const bnNum = (s) => String(s).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[x]);
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const IMG = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/;
const fmt12 = (t, lang) => { if (!t) return ''; const [h, m] = t.split(':').map(Number); if (lang === 'bn') return bnNum(t); const ap = h >= 12 ? 'pm' : 'am', hh = h % 12 || 12; return hh + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + ap; };

function defaults(type) {
  if (!own(TYPES, type)) type = 'other';
  const t = TYPES[type];
  return { v: 1, type, lang: 'en', theme: t.theme, accent: t.accent, name: '', tagline: t.tagline, about: t.about, city: '', phone: '', whatsapp: '', email: '', address: '', mapUrl: '', domain: '', cta: t.cta,
    services: t.services.map(([n, p, d]) => ({ n, p, d })), highlights: t.highlights.slice(), reviews: [], faq: [], hours: t.hours.map((x) => (x ? x.slice() : null)), facebook: '', instagram: '' };
}

// links can be edited by anyone, so rebuild the data field by field and drop anything weird
const TEXT = { name: 60, tagline: 80, about: 600, city: 60, phone: 40, whatsapp: 40, email: 120, address: 160, mapUrl: 800, domain: 120, facebook: 300, instagram: 300 };
function clean(src) {
  const s = src && typeof src === 'object' ? src : {};
  const d = defaults(s.type);
  Object.keys(TEXT).forEach((k) => { if (k in s) d[k] = str(s[k], TEXT[k]); });
  if (own(L, s.lang)) d.lang = s.lang;
  if (own(THEMES, s.theme)) d.theme = s.theme;
  if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) d.accent = s.accent;
  if (['call', 'whatsapp', 'email'].includes(s.cta)) d.cta = s.cta;
  const list = (v, max, fn) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object').slice(0, max).map(fn) : null);
  d.services = list(s.services, 12, (x) => ({ n: str(x.n, 120), p: str(x.p, 30), d: str(x.d, 300) })) || d.services;
  d.reviews = list(s.reviews, 6, (x) => ({ q: str(x.q, 280), a: str(x.a, 60) })) || d.reviews;
  d.faq = list(s.faq, 8, (x) => ({ q: str(x.q, 120), a: str(x.a, 300) })) || d.faq;
  if (Array.isArray(s.highlights)) d.highlights = s.highlights.slice(0, 3).map((x) => str(x, 70));
  if (Array.isArray(s.hours)) d.hours = [0, 1, 2, 3, 4, 5, 6].map((i) => { const h = s.hours[i]; return Array.isArray(h) && TIME.test(h[0]) && TIME.test(h[1]) ? [h[0], h[1]] : null; });
  ['logo', 'cover'].forEach((k) => { if (typeof s[k] === 'string' && IMG.test(s[k])) d[k] = s[k]; });
  return d;
}

// the website
function render(input, opt) {
  opt = opt || {};
  const d = clean(input);
  const T = THEMES[d.theme], tp = TYPES[d.type], l = L[d.lang], bn = d.lang === 'bn';
  const acc = safeHex(d.accent), onAcc = onColor(acc);
  const name = d.name || (bn ? 'আপনার ব্যবসার নাম' : 'Your Business Name');
  const phone = digits(d.phone), wa = digits(d.whatsapp || d.phone).replace(/^\+/, '');
  const telHref = phone ? 'tel:' + phone : '', waHref = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(l.hi)}` : '', mailHref = d.email ? 'mailto:' + d.email : '';
  const dirHref = http(d.mapUrl) || (d.address ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(d.address) : '');
  const ctas = { call: telHref && [telHref, l.callUs, 'phone'], whatsapp: waHref && [waHref, l.msgUs, 'wa'], email: mailHref && [mailHref, l.mailUs, 'mail'] };
  const main = ctas[d.cta] || ctas.call || ctas.whatsapp || ctas.email || null;
  const services = (d.services || []).filter((s) => s.n);
  const hl = (d.highlights || []).filter(Boolean);
  const reviews = (d.reviews || []).filter((r) => r.q);
  const faq = (d.faq || []).filter((f) => f.q && f.a);
  const hours = d.hours || [];
  const hasHours = hours.some(Boolean);
  const title = `${name}${d.tagline ? ' – ' + d.tagline : ''}${d.city ? (bn ? ', ' : ' in ') + d.city : ''}`;
  const desc = clip(d.about || d.tagline || name + (d.city ? ', ' + d.city : ''), 158);
  const fb = http(d.facebook), ig = http(d.instagram), dock = !!(telHref || waHref || dirHref);
  const site = http(d.domain ? (/^https?:/.test(d.domain) ? d.domain : 'https://' + d.domain) : '');
  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const ld = { '@context': 'https://schema.org', '@type': ({ food: 'Restaurant', salon: 'HairSalon', clinic: 'MedicalClinic', trades: 'HomeAndConstructionBusiness', shop: 'Store', tutor: ['EducationalOrganization', 'LocalBusiness'], photo: 'ProfessionalService', fitness: 'HealthClub' })[d.type] || 'LocalBusiness',
    name, slogan: d.tagline || undefined, description: d.about || undefined, telephone: phone || undefined, email: d.email || undefined, url: site || undefined,
    address: d.address ? { '@type': 'PostalAddress', streetAddress: d.address, addressLocality: d.city || undefined } : undefined,
    areaServed: d.city || undefined,
    openingHoursSpecification: hasHours ? hours.map((h, i) => h && { '@type': 'OpeningHoursSpecification', dayOfWeek: 'https://schema.org/' + dayNames[i], opens: h[0], closes: h[1] }).filter(Boolean) : undefined,
    hasOfferCatalog: services.length ? { '@type': 'OfferCatalog', name: tp.menu ? l.menu : l.services, itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.n, description: s.d || undefined } })) } : undefined,
    sameAs: [fb, ig].filter(Boolean), hasMap: http(d.mapUrl) || undefined };
  if (!ld.sameAs.length) delete ld.sameAs;
  const fontsHref = `https://fonts.googleapis.com/css2?family=${T.fonts}${bn ? '&family=Hind+Siliguri:wght@400;600;700' : ''}&display=swap`;
  const cover = opt.images !== false && d.cover ? d.cover : '';
  const logo = opt.images !== false && d.logo ? d.logo : '';
  const btn = (c, cls) => c ? `<a class="b ${cls || ''}" href="${esc(c[0])}"${c[0].startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${svg(c[2])}<span>${esc(c[1])}</span></a>` : '';
  const sec = (id, h, body, cls) => `<section class="s ${cls || ''}" id="${id}" aria-labelledby="${id}-h"><div class="w"><h2 id="${id}-h">${esc(h)}</h2>${body}</div></section>`;
  const hoursRows = hours.map((h, i) => `<tr data-d="${i}"><th>${esc(l.days[i])}</th><td>${h ? esc(fmt12(h[0], d.lang)) + ' – ' + esc(fmt12(h[1], d.lang)) : esc(l.closedDay)}</td></tr>`).join('');
  const mapQ = d.address ? encodeURIComponent(d.address + (d.city && !d.address.includes(d.city) ? ', ' + d.city : '')) : '';
  const badge = opt.badge ? `<div class="sbb"><span>${esc(opt.badge.text)}</span>${opt.badge.links.map((x, i) => `<a class="${i ? '' : 'e'}" href="${esc(x[1])}">${esc(x[0])}</a>`).join('')}</div>` : '';

  const css = `
:root{--bg:${T.bg};--surf:${T.surf};--ink:${T.ink};--mu:${T.muted};--line:${T.line};--a:${acc};--on:${onAcc};--r:${T.r};--hf:${bn ? BN : ''}${T.head},system-ui,sans-serif;--bf:${bn ? BN : ''}${T.body},system-ui,sans-serif;color-scheme:${T.dark ? 'dark' : 'light'}}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16.5px/1.6 var(--bf);overflow-x:clip;padding-bottom:${dock ? '76px' : '0'}}
a{color:inherit}img{max-width:100%;display:block}
.w{width:min(1120px,100%);margin:0 auto;padding:0 max(5vw,18px)}
h1,h2,h3{font-family:var(--hf);font-weight:${T.hw};line-height:1.05;letter-spacing:${T.up ? '0' : '-.02em'};margin:0;text-wrap:balance;${T.up ? 'text-transform:uppercase;font-stretch:' + T.stretch + ';' : ''}}
h2{font-size:clamp(28px,4.4vw,44px);margin-bottom:28px}
h3{font-size:20px;${T.up ? 'font-stretch:100%;text-transform:none;font-weight:700;' : ''}}
.ic{width:20px;height:20px;flex:none}
.b{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 24px;border-radius:${T.r === '2px' ? '2px' : '999px'};background:var(--a);color:var(--on);font-weight:700;text-decoration:none;transition:transform .15s,filter .15s}
.b:hover{filter:brightness(1.08)}.b:active{transform:translateY(1px)}
.b.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 2px currentColor}
.top{position:sticky;top:0;z-index:10;background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.top .w{display:flex;align-items:center;gap:14px;min-height:66px}
.brand{display:flex;align-items:center;gap:12px;font:${T.hw} 20px/1.1 var(--hf);text-decoration:none;${T.up ? 'text-transform:uppercase;font-stretch:' + T.stretch + ';' : ''}}
.brand .em{display:grid;place-items:center;width:40px;height:40px;border-radius:${T.r === '2px' ? '2px' : '12px'};background:var(--a);color:var(--on);flex:none;overflow:hidden}
.brand .em img{width:100%;height:100%;object-fit:cover}
.top .b{margin-left:auto;min-height:44px;padding:0 18px;font-size:15px}
.hero{position:relative;overflow:hidden;${d.theme === 'bold' ? 'background:var(--a);color:var(--on);' : ''}}
.hero .w{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(28px,5vw,64px);align-items:center;padding-top:clamp(44px,8vw,96px);padding-bottom:clamp(44px,8vw,96px)}
.hero h1{font-size:clamp(40px,7vw,${T.up ? '92px' : '72px'})}
.hero .lead{font-size:clamp(17px,1.7vw,20px);margin:20px 0 30px;max-width:46ch;${d.theme === 'bold' ? 'opacity:.92' : 'color:var(--mu)'}}
.hero .row{display:flex;flex-wrap:wrap;gap:12px}
${d.theme === 'bold' ? '.hero .b{background:var(--on);color:var(--a)}.hero .b.ghost{background:transparent;color:var(--on)}' : ''}
.status{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:14px;margin-bottom:18px;padding:6px 12px;border-radius:99px;background:${d.theme === 'bold' ? 'rgba(255,255,255,.16)' : 'var(--surf)'}}
.status i{width:9px;height:9px;border-radius:50%;background:#9aa0a6}.status.on i{background:#22a559;box-shadow:0 0 0 4px rgba(34,165,89,.2)}.status.off i{background:#d93a2b}
.art{position:relative;aspect-ratio:1/1.05;border-radius:${T.r === '2px' ? '2px' : 'calc(var(--r) * 1.6)'};overflow:hidden;background:${d.theme === 'bold' ? 'rgba(0,0,0,.18)' : 'var(--a)'};color:var(--on);box-shadow:0 30px 60px -30px rgba(0,0,0,.45)}
.art.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.art .pat{position:absolute;inset:-10%;opacity:.13;transform:rotate(-12deg)}
.art .big{position:absolute;left:50%;top:44%;width:46%;height:46%;transform:translate(-50%,-50%);stroke-width:1.2}
.art .card{position:absolute;left:7%;right:7%;bottom:7%;background:var(--bg);color:var(--ink);border-radius:var(--r);padding:16px 18px;display:grid;gap:6px;box-shadow:0 12px 30px rgba(0,0,0,.18);font-size:15px}
.art .card div{display:flex;gap:10px;align-items:center}.art .card .ic{color:var(--a)}
.s{padding:clamp(56px,8vw,104px) 0}
.s.alt{background:var(--surf)}
.svc{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.svc article{background:var(--bg);border:1px solid var(--line);border-radius:var(--r);padding:22px 24px;display:flex;flex-direction:column;gap:6px}
.s.alt .svc article{background:var(--surf)}
.svc .pr{display:flex;justify-content:space-between;gap:14px;align-items:baseline}
.svc .pr b{font:700 19px var(--bf);color:var(--a);white-space:nowrap;${T.dark ? 'filter:brightness(1.35);' : ''}}
.svc p{margin:0;color:var(--mu)}
.hl{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.hl div{display:flex;gap:14px;align-items:flex-start;font-weight:600;font-size:18px;line-height:1.35}
.hl .ic{width:34px;height:34px;padding:7px;border-radius:50%;background:var(--a);color:var(--on)}
.rv{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
.rv figure{margin:0;padding:24px;border-radius:var(--r);background:var(--bg);border:1px solid var(--line)}
.rv blockquote{margin:0 0 12px;font-size:18px;line-height:1.5}.rv figcaption{color:var(--mu);font-weight:600}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:clamp(24px,4vw,48px);align-items:start}
table{width:100%;border-collapse:collapse;font-size:16px}
th,td{padding:12px 0;border-bottom:1px solid var(--line);text-align:left;font-weight:500}td{text-align:right;white-space:nowrap}
tr.today th,tr.today td{font-weight:800;color:var(--a);${T.dark ? 'filter:brightness(1.35);' : ''}}
.contact{display:grid;gap:12px;margin-top:24px}
.contact a,.contact p{display:flex;gap:12px;align-items:center;margin:0;text-decoration:none;font-weight:600;overflow-wrap:anywhere}
.contact .ic{color:var(--a)}
.map{width:100%;aspect-ratio:4/3;border:0;border-radius:var(--r);background:var(--surf)}
details{border-bottom:1px solid var(--line)}summary{cursor:pointer;font-weight:700;font-size:18px;padding:16px 0}details p{margin:0 0 18px;color:var(--mu)}
.foot{padding:36px 0;border-top:1px solid var(--line);color:var(--mu);font-size:14px}
.foot .w{display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between;align-items:center}
.soc{display:flex;gap:10px}.soc a{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--surf)}
.dock{position:fixed;left:0;right:0;bottom:0;z-index:20;display:flex;gap:8px;padding:10px max(12px,env(safe-area-inset-left)) calc(10px + env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--line);box-shadow:0 -8px 24px rgba(0,0,0,.08)}
.dock a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;border-radius:12px;text-decoration:none;font-size:13px;font-weight:700;background:var(--surf)}
.dock a.m{background:var(--a);color:var(--on)}
.sbb{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:center;padding:8px 12px;background:#111;color:#fff;font:600 13px/1.3 system-ui,sans-serif;text-align:center}
.sbb a{background:#ff5a1f;color:#fff;padding:7px 14px;border-radius:99px;text-decoration:none}.sbb a.e{background:rgba(255,255,255,.16)}
@media(min-width:900px){.dock{display:none}body{padding-bottom:0}}
@media(max-width:820px){.hero .w,.two{grid-template-columns:1fr}.art{aspect-ratio:4/3}.top .b span{display:none}.top .b{padding:0 14px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}`;

  const parts = [];
  if (services.length) parts.push(['services', tp.menu ? l.menu : l.services, `<div class="svc">${services.map((s) => `<article><div class="pr"><h3>${esc(s.n)}</h3>${s.p ? `<b>${esc(s.p)}</b>` : ''}</div>${s.d ? `<p>${esc(s.d)}</p>` : ''}</article>`).join('')}</div>`]);
  if (hl.length) parts.push(['why', l.why, `<div class="hl">${hl.map((h) => `<div>${svg('check')}<span>${esc(h)}</span></div>`).join('')}</div>`]);
  if (reviews.length) parts.push(['reviews', l.reviews, `<div class="rv">${reviews.map((r) => `<figure><blockquote>“${esc(r.q)}”</blockquote>${r.a ? `<figcaption>${esc(r.a)}</figcaption>` : ''}</figure>`).join('')}</div>`]);
  if (hasHours || d.address || phone || d.email) parts.push(['find', l.find, `<div class="two"><div>${hasHours ? `<table aria-label="${esc(l.hours)}"><tbody>${hoursRows}</tbody></table>` : ''}
  <div class="contact">${phone ? `<a href="${esc(telHref)}">${svg('phone')}${esc(d.phone)}</a>` : ''}${waHref ? `<a href="${esc(waHref)}" target="_blank" rel="noopener">${svg('wa')}${esc(l.wa)}</a>` : ''}${d.email ? `<a href="${esc(mailHref)}">${svg('mail')}${esc(d.email)}</a>` : ''}${d.address ? `<p>${svg('pin')}${esc(d.address)}${d.city && !d.address.includes(d.city) ? ', ' + esc(d.city) : ''}</p>` : ''}${dirHref ? `<a href="${esc(dirHref)}" target="_blank" rel="noopener">${svg('pin')}${esc(l.dir)} →</a>` : ''}</div></div>
  ${mapQ && opt.map !== false ? `<iframe class="map" title="${esc(l.find)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${mapQ}&amp;output=embed"></iframe>` : ''}</div>`]);
  if (faq.length) parts.push(['faq', l.faq, faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')]);
  const sections = parts.map((p, i) => sec(p[0], p[1], p[2], i % 2 ? 'alt' : '')).join('\n');

  const patId = 'p' + d.type;
  const art = cover
    ? `<div class="art ph"><img src="${cover}" alt="${esc(name)}"></div>`
    : `<div class="art" aria-hidden="true"><svg class="pat" width="120%" height="120%"><defs><pattern id="${patId}" width="64" height="64" patternUnits="userSpaceOnUse"><g transform="translate(8 8) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ICON[d.type] || ICON.other}</g></pattern></defs><rect width="100%" height="100%" fill="url(#${patId})"/></svg>${svg(d.type, 'big')}
      ${hasHours || phone || d.address ? `<div class="card">${hasHours ? `<div>${svg('clock')}<span id="sb-today"></span></div>` : ''}${phone ? `<div>${svg('phone')}<span>${esc(d.phone)}</span></div>` : ''}${d.address ? `<div>${svg('pin')}<span>${esc(d.address)}</span></div>` : ''}</div>` : ''}</div>`;

  const body = `${badge}
<header class="top"><div class="w"><a class="brand" href="#"><span class="em">${logo ? `<img src="${logo}" alt="">` : svg(d.type)}</span>${esc(name)}</a>${main ? btn(main) : ''}</div></header>
<main>
<section class="hero"><div class="w"><div>
  ${hasHours ? '<p class="status" id="sb-status"><i></i><span></span></p>' : ''}
  <h1>${esc(d.tagline || name)}</h1>
  <p class="lead">${esc(d.about)}</p>
  <div class="row">${main ? btn(main) : ''}${dirHref ? btn([dirHref, l.dir, 'pin'], 'ghost') : ''}</div>
</div>${art}</div></section>
${sections}
</main>
<footer class="foot"><div class="w"><span>© ${new Date().getFullYear()} ${esc(name)}${d.city ? ' · ' + esc(d.city) : ''}</span>
${fb || ig ? `<span class="soc">${fb ? `<a href="${esc(fb)}" target="_blank" rel="noopener" aria-label="Facebook">${svg('fb')}</a>` : ''}${ig ? `<a href="${esc(ig)}" target="_blank" rel="noopener" aria-label="Instagram">${svg('ig')}</a>` : ''}</span>` : ''}</div></footer>
${dock ? `<nav class="dock" aria-label="${esc(l.contact)}">${telHref ? `<a class="${d.cta === 'call' || !waHref ? 'm' : ''}" href="${esc(telHref)}">${svg('phone')}${esc(l.call)}</a>` : ''}${waHref ? `<a class="${d.cta === 'whatsapp' || !telHref ? 'm' : ''}" href="${esc(waHref)}" target="_blank" rel="noopener">${svg('wa')}${esc(l.wa)}</a>` : ''}${dirHref ? `<a href="${esc(dirHref)}" target="_blank" rel="noopener">${svg('pin')}${esc(l.dir)}</a>` : ''}</nav>` : ''}
${hasHours ? `<script>(function(){var H=${jsonScript(hours)},L=${jsonScript({ open: l.open, closed: l.closed, until: l.until, opens: l.opens, today: l.today, days: l.days, bn })};
function f(t){if(L.bn)return t.replace(/\\d/g,function(x){return '০১২৩৪৫৬৭৮৯'[x]});var p=t.split(':'),h=+p[0],m=+p[1];return (h%12||12)+(m?':'+(m<10?'0':'')+m:'')+(h>=12?' pm':' am')}
function toM(t){var p=t.split(':');return +p[0]*60+ +p[1]}
var n=new Date(),d=(n.getDay()+6)%7,now=n.getHours()*60+n.getMinutes(),h=H[d],y=H[(d+6)%7],end='',txt='';
if(h){var o=toM(h[0]),c=toM(h[1]);if(c<=o)c+=1440;if(now>=o&&now<c)end=h[1]}
if(!end&&y&&toM(y[1])<=toM(y[0])&&now<toM(y[1]))end=y[1];
if(end)txt=L.open+' · '+(L.bn?f(end)+' '+L.until:L.until+' '+f(end));
else{for(var i=0;i<=7;i++){var k=(d+i)%7,x=H[k];if(x&&(i>0||now<toM(x[0]))){var dd=i===0?L.today:L.days[k];txt=L.closed+' · '+(L.bn?dd+' '+f(x[0])+' '+L.opens:L.opens+' '+dd+' '+f(x[0]));break}}if(!txt)txt=L.closed}
var s=document.getElementById('sb-status');if(s){s.className='status '+(end?'on':'off');s.lastChild.textContent=txt}
var t=document.getElementById('sb-today');if(t)t.textContent=txt;
var r=document.querySelector('tr[data-d="'+d+'"]');if(r)r.className='today';})();</script>` : ''}`;

  return `<!DOCTYPE html>
<html lang="${bn ? 'bn' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${opt.noindex ? '<meta name="robots" content="noindex">' : ''}${site ? `<link rel="canonical" href="${esc(site)}">` : ''}
<meta name="theme-color" content="${acc}">
<meta property="og:type" content="website"><meta property="og:locale" content="${bn ? 'bn_BD' : 'en_US'}"><meta property="og:site_name" content="${esc(name)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${site ? `<meta property="og:url" content="${esc(site)}">` : ''}
<meta name="twitter:card" content="summary">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${acc}"/><g transform="translate(4 4)" fill="none" stroke="${onAcc}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[d.type] || ICON.other}</g></svg>`)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${fontsHref}" rel="stylesheet">
<script type="application/ld+json">${jsonScript(ld)}</script>
<style>${css}</style>
</head>
<body>
${body}
</body>
</html>`;
}

// share links: data compressed into the url
const b64u = { enc: (bytes) => { let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, dec: (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(s + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(bin, (c) => c.charCodeAt(0)); } };
function strip(d) { const o = Object.assign({}, d); delete o.logo; delete o.cover; return o; }
async function encode(d) {
  const json = new TextEncoder().encode(JSON.stringify(strip(d)));
  if (typeof CompressionStream === 'function') {
    const out = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
    return 'z' + b64u.enc(new Uint8Array(out));
  }
  return 'j' + b64u.enc(json);
}
async function decode(s) {
  const bytes = b64u.dec(s.slice(1));
  let json;
  if (s[0] === 'z') json = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  else json = new TextDecoder().decode(bytes);
  const d = clean(JSON.parse(json));
  delete d.logo; delete d.cover; // no photos in links, too long
  return d;
}

window.SB = { TYPES, THEMES, LABELS: L, render, defaults, clean, encode, decode, esc, icon: svg };
})();
