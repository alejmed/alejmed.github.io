// Scroll-linked motion for the homepage. Every value is computed from the native scroll
// position, so it plays in reverse too. Layout stays in normal flow: if this script never
// runs, all three projects are still on the page.
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v);

export function mountScrollMotion() {
  const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) =>
    root.querySelector<T>(selector)!;
  const all = <T extends HTMLElement = HTMLElement>(
    selector: string,
    root: ParentNode = document
  ) => [...root.querySelectorAll<T>(selector)];

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = $('nav');
  const hero = $('.hero');
  const intro = $('.intro');
  const studio = $('.studio');
  const sculpture = $('.object', studio);
  const work = $('.work');
  const heading = $('.work-heading');
  const choices = $('.choices');
  const buttons = all<HTMLButtonElement>('button', choices);
  const markers = all('.marker', work);
  const cards = all('.panel', work).map((panel) => ({
    panel,
    marker: markers.shift()!,
    article: $('article', panel),
    name: $('.rise', panel),
    object: $('.earnin-card img, .ledger-host, .harness', panel),
    lines: all('.activity li', panel).slice(0, 5),
    copy: all('.story > p, .story > ul', panel),
    last: '',
  }));
  const rows = all(
    '.stats > div, #experience details, #experience .edu, .skill, #contact p, #contact .actions'
  ).map((el) => ({ el, shift: 0 }));
  const sections = all('#experience, #skills, #contact');
  const titles = all('#work h2, #experience h2, #skills h2');
  const closer = $('#contact h2 .rise');

  let enabled = !reduced.matches;
  let compact = false;
  let stacked = false;
  let bar = 0;
  let pin = 0;
  let width = 0;
  let turn = -1;
  let pending = false;

  function measure() {
    width = innerWidth;
    compact = width <= 810;
    work.classList.remove('deck');
    bar = nav.offsetHeight;
    // The heading tucks one pixel under the nav so nothing shows between them.
    pin = bar - 1 + heading.offsetHeight;
    const height = Math.ceil(
      Math.max(...cards.map((c) => c.article.offsetHeight), Math.min(560, innerHeight * 0.61))
    );
    // Only pin cards that fit under the heading. Otherwise their text could never be reached.
    stacked = enabled && !compact && innerHeight - pin >= height + 20;
    work.style.setProperty('--head', bar - 1 + 'px');
    work.style.setProperty('--pin', pin + 'px');
    work.style.setProperty('--card-h', height + 'px');
    work.classList.toggle('deck', stacked);
    update();
  }

  function jump(index: number, behavior: ScrollBehavior = enabled ? 'smooth' : 'instant') {
    const offset = stacked ? pin : bar + 14;
    scrollTo({
      top: scrollY + cards[index].marker.getBoundingClientRect().top - offset,
      behavior,
    });
  }

  const near = (top: number, start: number, finish: number) =>
    enabled ? ease(clamp((start * innerHeight - top) / ((start - finish) * innerHeight))) : 1;

  function update() {
    pending = false;
    const h = innerHeight;
    // Read every position before writing any styles.
    const range = Math.max(1, document.documentElement.scrollHeight - h);
    const heroBox = hero.getBoundingClientRect();
    const tops = cards.map((c) => c.marker.getBoundingClientRect().top);
    const rowTops = rows.map(({ el, shift }) => el.getBoundingClientRect().top - shift);
    const sectionTops = sections.map((s) => s.getBoundingClientRect().top);
    const titleTops = titles.map((t) => t.parentElement!.getBoundingClientRect().top);

    nav.style.setProperty('--read', String(enabled ? clamp(scrollY / range) : 0));

    const scrolled = enabled ? clamp((bar - heroBox.top) / heroBox.height) : 0;
    if (turn !== scrolled) {
      turn = scrolled;
      studio.dispatchEvent(new CustomEvent('turn', { detail: scrolled }));
      sculpture.style.transform = `translateY(${-scrolled * 45}px) scale(${1 - scrolled * 0.14})`;
      intro.style.transform = `translateY(${scrolled * 30}px)`;
    }

    const lead = stacked ? Math.max(pin + 1, Math.min(h * 0.52, pin + 230)) : h * 0.43;
    const current = Math.max(0, tops.filter((top) => top <= lead + 1).length - 1);
    buttons.forEach((button, i) => {
      if (i === current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });

    cards.forEach((card, i) => {
      const entry = near(tops[i], 1.02, 0.61);
      const art = near(tops[i], 1.02, 0.42);
      const cover =
        stacked && i + 1 < cards.length ? ease(clamp((h - tops[i + 1]) / (h - pin))) : 0;
      const state = [entry, art, cover].join();
      if (card.last === state) return;
      card.last = state;
      const { panel, article, name, object, lines, copy } = card;
      const away = 1 - art;
      panel.style.transform = `translate3d(0, ${(1 - entry) * 35 - cover * 20}px, 0) scale(${1 - 0.052 * cover - 0.035 * (1 - entry)})`;
      panel.style.opacity = String(1 - ease(clamp((cover - 0.89) / 0.11)));
      article.style.setProperty('--shade', String(cover * 0.47));
      object.style.transform = [
        `translate3d(${away * 21}%, ${away * 63}%, 0) rotate(${away * 25}deg) scale(${1 - away * 0.22})`,
        `translateY(${away * 9}%)`,
        `translateY(${away * 26}px)`,
      ][i];
      lines.forEach((line, k) => {
        const shown = ease(clamp((art - 0.08 - 0.08 * k) / 0.5));
        line.style.transform = `translateY(${(1 - shown) * 20}px)`;
        line.style.opacity = String(shown);
      });
      name.style.transform = `translateY(${(1 - entry) * 104}%)`;
      copy.forEach((el, k) => {
        const shown = ease(clamp(entry * 1.45 - k * 0.13));
        el.style.transform = `translate3d(0, ${(1 - shown) * (18 + k * 6)}px, 0)`;
      });
    });

    rows.forEach((row, i) => {
      // Never move a row while the keyboard is inside it.
      const away = row.el.matches(':focus-within') ? 0 : 1 - near(rowTops[i], 1.01, 0.82);
      // Phone margins are too narrow to slide in from the side without cutting off text.
      const side = !compact && row.el.matches('.skill, details, .edu') ? 38 * away : 0;
      row.shift = 24 * away;
      row.el.style.transform = away ? `translate3d(${side}px, ${row.shift}px, 0)` : '';
    });
    sections.forEach((s, i) =>
      s.style.setProperty('--line', String(near(sectionTops[i], 0.99, 0.49)))
    );
    titles.forEach((title, i) => {
      title.style.transform = `translateY(${(1 - near(titleTops[i], 1, 0.76)) * 44}px)`;
    });
    // The last section may never reach its trigger on tall screens, so also finish at the end.
    const end = Math.max(near(sectionTops[2], 1, 0.68), ease(clamp(1 - (range - scrollY) / 160)));
    closer.style.transform = `translateY(${(1 - end) * 105}%)`;
  }

  function tick() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }

  function setEnabled(on: boolean) {
    enabled = on;
    measure();
  }

  // Sections move when the cards get their pinned height, so settle links like /#skills again.
  function settleHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const card = cards.findIndex((c) => c.article.id === id);
    if (card >= 0) jump(card, 'instant');
    else if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }

  choices.hidden = false;
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => jump(i));
    button.addEventListener('keydown', (event) => {
      const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
      if (!direction) return;
      event.preventDefault();
      const next = (i + direction + buttons.length) % buttons.length;
      buttons[next].focus({ preventScroll: true });
      jump(next);
    });
  });
  work.addEventListener('focusin', (event) => {
    const target = event.target as HTMLElement;
    const index = cards.findIndex((c) => c.panel.contains(target));
    if (index < 0 || !stacked || !target.matches(':focus-visible')) return;
    // A pinned card counts as on screen even when the next one covers it. Bring it forward.
    const next = cards[index + 1]?.marker.getBoundingClientRect().top ?? Infinity;
    if (next < target.getBoundingClientRect().bottom + 12) jump(index, 'instant');
  });

  measure();
  const arrived = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  const follow = location.hash && arrived?.type === 'navigate';
  if (follow) settleHash();
  const settledAt = scrollY;
  document.fonts.ready.then(() => {
    measure();
    if (follow && Math.abs(scrollY - settledAt) < 2) settleHash();
  });

  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', () => {
    // Phone toolbars resize the window while scrolling. Only the width changes the layout there.
    if (compact && innerWidth === width) tick();
    else measure();
  });
  addEventListener('pageshow', tick);
  document.addEventListener('focusin', tick);
  document.addEventListener('toggle', tick, true);
  reduced.addEventListener('change', () => setEnabled(!reduced.matches));
  addEventListener('beforeprint', () => setEnabled(false));
  addEventListener('afterprint', () => setEnabled(!reduced.matches));
}
