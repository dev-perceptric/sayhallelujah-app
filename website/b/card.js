/* Opens a blessing card from a link, and lets people write one back.
   The names and the note live after the "#" in the link. They are only ever read here, in the browser. */
(() => {
  const { occasions, everyday, photos, verses } = window.CARDS;
  const app = document.getElementById('app');
  const APP_URL = '/';
  const LIMIT = { name: 24, note: 140 };
  const LONG = { name: 15, note: 90, verse: 100 };
  const OPEN_MS = 1150;

  const own = (object, key) => (Object.prototype.hasOwnProperty.call(object, key) ? object[key] : undefined);
  const clean = (value, max) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '');

  /** Builds an element. Text always goes in as text, never as HTML, since links can be written by anyone. */
  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else if (key === 'text') node.textContent = value;
      else if (value === true) node.setAttribute(key, '');
      else if (value !== false && value != null) node.setAttribute(key, value);
    }
    node.append(...children.filter(Boolean));
    return node;
  };

  const blank = (id) => {
    const item = occasions[id];
    return { occasion: id, to: '', note: item.note, from: '', photo: item.photo, verse: item.verses[0], version: 'KJV' };
  };

  const read = () => {
    const first = document.body.dataset.occasion;
    try {
      const packed = location.hash.slice(1).split(/[&?]/)[0].replace(/-/g, '+').replace(/_/g, '/');
      if (!packed) return null;
      const bytes = Uint8Array.from(atob(packed), (char) => char.charCodeAt(0));
      const [to, note, from, photo, verse, version] = JSON.parse(new TextDecoder().decode(bytes));
      const card = blank(first);
      return {
        ...card,
        to: clean(to, LIMIT.name),
        note: clean(note, LIMIT.note),
        from: clean(from, LIMIT.name),
        photo: photos.includes(photo) || Object.values(occasions).some((item) => item.photo === photo) ? photo : card.photo,
        verse: own(verses, verse) ? verse : card.verse,
        version: version === 'WEB' ? 'WEB' : 'KJV',
      };
    } catch {
      return null;
    }
  };

  const link = (card) => {
    const bytes = new TextEncoder().encode(JSON.stringify([clean(card.to, LIMIT.name), clean(card.note, LIMIT.note), clean(card.from, LIMIT.name), card.photo, card.verse, card.version]));
    const packed = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${location.origin}/b/${card.occasion}/#${packed}`;
  };

  const paint = (node, { background, ink, soft, line }) => {
    for (const [name, value] of Object.entries({ '--paper': background, '--pen': ink, '--soft': soft, '--rule': line })) node.style.setProperty(name, value);
  };
  const line = (name, text, limit) => (text ? el('p', { class: `${name}${text.length > limit ? ' long' : ''}`, text }) : null);

  const sheet = (card) => {
    const verse = verses[card.verse];
    const node = el('article', { class: 'sheet', 'aria-label': 'Your card' },
      el('div', { class: 'card' },
        el('div', { class: 'frame' },
          el('div', { class: 'window' }, el('img', { src: `/b/photos/${card.photo}.webp`, alt: '' })),
          line('to script', clean(card.to, LIMIT.name) && `For ${clean(card.to, LIMIT.name)}`, LONG.name),
          line('note script', clean(card.note, LIMIT.note), LONG.note),
          el('div', { class: 'passage' }, line('verse', verse[card.version], LONG.verse), el('p', { class: 'ref', text: `${verse.ref} · ${card.version}` })),
          line('from script', clean(card.from, LIMIT.name) && `With love, ${clean(card.from, LIMIT.name)}`, LONG.name + 11),
          el('p', { class: 'brand', text: 'SayHallelujah' }))));
    paint(node, occasions[card.occasion].paper);
    return node;
  };

  const show = (...nodes) => {
    app.classList.remove('writing');
    app.replaceChildren(...nodes.filter(Boolean));
    scrollTo(0, 0);
  };

  /* ---------- Opening ---------- */

  const showEnvelope = (card) => {
    const seal = el('span', { class: 'seal' });
    seal.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.800A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/></svg>';
    const envelope = el('button', { class: 'envelope', type: 'button', 'aria-label': 'Open your card' },
      el('i', { class: 'back' }), el('i', { class: 'letter' }), el('i', { class: 'pocket' }), el('i', { class: 'flap' }), seal);
    paint(envelope, occasions[card.occasion].paper);
    const open = () => {
      if (envelope.classList.contains('open')) return;
      envelope.classList.add('open');
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => envelope.classList.add('leaving'), calm ? 0 : OPEN_MS - 250);
      setTimeout(() => showCard(card), calm ? 0 : OPEN_MS);
    };
    envelope.addEventListener('click', open);
    new Image().src = `/b/photos/${card.photo}.webp`;
    show(envelope, el('h1', { text: card.to ? `${card.to}, someone sent you a blessing` : 'Someone sent you a blessing' }), el('p', { text: 'Tap the envelope to open it.' }));
  };

  const showCard = (card) => {
    const node = sheet(card);
    node.classList.add('rise');
    node.tabIndex = -1;
    show(node,
      el('div', { class: 'btns' },
        el('button', { class: 'btn main', type: 'button', text: 'Send one back', onclick: () => write({ ...blank('thanks'), to: card.from, from: card.to, version: card.version }) }),
        el('a', { class: 'btn', href: APP_URL, text: 'Get the app' })),
      el('p', { class: 'tip', text: 'SayHallelujah is a prayer app for a few calm minutes with God each day.' }));
    node.focus({ preventScroll: true });
  };

  /* ---------- Writing ---------- */

  const write = (card) => {
    const ids = everyday.includes(card.occasion) ? everyday : [card.occasion, ...everyday];
    const holder = el('div');
    const pictures = el('div', { class: 'rail', role: 'group', 'aria-label': 'Photo' });
    const chips = el('div', { class: 'rail', role: 'group', 'aria-label': 'Kind of card' });
    const status = el('p', { class: 'tip', role: 'status' });
    const press = (rail, chosen) => rail.childNodes.forEach((node) => node.setAttribute('aria-pressed', String(node.dataset.id === chosen)));

    /* Updates the card in place, so nothing on the page moves while someone is choosing. */
    const draw = () => {
      const next = sheet(card);
      const now = holder.firstChild;
      if (!now) { holder.append(next); return; }
      paint(now, occasions[card.occasion].paper);
      const frame = now.querySelector('.frame');
      frame.replaceChildren(frame.firstChild, ...[...next.querySelector('.frame').children].slice(1));
    };

    const fadePhoto = async () => {
      const key = card.photo;
      const picture = el('img', { class: 'fade', src: `/b/photos/${key}.webp`, alt: '' });
      await picture.decode().catch(() => {});
      if (key !== card.photo) return;
      const frame = holder.querySelector('.window');
      const old = [...frame.children];
      picture.addEventListener('animationend', () => { old.forEach((node) => node.remove()); picture.classList.remove('fade'); }, { once: true });
      frame.append(picture);
      if (getComputedStyle(picture).animationName === 'none') picture.dispatchEvent(new Event('animationend'));
    };
    const pickPhoto = (key) => {
      if (key === card.photo) return;
      card.photo = key;
      press(pictures, key);
      fadePhoto();
    };

    const drawPictures = () => {
      pictures.replaceChildren(...[...new Set([occasions[card.occasion].photo, ...photos])].map((key) =>
        el('button', { class: 'pic', type: 'button', 'data-id': key, 'aria-label': `Photo ${key}`, 'aria-pressed': String(key === card.photo), onclick: () => pickPhoto(key) },
          el('img', { src: `/b/photos/${key}.webp`, alt: '' }))));
      pictures.scrollLeft = 0;
    };

    const field = (label, key, max, tall) => {
      const input = el(tall ? 'textarea' : 'input', { maxlength: max, rows: tall ? 3 : null, autocomplete: 'off' });
      input.value = card[key];
      input.addEventListener('input', () => { card[key] = input.value; draw(); });
      return { input, node: el('label', { class: tall ? 'wide' : '' }, label, input) };
    };
    const to = field('For', 'to', LIMIT.name);
    const from = field('From', 'from', LIMIT.name);
    const note = field('Your note', 'note', LIMIT.note, true);

    const choose = (id) => {
      if (id === card.occasion) return;
      const item = occasions[id];
      if (!card.note.trim() || card.note === occasions[card.occasion].note) { card.note = item.note; note.input.value = item.note; }
      Object.assign(card, { occasion: id, photo: item.photo, verse: item.verses[0] });
      press(chips, id); drawPictures(); draw(); fadePhoto();
    };
    const drawChips = () => chips.replaceChildren(...ids.map((id) => el('button', { class: 'chip', type: 'button', 'data-id': id, 'aria-pressed': String(id === card.occasion), text: occasions[id].label, onclick: () => choose(id) })));

    const nextVerse = () => {
      const list = occasions[card.occasion].verses;
      card.verse = list[(list.indexOf(card.verse) + 1) % list.length];
      draw();
    };
    const send = async () => {
      const url = link(card);
      status.textContent = '';
      try {
        if (navigator.share) { await navigator.share({ url }); return; }
        await navigator.clipboard.writeText(url);
        status.textContent = 'Link copied. Paste it in a message to send your card.';
      } catch (error) {
        if (error.name === 'AbortError') return;
        status.replaceChildren('Copy this link to send your card:', el('input', { readonly: true, value: url, 'aria-label': 'Link to your card', onfocus: (event) => event.target.select() }));
      }
    };

    drawChips(); drawPictures(); draw();
    show(el('h1', { text: card.to ? `A blessing for ${card.to}` : 'Send a blessing' }), holder, chips, pictures,
      el('form', { onsubmit: (event) => event.preventDefault() }, to.node, from.node, note.node),
      el('div', { class: 'btns' },
        el('button', { class: 'btn main', type: 'button', text: 'Send card', onclick: send }),
        el('button', { class: 'btn', type: 'button', text: 'Try another verse', onclick: nextVerse })), status);
    app.classList.add('writing');
  };

  const start = () => {
    const card = read();
    if (card) showEnvelope(card);
    else write(blank(document.body.dataset.occasion));
  };
  addEventListener('hashchange', start);
  start();
})();
