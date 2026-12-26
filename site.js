// Shared logic for the home page and chapter pages. One source of truth.

// --- theme toggle ---
(function initTheme() {
  const root = document.documentElement;
  const tbtn = document.getElementById('theme-toggle');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    if (tbtn) tbtn.textContent = t === 'dark' ? 'Light' : 'Dark';
    try { localStorage.setItem('dt-theme', t); } catch (e) {}
  }
  const start = (() => { try { return localStorage.getItem('dt-theme') || 'light'; } catch (e) { return 'light'; } })();
  setTheme(start);
  if (tbtn) tbtn.addEventListener('click', () =>
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
})();

// --- scroll reveal (shared spring easing lives in CSS) ---
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
  });
}, { threshold: 0.12 });

function observeReveals(rootEl = document) {
  rootEl.querySelectorAll('.reveal').forEach((el) => revealIO.observe(el));
}

// --- data + video source resolution ---
async function loadData() {
  let res = await fetch('chapters.local.json', { cache: 'no-store' });
  if (!res.ok) res = await fetch('chapters.json', { cache: 'no-store' });
  return res.json();
}

function makeSrcResolver(data) {
  const base = (data.videoBase || '').replace(/\/+$/, '');
  const isUrl = (s) => /^https?:\/\//i.test(s);
  return {
    hasBase: base.length > 0 || false,
    isUrl,
    src: (s) => isUrl(s) ? s : (base ? base + '/' + s : s),
    playable: (s) => base.length > 0 || isUrl(s),
  };
}

// --- a single video figure: graph-paper panel + serif caption ---
function figureEl(item, resolver) {
  const figure = document.createElement('article');
  figure.className = 'figure reveal';
  figure.id = item.id;

  const panel = document.createElement('div');
  panel.className = 'panel';

  if (resolver.playable(item.src)) {
    const v = document.createElement('video');
    v.controls = true; v.preload = 'none'; v.playsInline = true;
    v.src = resolver.src(item.src);
    if (item.width && item.height) {
      v.width = item.width; v.height = item.height; v.style.height = 'auto';
      v.style.aspectRatio = item.width + ' / ' + item.height;
      if (item.height > item.width) { panel.style.maxWidth = 'calc(75vh * ' + item.width + ' / ' + item.height + ')'; panel.style.marginInline = 'auto'; }
    }
    // Poster: a frame grabbed a few seconds in, so each tile shows a real image
    // without downloading the whole clip. Path mirrors src under assets/posters/.
    v.poster = item.poster || ('assets/posters/' + item.src.replace(/\.[^.]+$/, '.jpg'));
    panel.appendChild(v);
  } else {
    const m = document.createElement('div');
    m.className = 'missing';
    m.textContent = 'Set videoBase to play';
    panel.appendChild(m);
  }
  figure.appendChild(panel);

  const cap = document.createElement('div');
  cap.className = 'caption';
  cap.textContent = item.title;
  figure.appendChild(cap);

  return figure;
}

