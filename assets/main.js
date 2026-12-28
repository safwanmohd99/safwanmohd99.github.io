// conversion events for Google Analytics (they do nothing until GA4 is added to the pages)
const track = (name, params) => { if (typeof gtag === 'function') gtag('event', name, params); };
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  if (a.href.includes('wa.me/')) track('whatsapp_click', {link_url: a.href});
  else if (a.href.startsWith('tel:')) track('phone_click', {link_url: a.href});
  else if (a.href.startsWith('mailto:')) track('email_click', {link_url: a.href});
  else if (a.dataset.course) track('course_click', {course_id: a.dataset.course});
});

// "Share this page" buttons: phone share sheet, or copy the link
document.addEventListener('click', e => {
  const b = e.target.closest('[data-share]');
  if (!b) return;
  const url = location.href.split('#')[0];
  if (navigator.share) navigator.share({title: document.title, url}).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => { b.textContent = 'Link copied'; });
});

// if a photo is missing, remove it so the "S" monogram or plain card shows instead
document.querySelectorAll('img[data-fallback]').forEach(img => {
  if (img.complete && !img.naturalWidth) img.remove();
  else img.addEventListener('error', () => img.remove());
});

// don't let other sites show this site inside a frame (clickjacking)
if (window.top !== window.self) window.top.location = window.location.href;

// footer year
document.querySelectorAll('.yr').forEach(el => el.textContent = new Date().getFullYear());

// thin line under the header once you scroll
const header = document.querySelector('header');
const onScroll = () => header?.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, {passive: true}); onScroll();

// mobile menu
const links = document.querySelector('.links');
document.querySelector('.menu-btn')?.addEventListener('click', () => links.classList.toggle('open'));
links?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

// gentle fade-in on scroll
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold: .15}) : null;
document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

// about page cards: let the hover glow follow the cursor
if (matchMedia('(hover: hover)').matches) document.querySelectorAll('.focus').forEach(card => card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', e.clientX - r.left + 'px');
  card.style.setProperty('--y', e.clientY - r.top + 'px');
}));

// homepage photo: the cutout and result cards move a few pixels with the mouse
const hxFig = document.querySelector('.hx-fig');
if (hxFig && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  hxFig.closest('section').addEventListener('pointermove', e => {
    hxFig.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(2));
    hxFig.style.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(2));
  }, {passive: true});
}

// case study pages: mark the section you're reading in the side list
const toc = [...document.querySelectorAll('.cp-toc a')];
if (toc.length && 'IntersectionObserver' in window) {
  const mark = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) toc.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), {rootMargin: '-25% 0px -65% 0px'});
  document.querySelectorAll('.cp-sec').forEach(sec => mark.observe(sec));
}

// portfolio: filters and case study pop-up
const pfGrid = document.querySelector('.pf-grid');
if (pfGrid) {
  const cases = [...pfGrid.querySelectorAll('.cs')];
  document.querySelectorAll('.pf-filter').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.pf-filter').forEach(b => { b.classList.toggle('on', b === btn); b.setAttribute('aria-pressed', b === btn); });
    const f = btn.dataset.filter;
    cases.forEach(c => {
      c.classList.toggle('out', f !== 'all' && !c.dataset.tags.split(' ').includes(f));
      c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    });
  }));

  const dlg = document.querySelector('.cs-dialog'), dBody = dlg.querySelector('.cs-d-body');
  const openCase = cs => {
    dlg.querySelector('.cs-d-where').textContent = cs.querySelector('.cs-where').textContent;
    dlg.querySelector('h2').textContent = cs.querySelector('h3').textContent;
    const r = cs.querySelector('.cs-result');
    dlg.querySelector('.cs-d-result').innerHTML = r.innerHTML;
    dBody.innerHTML = cs.querySelector('.cs-body').innerHTML;
    dBody.querySelectorAll('.cs-tabs button').forEach(b => b.addEventListener('click', () => {
      dBody.querySelectorAll('.cs-tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
      dBody.querySelectorAll('.cs-panel').forEach(p => p.hidden = p.dataset.panel !== b.dataset.tab);
    }));
    dlg.showModal(); dlg.scrollTop = 0;
    history.replaceState(null, '', '#' + cs.id);
  };
  cases.forEach(cs => {
    const card = cs.querySelector('.cs-card');
    // cards without pop-up content link to their own page
    if (cs.querySelector('.cs-body')) card.addEventListener('click', e => { e.preventDefault(); openCase(cs); });
    if (matchMedia('(hover: hover)').matches) card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', e.clientX - r.left + 'px'); card.style.setProperty('--y', e.clientY - r.top + 'px');
    });
  });
  // brand names in the SEO section open the same pop-ups
  document.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', e => {
    const c = cases.find(x => x.id === a.dataset.open);
    if (c) { e.preventDefault(); openCase(c); }
  }));
  dlg.querySelector('.cs-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => history.replaceState(null, '', location.pathname));
  // old links like /portfolio/#vsh-hospital still work: open the pop-up, or go to the case study's own page
  const fromHash = location.hash && cases.find(c => [c.id, c.dataset.alias].includes(location.hash.slice(1)));
  if (fromHash) {
    if (fromHash.querySelector('.cs-body')) openCase(fromHash);
    else location.replace(fromHash.querySelector('.cs-card').href);
  }
}

