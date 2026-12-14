/* BytePizza — interações gerais: carrossel (estado/indicador/bloqueio) e navegação */
document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Carrossel ---------- */
  const pizzas = Array.from(document.querySelectorAll('#pizzas .pizza'));
  const nameEl = document.getElementById('pizzaName');
  const indexEl = document.getElementById('pizzaIndex');
  const totalEl = document.getElementById('pizzaTotal');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const total = pizzas.length; // exatamente 3 sabores
  let current = 0;
  let busy = false;

  totalEl.textContent = total;
  window.BytePizzaAnimation.init(pizzas, current);

  function updateIndicator(i) {
    nameEl.textContent = pizzas[i].dataset.name;
    indexEl.textContent = i + 1;
  }

  function setBusy(state) {
    busy = state;
    prevBtn.disabled = nextBtn.disabled = state;
  }

  function go(direction) {
    if (busy) return;
    setBusy(true);
    const nextIndex = (current + direction + total) % total; // navegação cíclica
    window.BytePizzaAnimation.transition({
      current: pizzas[current],
      next: pizzas[nextIndex],
      direction,
      onHalf: () => updateIndicator(nextIndex),
      onComplete: () => { current = nextIndex; setBusy(false); }
    });
  }

  nextBtn.addEventListener('click', () => go(1));
  prevBtn.addEventListener('click', () => go(-1));

  /* ---------- Navegação por âncoras ---------- */
  const links = Array.from(document.querySelectorAll('.menu__link'));
  const setActive = (id) => links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + id));
  links.forEach(l => l.addEventListener('click', () => setActive(l.getAttribute('href').slice(1))));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach(s => observer.observe(s));
});

/* ---------- Menu mobile, revelação e formulário ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('menu');
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { if (innerWidth > 760) setMenu(false); });

  const reveals = document.querySelectorAll('.reveal');
  const ro = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); ro.unobserve(e.target); } });
  }, { threshold: 0.12 });
  reveals.forEach(el => ro.observe(el));

  const form = document.getElementById('pedidoForm');
  const err = document.getElementById('formError');
  const qtyEl = document.getElementById('qty');
  const sumList = document.getElementById('sumList');
  const sumTotal = document.getElementById('sumTotal');
  // Preços de exemplo: [P, M, G] — o M é o mesmo valor exibido no cardápio
  const PRECOS = { Pepperoni: [39.9, 49.9, 59.9], Frango: [36.9, 46.9, 56.9], Mussarela: [32.9, 42.9, 52.9] };
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  let qty = 1;

  function pedido() {
    const sabor = form.sabor.value, tam = form.tamanho.value, borda = form.borda.value;
    const bordaPreco = +form.querySelector('[name=borda]:checked').dataset.price;
    const extras = [...form.querySelectorAll('[name=extra]:checked')];
    const base = PRECOS[sabor]['PMG'.indexOf(tam)];
    const unit = base + bordaPreco + extras.reduce((s, e) => s + +e.dataset.price, 0);
    return { sabor, tam, borda, extras: extras.map(e => e.value), unit, total: unit * qty };
  }
  function linhas(p) {
    return [
      `${qty}× Pizza de ${p.sabor} (${p.tam})`,
      `Borda: ${p.borda}`,
      `Adicionais: ${p.extras.length ? p.extras.join(', ') : 'nenhum'}`
    ];
  }
  function render() {
    const p = pedido();
    qtyEl.textContent = qty;
    sumList.innerHTML = '';
    linhas(p).forEach(t => { const li = document.createElement('li'); li.textContent = t; sumList.appendChild(li); });
    sumTotal.textContent = brl(p.total);
  }

  form.addEventListener('change', render);
  document.getElementById('qtyMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); render(); });
  document.getElementById('qtyPlus').addEventListener('click', () => { qty = Math.min(20, qty + 1); render(); });
  document.querySelectorAll('[data-pedido]').forEach(b => b.addEventListener('click', () => {
    form.querySelector(`[name=sabor][value="${b.dataset.pedido}"]`).checked = true;
    render();
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = form.nome.value.trim();
    err.hidden = !!nome;
    if (!nome) { form.nome.focus(); return; }
    const p = pedido(), obs = form.obs.value.trim();
    const texto = [`Olá, sou ${nome}. Quero fazer um pedido:`, ...linhas(p), obs && `Obs.: ${obs}`, `Total estimado: ${brl(p.total)}`].filter(Boolean).join('\n');
    window.open('https://wa.me/5585900000000?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });
  render();
});