// --- a walkthrough part: label · serif title · lead · embedded video ---
function walkPartEl(item, resolver, index, headingLevel = 'h2') {
  const part = document.createElement('article');
  part.className = 'walk-part reveal';
  part.id = item.id;

  const head = document.createElement('div');
  head.className = 'walk-head';

  // The part number (e.g. "1.1") reads as a quiet prefix inside the title rather
  // than a separate eyebrow, to keep the header uncluttered.
  const t = document.createElement(headingLevel);
  t.className = 'walk-title';
  if (item.label) {
    const num = document.createElement('span');
    num.className = 'walk-num';
    num.textContent = item.label;
    t.appendChild(num);
    t.appendChild(document.createTextNode(' ' + item.title));
  } else {
    t.textContent = item.title;
  }
  head.appendChild(t);

  if (item.lead) {
    const lead = document.createElement('p');
    lead.className = 'walk-lead';
    lead.textContent = item.lead;
    head.appendChild(lead);
  }
  part.appendChild(head);

  const panel = document.createElement('div');
  panel.className = 'panel';
  if (item.image) {
    const image = document.createElement('img');
    image.src = item.image;
    image.alt = item.alt;
    image.loading = 'lazy';
    image.width = item.width;
    image.height = item.height;
    image.style.cssText = 'display:block;width:100%;height:auto';
    panel.appendChild(image);
  } else if (resolver.playable(item.src)) {
    const v = document.createElement('video');
    v.controls = true; v.preload = 'none'; v.playsInline = true;
    v.src = resolver.src(item.src);
    if (item.width && item.height) {
      v.width = item.width; v.height = item.height; v.style.height = 'auto';
      v.style.aspectRatio = item.width + ' / ' + item.height;
      if (item.height > item.width) { panel.style.maxWidth = 'calc(75vh * ' + item.width + ' / ' + item.height + ')'; panel.style.marginInline = 'auto'; }
    }
    v.poster = item.poster || ('assets/posters/' + item.src.replace(/\.[^.]+$/, '.jpg'));
    panel.appendChild(v);
  } else {
    const m = document.createElement('div');
    m.className = 'missing';
    m.textContent = 'Set videoBase to play';
    panel.appendChild(m);
  }
  part.appendChild(panel);

  if (item.image) {
    const full = document.createElement('a');
    full.href = 'reference.html?id=' + encodeURIComponent(item.id);
    full.textContent = 'Open full-resolution image (zoom) ↗';
    full.className = 'back-link';
    full.target = '_blank';
    full.rel = 'noopener';
    part.appendChild(full);
  }

  if (item.publication?.url) {
    const source = document.createElement('a');
    source.href = item.publication.url; source.textContent = 'Original post ↗';
    source.className = 'back-link'; part.appendChild(source);
  }

  // Optional expandable explainer: a <details> the reader can open to see the
  // step-by-step of what the animation shows, without cluttering the walkthrough.
  if (item.details && Array.isArray(item.details.points) && item.details.points.length) {
    part.appendChild(detailsEl(item.details));
  }

  return part;
}

// An expandable "what's happening" block: a native <details> with a serif
// summary and a list of plain-English beats. Collapsed by default.
function detailsEl(details) {
  const d = document.createElement('details');
  d.className = 'walk-details';

  const s = document.createElement('summary');
  s.className = 'walk-details-summary';
  s.textContent = details.summary || 'What’s happening in this one';
  d.appendChild(s);

  const ol = document.createElement('ol');
  ol.className = 'walk-details-list';
  details.points.forEach((p) => {
    const li = document.createElement('li');
    li.textContent = p;
    ol.appendChild(li);
  });
  d.appendChild(ol);

  return d;
}

// A connective line between parts: "what you just saw → what's next".
// Reads item.bridge; renders nothing when absent so it never leaves a ghost line.
function bridgeEl(text) {
  const b = document.createElement('p');
  b.className = 'walk-bridge reveal';
  b.textContent = text;
  return b;
}

// A meta sub-section header inside a chapter: serif title + optional blurb.
// Groups consecutive parts under a named idea (e.g. "Intro", "The problem it
// solves", "Building blocks") so a long chapter has structure.
function groupHeadEl(group) {
  const head = document.createElement('div');
  head.className = 'walk-group-head reveal';
  head.id = group.id;

  const h2 = document.createElement('h2');
  h2.className = 'walk-group-title';
  h2.textContent = group.title;
  head.appendChild(h2);

  if (group.blurb) {
    const b = document.createElement('p');
    b.className = 'walk-group-blurb';
    b.textContent = group.blurb;
    head.appendChild(b);
  }
  return head;
}

// A small "contents" list at the top of a grouped chapter: one jump link per
// group. Purely navigational; rendered only when a chapter defines groups.
function chapterNavEl(groups) {
  const nav = document.createElement('nav');
  nav.className = 'chapter-nav reveal';
  nav.setAttribute('aria-label', 'Sections');

  const kicker = document.createElement('div');
  kicker.className = 'chapter-nav-kicker';
  kicker.textContent = 'Sections';
  nav.appendChild(kicker);

  const list = document.createElement('ol');
  list.className = 'chapter-nav-list';
  groups.forEach((g) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '#' + g.id;
    a.textContent = g.title;
    li.appendChild(a);
    list.appendChild(li);
  });
  nav.appendChild(list);
  return nav;
}