// screenshots: tap to see them full size (portfolio pop-ups and case study pages)
if (document.querySelector('.cs-lightbox')) {
  const dlg = document.querySelector('.cs-dialog');
  const lb = document.querySelector('.cs-lightbox'), lbImg = lb.querySelector('img');
  let lastImg = null;
  const openImg = img => {
    lastImg = img; lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false;
    (dlg?.open ? dlg : document.body).appendChild(lb);
    lb.querySelector('button').focus();
  };
  const closeImg = () => { lb.hidden = true; lastImg?.focus(); };
  document.addEventListener('click', e => {
    const img = e.target.closest('.cs-gallery img, .pf-f-gallery img, .seo-shots img');
    if (img) openImg(img);
  });
  // screenshots open with Enter or Space too
  document.addEventListener('keydown', e => {
    const img = e.target.closest?.('.cs-gallery img, .pf-f-gallery img, .seo-shots img');
    if (img && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openImg(img); }
  });
  lb.addEventListener('click', closeImg);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) { e.preventDefault(); closeImg(); } });
}

// contact form: sends to email via FormSubmit without leaving the page
const form = document.getElementById('contactForm');
if (form) {
  const msg = document.getElementById('formMsg');
  const openedAt = Date.now();
  // the FormSubmit address is built here, not written in the page, so bots that read the HTML can't post straight to it
  const endpoint = ['https:', '', 'formsubmit.co', 'ajax', '1a269593e7568d51375bdcc6d6347187'].join('/');
  // simple sum puzzle; the field has no name, so the answer is never emailed
  const puzzle = document.getElementById('puzzle'), puzzleQ = document.getElementById('puzzleQ');
  let answer = 0;
  const newPuzzle = () => {
    const a = 2 + Math.floor(Math.random() * 8), b = 1 + Math.floor(Math.random() * 9);
    answer = a + b; puzzleQ.textContent = a + ' + ' + b; puzzle.value = '';
  };
  newPuzzle();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    // spam traps: bots fill the hidden field or submit within a couple of seconds of the page loading
    if (form.elements._honey.value || Date.now() - openedAt < 4000) {
      form.reset();
      msg.textContent = "Thanks! Your message has been sent. I'll get back to you soon.";
      msg.className = 'msg ok';
      return;
    }
    if (parseInt(puzzle.value.trim(), 10) !== answer) {
      msg.textContent = "That answer isn't right. Please try the new sum.";
      msg.className = 'msg err';
      newPuzzle(); puzzle.focus();
      return;
    }
    const digits = form.elements.phone.value.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      msg.textContent = 'Please enter a valid phone or WhatsApp number (at least 10 digits).';
      msg.className = 'msg err';
      form.elements.phone.focus();
      return;
    }
    // random-letter junk from bots: names with digits, one-word or very short messages
    const nm = form.elements.name.value.trim(), tx = form.elements.message.value.trim();
    if (/\d/.test(nm) || nm.length < 2 || tx.length < 12 || !/\s/.test(tx)) {
      msg.textContent = 'Please enter your real name (no numbers) and tell me a little more about what you need, in a full sentence.';
      msg.className = 'msg err';
      return;
    }
    const btn = form.querySelector('button');
    btn.disabled = true; btn.firstChild.textContent = 'Sending… ';
    msg.className = 'msg';
    try {
      const res = await fetch(endpoint, {method: 'POST', headers: {'Accept': 'application/json'}, body: new FormData(form)});
      const data = await res.json();
      if (!res.ok || data.success === 'false' || data.success === false) {
        // FormSubmit explains its own problems (e.g. "needs activation"), so show that when it gives one
        msg.textContent = (data.message ? data.message + ' ' : '') + 'You can also message me on WhatsApp: +91 79076 78846.';
        msg.className = 'msg err';
        btn.disabled = false; btn.firstChild.textContent = 'Send message ';
        return;
      }
      track('generate_lead', {form: 'contact', found_via: form.elements.found_via.value || 'not given'});
      location.href = '/thank-you/';
      return;
    } catch (err) {
      msg.textContent = 'Sorry, something went wrong. Please message me on WhatsApp or email instead.';
      msg.className = 'msg err';
    }
    btn.disabled = false; btn.firstChild.textContent = 'Send message ';
  });
}

// skill page: copy-to-clipboard buttons on the example prompts
document.querySelectorAll('.sk-copy').forEach(btn => btn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(btn.parentElement.querySelector('pre').textContent);
    btn.textContent = 'Copied';
  } catch (err) { btn.textContent = 'Select & copy'; }
  setTimeout(() => btn.textContent = 'Copy', 2000);
}));

