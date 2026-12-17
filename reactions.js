(() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const mascot = document.querySelector('.hero-mascot, .page-mascot');
 const original = mascot?.getAttribute('src');
 if (mascot && original) {
  document.querySelectorAll('header nav a, footer nav a, a.card, a.button, a.secondary').forEach(link => {
   const target = link.querySelector('img')?.getAttribute('src') || document.querySelector(`header nav a[href="${link.getAttribute('href')}"] img`)?.getAttribute('src');
   if (!target) return;
   const show = () => { mascot.src = target; };
   const reset = () => { mascot.src = original; };
   link.addEventListener('pointerenter', show); link.addEventListener('pointerleave', reset);
   link.addEventListener('focus', show); link.addEventListener('blur', reset);
  });
 }
 if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
   if (entry.isIntersecting) { entry.target.classList.add('rakuen-revealed'); observer.unobserve(entry.target); }
  }), {threshold: .12});
  document.querySelectorAll('.chapter-mascot, .trait-mascot').forEach(el => observer.observe(el));
 }
})();
