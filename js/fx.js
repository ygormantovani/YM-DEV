// Codev — animações e interações futuristas
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const root = document.documentElement;
  document.querySelector('.loading')?.classList.add('hide');

  // grade de fundo e barra de progresso
  const grid = Object.assign(document.createElement('div'), { className: 'fx-grid' });
  const bar = Object.assign(document.createElement('div'), { className: 'fx-progress' });
  document.body.prepend(grid, bar);

  // faixa rolante com as tecnologias dos cards
  const track = document.querySelector('.ticker-track');
  if (track) {
    const names = $('.skill-card h3').map(h => h.textContent.trim());
    track.innerHTML = [...names, ...names].map(n => `<span>${n}</span>`).join('');
  }

  // progresso da página e linha do tempo
  const timeline = document.querySelector('.timeline-content');
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      const max = root.scrollHeight - innerHeight;
      root.style.setProperty('--sp', max > 0 ? scrollY / max : 0);
      if (timeline) {
        const r = timeline.getBoundingClientRect();
        timeline.style.setProperty('--tp', Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height)));
      }
      queued = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // entrada dos elementos ao rolar (com atraso escalonado)
  const targets = '.hero-text > *, .hero-image, .section-title, .section-description, .about-image, .about-text, .project-showcase, .skill-card, .service-card, .card, .number-card, .timeline-item, .contact-form, .contact-links';
  if (hasIO && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
      setTimeout(() => { e.target.style.removeProperty('--d'); e.target.classList.remove('rv'); }, 1500); // libera o hover depois
    }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $(targets).forEach(el => {
      const i = [...el.parentElement.children].filter(c => c.matches(targets)).indexOf(el);
      el.style.setProperty('--d', Math.min(i, 8) * .07 + 's');
      el.classList.add('rv');
      io.observe(el);
    });
  } else document.body.classList.add('no-rv');

  // contadores que contam quando aparecem na tela
  const count = el => {
    const t = +el.dataset.target, t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / 1600);
      el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const co = hasIO && !reduce ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { count(e.target); co.unobserve(e.target); }
  }), { threshold: .6 }) : null;
  $('.counter').forEach(c => { c.textContent = co ? '0' : c.dataset.target; co?.observe(c); });

  // luz que segue o mouse dentro dos cards
  document.addEventListener('pointermove', e => {
    const c = e.target.closest?.('.skill-card,.service-card,.card,.number-card');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }, { passive: true });

  // paralaxe suave do símbolo
  const art = document.querySelector('.hero-image');
  if (art && !reduce) addEventListener('pointermove', e => {
    art.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3));
    art.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
  }, { passive: true });

  // link ativo no menu
  const links = $('#menu a[href^="#"]');
  if (hasIO) {
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $('section[id]').forEach(s => so.observe(s));
  }

  // formulário envia a mensagem direto para o WhatsApp
  const form = document.querySelector('.contact-form');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const [nome, email, assunto, msg] = $('input, textarea', form).map(f => f.value.trim());
    const texto = `Olá, Ygor! Meu nome é ${nome} (${email}).` + (assunto ? `\nAssunto: ${assunto}` : '') + (msg ? `\n\n${msg}` : '');
    window.open('https://wa.me/5511952503033?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });

  // links externos seguros e com nome acessível
  $('a[target="_blank"]').forEach(a => {
    a.rel = 'noopener noreferrer';
    if (a.textContent.trim() || a.getAttribute('aria-label')) return;
    const ic = a.querySelector('i')?.className || '';
    a.setAttribute('aria-label', ['github', 'linkedin', 'instagram', 'whatsapp'].find(n => ic.includes(n))?.replace(/^./, c => c.toUpperCase()) || 'Abrir link');
  });
})();