// Read dense diagrams without leaving the course page.
function openDiagram(item, trigger) {
  const dialog = document.createElement('dialog');
  dialog.className = 'diagram-reader';
  dialog.setAttribute('aria-label', item.title);
  const toolbar = document.createElement('div');
  toolbar.className = 'diagram-reader-toolbar';
  const title = document.createElement('strong'); title.textContent = item.title;
  const zoomOut = document.createElement('button'); zoomOut.type = 'button';
  zoomOut.textContent = '−'; zoomOut.setAttribute('aria-label', 'Zoom out');
  const zoomIn = document.createElement('button'); zoomIn.type = 'button';
  zoomIn.textContent = '+'; zoomIn.setAttribute('aria-label', 'Zoom in');
  const fit = document.createElement('button'); fit.type = 'button'; fit.textContent = 'Fit width';
  const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close';
  const viewport = document.createElement('div'); viewport.className = 'diagram-reader-viewport';
  viewport.tabIndex = 0; viewport.setAttribute('aria-label', 'Diagram; use arrow keys to scroll');
  const image = document.createElement('img');
  image.src = item.image; image.alt = item.alt; image.width = item.width; image.height = item.height;
  let scale = Math.min(.75, 1200 / item.width);
  function resize() {
    image.style.width = Math.round(item.width * scale) + 'px';
    zoomOut.disabled = scale <= .25; zoomIn.disabled = scale >= 2;
  }
  zoomIn.addEventListener('click', () => { scale = Math.min(2, scale + .25); resize(); });
  zoomOut.addEventListener('click', () => { scale = Math.max(.25, scale - .25); resize(); });
  fit.addEventListener('click', () => { image.style.width = '100%'; });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { dialog.remove(); trigger.focus(); });
  toolbar.append(title, zoomOut, zoomIn, fit, close);
  viewport.append(image); dialog.append(toolbar, viewport); document.body.append(dialog);
  resize(); dialog.showModal(); close.focus();
}

