(() => {
  const F = window.FEST;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const params = new URLSearchParams(location.search);
  const code = (params.get('g') || '').trim();
  const demo = !F.api || params.has('demo');

  // ---- Statisk indhold fra config ----
  $('#navn').textContent = F.navn;
  $('#alder').textContent = F.alder;
  $('#timeline').innerHTML = F.program.map((p) => `<li><b>${esc(p.tid)}</b>${esc(p.tekst)}</li>`).join('');
  // baby: gæsten må tage den lille med. fra: tekster fra arket, der erstatter config (fx toast)
  const facts = (baby, fra = {}) => {
    $('#facts').innerHTML = F.praktisk.map((p) => {
      const tekst = (p.felt && fra[p.felt]) || (baby && p.baby) || p.tekst;
      return `<div><dt>${esc(p.titel)}</dt><dd>${esc(tekst)}</dd></div>`;
    }).join('');
  };
  facts(false);
  const frist = new Date(F.svarFrist + 'T12:00:00');
  $('#frist').textContent = `Senest ${frist.toLocaleDateString('da-DK', { day: 'numeric', month: 'long' })}`;

  // Lyskæde
  const bulbs = $('.garland .bulbs');
  for (let i = 1; i < 16; i++) {
    const x = i * 25, t = (x % 200) / 200;
    bulbs.insertAdjacentHTML('beforeend', `<circle cx="${x}" cy="${(6 + 64 * t * (1 - t)).toFixed(1)}" r="3"/>`);
  }

  if (!code && !demo) return; // uden personligt link: kun program og praktisk

  // ---- RSVP ----
  const form = $('#rsvp');
  const btn = form.querySelector('button');
  const fejl = (txt) => { $('#fejl').textContent = txt; $('#fejl').hidden = !txt; };

  async function api(method, body) {
    if (demo) {
      await new Promise((r) => setTimeout(r, 300));
      let gemt = null;
      try { gemt = JSON.parse(localStorage.getItem('fest40-demo') || 'null'); } catch {}
      if (method === 'POST') { try { localStorage.setItem('fest40-demo', JSON.stringify(body)); } catch {} return { ok: true }; }
      return {
        ok: true,
        guest: params.has('ledsager') ? { navn: 'Peter', max: 1, ledsager: true, svar: gemt } : { navn: 'Mette og Lars', max: 2, baby: params.has('baby'), svar: gemt },
        info: { adresse: 'Havevej 1', stedinfo: '', musik: params.get('musik') || '', toast: params.get('toast') || '' },
        gaver: params.has('gaver') ? ['Hjemmebryg-udstyr', 'En god flaske rom'] : [],
      };
    }
    const res = method === 'GET'
      ? await fetch(`${F.api}?g=${encodeURIComponent(code)}`)
      // text/plain undgår CORS-preflight, som Apps Script ikke svarer på
      : await fetch(F.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ g: code, ...body }) });
    return res.json();
  }

  // Knappen er feedback: "Gemt" når formularen svarer til det gemte, ellers "Send"
  function gemt(ja) {
    // Ingen valg endnu = intet at sende, så knappen er inaktiv
    btn.disabled = ja || !form.kommer.value;
    btn.textContent = ja ? 'Gemt' : 'Send';
    $('#frist').hidden = ja;
  }

  function sync() {
    form.classList.toggle('yes', form.kommer.value === 'ja');
  }
  form.addEventListener('change', () => { sync(); gemt(false); fejl(''); });
  form.addEventListener('input', () => { gemt(false); fejl(''); });

  // Kun rigtige Spotify-links bliver til en knap
  function spotify(link) {
    try {
      const u = new URL(String(link || ''));
      const ok = u.protocol === 'https:' && (u.hostname === 'spotify.link' || u.hostname === 'spotify.app.link' || u.hostname.endsWith('.spotify.com'));
      return ok ? u.href : '';
    } catch { return ''; }
  }

  function fill(guest) {
    $('#spoerg').textContent = `Kommer ${guest.max > 1 ? 'I' : 'du'}, ${guest.navn}?`;
    // Ledsager giver én ekstra plads ud over de navngivne
    const pladser = guest.max + (guest.ledsager ? 1 : 0);
    $('#antal').innerHTML = Array.from({ length: pladser }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
    $('#antal-felt').hidden = pladser < 2;
    const s = guest.svar;
    if (s) {
      form.querySelector(`input[name=kommer][value="${s.kommer}"]`).checked = true;
      form.antal.value = s.antal || 1;
    } else {
      form.antal.value = guest.max;
    }
    sync();
    gemt(!!s);
  }

  async function load() {
    $('#svar').hidden = false;
    try {
      const r = await api('GET');
      if (!r.ok) { $('#spoerg').hidden = true; fejl('Linket virker ikke – tjek at hele linket er kopieret.'); return; }
      fill(r.guest);
      // Tekst om indslag (Info!A4) og gaveidéer (fanen Gaver) skrives i arket
      facts(!!r.guest.baby, { toast: r.info?.toast });
      const gaver = (r.gaver || []).filter(Boolean);
      // Vises altid for inviterede – tom liste betyder bare, at ønskerne ikke er skrevet endnu
      $('#gaveliste').innerHTML = gaver.map((g) => `<li>${esc(g)}</li>`).join('');
      $('#gaveliste').hidden = !gaver.length;
      $('#gaver').hidden = false;
      if (r.info?.adresse) {
        $('#adresse').textContent = r.info.adresse;
        $('#stedinfo').textContent = r.info.stedinfo || '';
        $('#sted').hidden = false;
      }
      form.hidden = false;
      // På festdagen (Jam-link i Info!A3) bliver topknappen til musikken i stedet for svar
      const musik = spotify(r.info?.musik);
      if (musik) Object.assign($('#cta'), { href: musik, textContent: 'Musik' });
      $('#cta').hidden = false;
    } catch (e) {
      fejl('Kunne ikke hente invitationen. Prøv igen om lidt.');
    }
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!form.kommer.value) return;
    const kommer = form.kommer.value === 'ja';
    const body = { kommer: form.kommer.value, antal: kommer ? Number(form.antal.value) : 0, kost: '', besked: '' };
    btn.disabled = true; btn.textContent = 'Sender …';
    try {
      const r = await api('POST', body);
      if (!r.ok) throw new Error(r.error || 'fejl');
      gemt(true);
    } catch (e) {
      gemt(false);
      fejl('Svaret blev ikke gemt. Prøv igen.');
    }
  });

  load();
})();
