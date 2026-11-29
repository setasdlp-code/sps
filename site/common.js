const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

function projectUrl(key, filter = 'todos') {
  return SITE.prefix + '/' + key + '/' + (filter !== 'todos' ? '?tipo=' + encodeURIComponent(filter) : '');
}

function configureNextProject(container, key, filter = 'todos') {
  const section = container.querySelector('.next-project');
  if (!section) return;
  const order = projectOrders[filter]?.includes(key) ? projectOrders[filter] : projectOrders.todos;
  if (order.length < 2) {
    section.hidden = true;
    return;
  }
  section.hidden = false;
  const nextKey = order[(order.indexOf(key) + 1) % order.length];
  const project = projectCatalogue[nextKey];
  const link = section.querySelector('.next-project-link');
  link.href = projectUrl(nextKey, filter);
  link.dataset.nextKey = nextKey;
  // Image attributes are escaped by the static generator from local asset metadata.
  const template = document.createElement('template');
  template.innerHTML = '<img ' + project.imageAttributes + ' loading="lazy" decoding="async">';
  const image = template.content.firstElementChild;
  image.alt = 'Imagen de ' + project.title;
  link.querySelector('img').replaceWith(image);
  link.querySelector('.next-project-caption > span').textContent = project.title;
}

if (typeof projectCatalogue !== 'undefined') {
  const key = location.pathname.slice(SITE.prefix.length).split('/').filter(Boolean)[0];
  if (projectCatalogue[key]) {
    const requested = new URLSearchParams(location.search).get('tipo');
    const filter = projectOrders[requested]?.includes(key) ? requested : 'todos';
    configureNextProject(document, key, filter);
    document.querySelectorAll('header nav [data-filter]').forEach(link => {
      if (link.dataset.filter === filter) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }
}

// Menú: en móvil el menú se desplaza en horizontal; mostrar el filtro activo.
(function () {
  const nav = document.querySelector('header nav');
  const current = nav && nav.querySelector('[aria-current="page"]');
  if (current && nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft = current.offsetLeft - nav.clientWidth / 2 + current.offsetWidth / 2;
  }
})();

// Entrada suave de tarjetas y bloques al aparecer en pantalla.
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = document.querySelectorAll('.project-tile, .project-block, .next-project');
  if (!items.length) return;
  document.documentElement.classList.add('js-reveal');
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (el.classList.contains('project-tile') ? Math.min(i, 3) * 70 : 0) + 'ms';
    io.observe(el);
  });
})();

// "Todos los proyectos" vuelve al filtro desde el que se llegó.
(function () {
  const link = document.querySelector('.back-to-all a');
  const filter = new URLSearchParams(location.search).get('tipo');
  const target = filter && document.querySelector('header nav [data-filter="' + filter + '"]');
  if (link && target) link.href = target.getAttribute('href');
})();