// Image groups stay in the course, with one visible diagram at a time.
function diagramCarouselEl(group, items, resolver) {
  const section = document.createElement('section');
  section.className = 'diagram-carousel';
  section.setAttribute('aria-label', group.title);
  section.setAttribute('aria-roledescription', 'carousel');
  const controls = document.createElement('div');
  controls.className = 'diagram-controls';
  const previous = document.createElement('button');
  previous.type = 'button'; previous.textContent = '← Previous';
  const next = document.createElement('button');
  next.type = 'button'; next.textContent = 'Next →';
  const count = document.createElement('span');
  count.setAttribute('aria-live', 'polite');
  controls.append(previous, count, next);
  const heading = groupHeadEl(group);
  heading.classList.remove('reveal');
  section.append(heading, controls);
  const slides = items.map((item, index) => {
    const slide = walkPartEl(item, resolver, index, 'h3');
    slide.classList.remove('reveal');
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} of ${items.length}`);
    slide.querySelector('.walk-lead')?.remove();
    const panel = slide.querySelector('.panel');
    const image = panel.querySelector('img');
    const zoom = document.createElement('button');
    zoom.type = 'button'; zoom.className = 'diagram-zoom';
    zoom.textContent = 'Enlarge diagram';
    zoom.addEventListener('click', () => openDiagram(item, zoom));
    // Zoom here rather than sending the reader to a separate viewer.
    slide.querySelector('a[href^="reference.html"]')?.replaceWith(zoom);
    section.append(slide);
    return slide;
  });
  let current = 0;
  function show(index) {
    current = index;
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    count.textContent = `${current + 1} / ${slides.length}`;
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  }
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  function followHash() {
    const index = items.findIndex(item => '#' + item.id === location.hash);
    if (index >= 0) show(index);
  }
  show(0); followHash();
  window.addEventListener('hashchange', followHash);
  return section;
}

// Link to the canonical published article; do not substitute an older draft.
function appendReadings(wrap, readings = []) {
  if (!readings.length) return;
  const section = document.createElement('section');
  section.className = 'course-readings'; section.id = 'readings';
  const title = document.createElement('h2');
  title.className = 'walk-group-title'; title.textContent = 'Reading';
  section.append(title);
  for (const reading of readings) {
    const link = document.createElement('a');
    link.href = reading.href; link.textContent = reading.title + ' ↗';
    section.append(link);
  }
  wrap.append(section);
}

// Render a chapter as an ordered, embedded walkthrough, with a bridge line
// leading into each part that has one. When the chapter defines `groups`, the
// parts are rendered under meta sub-section headers (in group order) and a
// jump-nav is placed at the top. Any item not listed in a group still renders,
// in its original order, after the grouped parts.
function walkthroughEl(chapter, resolver) {
  const wrap = document.createElement('div');
  wrap.className = 'walkthrough';

  const items = chapter.items || [];
  const groups = chapter.groups || [];

  if (!groups.length) {
    items.forEach((item, i) => {
      if (item.bridge) wrap.appendChild(bridgeEl(item.bridge));
      wrap.appendChild(walkPartEl(item, resolver, i));
    });
    appendReadings(wrap, chapter.readings);
    return wrap;
  }

  const byId = new Map(items.map((it) => [it.id, it]));
  const claimed = new Set();

  const navGroups = chapter.readings?.length ? [...groups, {id:'readings', title:'Reading'}] : groups;
  wrap.appendChild(chapterNavEl(navGroups));

  let idx = 0;
  groups.forEach((group) => {
    const groupItems = (group.items || []).map(id => byId.get(id)).filter(Boolean);
    if (groupItems.length && groupItems.every(item => item.image)) {
      groupItems.forEach(item => claimed.add(item.id));
      wrap.appendChild(diagramCarouselEl(group, groupItems, resolver));
      return;
    }
    wrap.appendChild(groupHeadEl(group));
    (group.items || []).forEach((id, i) => {
      const item = byId.get(id);
      if (!item) return;                 // unknown id in group → skip, don't break
      claimed.add(id);
      // Keep the connective bridges between parts, but skip the one on a group's
      // first part — it introduces the section, which the header already does.
      if (item.bridge && i > 0) wrap.appendChild(bridgeEl(item.bridge));
      wrap.appendChild(walkPartEl(item, resolver, idx++, 'h3'));
    });
  });

  // Safety net: any part the groups forgot still shows, in file order.
  items.forEach((item) => {
    if (claimed.has(item.id)) return;
    if (item.bridge) wrap.appendChild(bridgeEl(item.bridge));
    wrap.appendChild(walkPartEl(item, resolver, idx++, 'h3'));
  });

  appendReadings(wrap, chapter.readings);
  return wrap;
}

// A small isometric-cube glyph in the "mix" accent, tying sections to the
// design system's diagram language.
function isoGlyphSVG() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'glyph');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML =
    '<path d="M12 2 22 8v8L12 22 2 16V8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M12 2v8m0 0 10-2M12 10 2 8" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.6"/>';
  return svg;
}

// --- an inline section: number + title, optional blurb, grid of video figures ---
function sectionEl(section, resolver, num) {
  const sec = document.createElement('section');
  sec.className = 'section';
  sec.id = section.id;

  if (section.title) {
    if (num != null) {
      const eyebrow = document.createElement('div');
      eyebrow.className = 'section-num';
      eyebrow.appendChild(isoGlyphSVG());
      const label = document.createElement('span');
      label.textContent = 'Section ' + String(num).padStart(2, '0');
      eyebrow.appendChild(label);
      sec.appendChild(eyebrow);
    }
    const h2 = document.createElement('h2');
    h2.textContent = section.title;
    sec.appendChild(h2);
  }

  if (section.blurb) {
    const b = document.createElement('p');
    b.className = 'blurb';
    b.textContent = section.blurb;
    sec.appendChild(b);
  }

  const grid = document.createElement('div');
  grid.className = 'grid';
  section.items.forEach((item) => grid.appendChild(figureEl(item, resolver)));
  sec.appendChild(grid);
  return sec;
}
