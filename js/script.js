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
  }, { threshold: 0.5 });
  document.querySelectorAll('section[id]').forEach(s => observer.observe(s));
});
