const menu = document.querySelector('#menu');
const boton = document.querySelector('.menu-boton');
const abrirMenu = abrir => {
  menu.classList.toggle('abierto', abrir);
  boton.setAttribute('aria-expanded', abrir);
};
boton.addEventListener('click', () => abrirMenu(!menu.classList.contains('abierto')));
menu.addEventListener('click', e => { if (e.target.closest('a')) abrirMenu(false); });

const galeria = document.querySelector('#galeria');
const filtros = [...document.querySelectorAll('[data-filtro]')];
const todasLasFotos = () => [...galeria.querySelectorAll('.foto')];
let filtroActual = 'todas';

function aplicarFiltro() {
  todasLasFotos().forEach(foto => {
    foto.hidden = filtroActual !== 'todas' && foto.dataset.cat !== filtroActual;
  });
}
filtros.forEach(f => f.addEventListener('click', () => {
  filtros.forEach(o => o.setAttribute('aria-pressed', o === f));
  filtroActual = f.dataset.filtro;
  aplicarFiltro();
}));

// Fotos cargadas desde el panel de administración (data/galeria.json)
const CATEGORIAS = ['tableros', 'control', 'montajes', 'motores', 'correctivo'];
fetch('data/galeria.json', { cache: 'no-cache' })
  .then(r => (r.ok ? r.json() : { fotos: [] }))
  .then(({ fotos = [] }) => {
    const nuevas = fotos.filter(f => f && f.imagen).map(f => {
      const a = document.createElement('a');
      a.className = 'foto';
      a.href = f.imagen;
      a.dataset.cat = CATEGORIAS.includes(f.categoria) ? f.categoria : 'montajes';
      const img = document.createElement('img');
      img.src = f.imagen;
      img.loading = 'lazy';
      img.alt = f.titulo || 'Obra de DAE';
      const span = document.createElement('span');
      span.textContent = img.alt;
      a.append(img, span);
      return a;
    });
    galeria.prepend(...nuevas);
    aplicarFiltro();
  })
  .catch(() => {});

const visor = document.querySelector('.visor');
const imagen = visor.querySelector('img');
const texto = visor.querySelector('figcaption');
let actual = 0;
const visibles = () => todasLasFotos().filter(f => !f.hidden);
function mostrar(i) {
  const lista = visibles();
  actual = (i + lista.length) % lista.length;
  imagen.src = lista[actual].href;
  imagen.alt = texto.textContent = lista[actual].querySelector('img').alt;
}
galeria.addEventListener('click', e => {
  const foto = e.target.closest('.foto');
  if (!foto) return;
  e.preventDefault();
  mostrar(visibles().indexOf(foto));
  visor.showModal();
});
visor.querySelector('.cerrar').addEventListener('click', () => visor.close());
visor.querySelector('.ant').addEventListener('click', () => mostrar(actual - 1));
visor.querySelector('.sig').addEventListener('click', () => mostrar(actual + 1));
visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
visor.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') mostrar(actual - 1);
  if (e.key === 'ArrowRight') mostrar(actual + 1);
});
