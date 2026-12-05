// Animasi tulisan halus saat scroll (reveal on scroll)
// Elemen target diberi class .reveal lewat JS, jadi tanpa JS konten tetap terlihat.
document.addEventListener('DOMContentLoaded', function () {
  var selector = '#varcover h3, #varcover h1, #varcover p, ' +
    'section h2, section h3, section .card, ' +
    '.timeline > li, .gallery .row > div, .home .row > div';
  var targets = document.querySelectorAll(selector);
  if (!targets.length) return;

  // Foto: galeri, potret mempelai, lingkaran story, QR — animasi zoom-in halus
  var photoTargets = document.querySelectorAll(
    '.story-line > li, #gallery img, .home .couple img, .gifts img'
  );
  var pgroups = new Map();
  photoTargets.forEach(function (el) {
    el.classList.add('reveal', 'reveal-photo');
    var parent = el.parentElement;
    var idx = pgroups.get(parent) || 0;
    pgroups.set(parent, idx + 1);
    el.style.transitionDelay = Math.min(idx, 4) * 110 + 'ms';
  });

  // Beri jeda berurutan (stagger) untuk elemen yang satu grup/parent
  var groups = new Map();
  targets.forEach(function (el) {
    el.classList.add('reveal');
    var parent = el.parentElement;
    var idx = groups.get(parent) || 0;
    groups.set(parent, idx + 1);
    el.style.transitionDelay = Math.min(idx, 3) * 90 + 'ms';
  });

  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('visible'); });
    photoTargets.forEach(function (el) { el.classList.add('visible'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(function (el) { io.observe(el); });
  photoTargets.forEach(function (el) { io.observe(el); });
});
