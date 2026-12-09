// 「AI와 나의 시스템」 쪽 장 넘기기: 이전 · 다음 단추, 지금 장 숫자, 트랙에 초점이 있을 때 ← → · Home · End.
// 트랙은 이것 없이도 가로로 넘겨진다(talk.css). 이 파일은 거들기만 한다.
(() => {
  const deck = document.querySelector('[data-deck]');
  if (!deck) return;
  const track = deck.querySelector('.deck-track');
  const slides = [...track.querySelectorAll('.slide')];
  const prev = deck.querySelector('[data-prev]');
  const next = deck.querySelector('[data-next]');
  const now = deck.querySelector('[data-now]');
  const last = slides.length - 1;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 0;

  const nearest = () => {
    const x = track.scrollLeft;
    let k = 0, best = Infinity;
    slides.forEach((s, j) => { const d = Math.abs(s.offsetLeft - x); if (d < best) { best = d; k = j; } });
    return k;
  };
  const paint = k => {
    at = k;
    now.textContent = String(k + 1).padStart(2, '0');
    // disabled 대신 aria-disabled: 끝 장에서 누르던 단추가 꺼져도 키보드 초점이 그 자리에 남는다
    prev.setAttribute('aria-disabled', k === 0);
    next.setAttribute('aria-disabled', k === last);
  };
  const go = k => {
    k = Math.max(0, Math.min(last, k));
    track.scrollTo({ left: slides[k].offsetLeft, behavior: calm.matches ? 'instant' : 'smooth' });
    paint(k);
  };

  let tick = 0;
  track.addEventListener('scroll', () => {
    if (tick) return;
    tick = requestAnimationFrame(() => { tick = 0; const k = nearest(); if (k !== at) paint(k); });
  }, { passive: true });

  prev.addEventListener('click', () => go(at - 1));
  next.addEventListener('click', () => go(at + 1));
  track.addEventListener('keydown', e => {
    const k = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[e.key];
    if (k === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    go(k);
  });

  // 차례 줄의 링크(#s05 같은)로 오면 그 장으로 트랙을 옮긴다
  const fromHash = () => {
    const k = slides.findIndex(s => '#' + s.id === location.hash);
    if (k < 0) return;
    track.scrollTo({ left: slides[k].offsetLeft, behavior: 'instant' });
    paint(k);
    deck.scrollIntoView({ block: 'start', behavior: calm.matches ? 'instant' : 'smooth' });
  };
  addEventListener('hashchange', fromHash);
  addEventListener('resize', () => { track.scrollTo({ left: slides[at].offsetLeft, behavior: 'instant' }); });
  paint(0);
  if (location.hash) fromHash();
})();