// light / dark mode switch in the header (theme.js sets the starting mode)
const root = document.documentElement;
const setTheme = (t, save) => {
  root.setAttribute('data-theme', t);
  if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
  themeBtn?.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
};
const themeBtn = document.querySelector('header nav') && document.createElement('button');
if (themeBtn) {
  themeBtn.className = 'theme-btn';
  themeBtn.type = 'button';
  themeBtn.innerHTML = '<svg class="moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
    '<svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  document.querySelector('header nav').appendChild(themeBtn);
  themeBtn.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true));
  setTheme(root.getAttribute('data-theme') || 'light', false);
}
// follow the phone/computer setting if the visitor hasn't picked one
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', e => {
  let saved; try { saved = localStorage.getItem('theme'); } catch (err) {}
  if (!saved) setTheme(e.matches ? 'dark' : 'light', false);
});

// targeting cursor: orange corner brackets that lock onto buttons and cards (computers with a mouse only)
// and a small "+1 enquiry" pop when someone sends the form or opens WhatsApp
function popEnquiry(x, y) {
  const p = document.createElement('span');
  p.className = 'enquiry-pop';
  p.innerHTML = '+1 <em>enquiry</em>';
  p.style.left = x + 'px'; p.style.top = y + 'px';
  document.body.appendChild(p);
  setTimeout(() => p.remove(), 1350);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="wa.me/"]');
  if (a && e.clientX) popEnquiry(e.clientX, e.clientY);
});
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const LOCK = 'a.btn, .links a, .brand, a.row, a.post, .cs-card, .wk, .hx-chip, .cp-toc a, a.extra, .direct a, .seo-chips a, summary, .pf-filter, .cs-tabs button, .theme-btn, .jump a, a.link, .foot-top a, .wa-float, .pf-jump, .sk-copy, form button, .reel, .ig-follow, .crumbs a, .ck-reset, .ck-list label';
  const SKIP = 'input, textarea, select, label, dialog, .cs-lightbox';
  const box = document.createElement('div');
  box.className = 'tgt-cursor';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<i></i><i></i><i></i><i></i><b></b>';
  document.body.appendChild(box);
  let mx = -100, my = -100, x = -100, y = -100, w = 28, h = 28, target = null, running = false;
  const tick = () => {
    let tx, ty, tw, th;
    if (target && target.isConnected) {
      const r = target.getBoundingClientRect(), pad = 6;
      tx = r.left - pad; ty = r.top - pad; tw = r.width + pad * 2; th = r.height + pad * 2;
    } else { tw = 28; th = 28; tx = mx - 14; ty = my - 14; }
    x += (tx - x) * .25; y += (ty - y) * .25; w += (tw - w) * .25; h += (th - h) * .25;
    box.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    box.style.width = w.toFixed(1) + 'px'; box.style.height = h.toFixed(1) + 'px';
    // stop the loop once it has settled, so nothing runs while the mouse is still
    if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tw - w) + Math.abs(th - h) > .5) requestAnimationFrame(tick);
    else running = false;
  };
  const wake = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (x < -50) { x = mx - 14; y = my - 14; }
    const off = !!e.target.closest(SKIP) || !!document.querySelector('dialog[open]');
    root.classList.toggle('tgt-on', !off);
    target = off ? null : e.target.closest(LOCK);
    box.classList.toggle('locked', !!target);
    box.classList.toggle('link', !target && !!e.target.closest('a, button'));
    wake();
  }, {passive: true});
  addEventListener('scroll', wake, {passive: true});
  document.documentElement.addEventListener('mouseleave', () => root.classList.remove('tgt-on'));
}

// tick-off checklists (e.g. /resources/meta-ads-checklist/): count progress and remember ticks in this browser only
document.querySelectorAll('[data-checklist]').forEach(list => {
  const key = 'checklist:' + list.dataset.checklist;
  const boxes = [...list.querySelectorAll('input[type=checkbox]')];
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
  boxes.forEach((b, i) => { b.checked = saved[i] === 1; });
  const update = store => {
    const done = boxes.filter(b => b.checked).length;
    document.querySelectorAll('[data-ck-count]').forEach(el => { el.textContent = done; });
    document.querySelectorAll('[data-ck-total]').forEach(el => { el.textContent = boxes.length; });
    document.querySelectorAll('[data-ck-fill]').forEach(el => { el.style.width = (boxes.length ? done / boxes.length * 100 : 0) + '%'; });
    list.querySelectorAll('.ck-group').forEach(g => {
      const gb = [...g.querySelectorAll('input[type=checkbox]')];
      const gd = gb.filter(b => b.checked).length;
      const label = g.querySelector('.ck-done');
      if (label) label.textContent = gd === gb.length ? 'Done ✓' : gd + ' of ' + gb.length;
      g.classList.toggle('all-done', gd === gb.length);
    });
    if (store) { try { localStorage.setItem(key, JSON.stringify(boxes.map(b => b.checked ? 1 : 0))); } catch (e) {} }
  };
  list.addEventListener('change', () => update(true));
  document.querySelectorAll('[data-ck-reset]').forEach(btn => btn.addEventListener('click', () => {
    boxes.forEach(b => { b.checked = false; });
    update(true);
  }));
  update(false);
});

// workshop clips: silent loops; keep them still for people who turn off motion
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
}
