// 화면 효과: 스크롤 등장, 헤더 축소, 히어로 궤도 고리, 문의 종류 연결, 폼 연결 확인
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // 스크롤 등장
  const els = document.querySelectorAll('[data-reveal], .reveal-group');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  els.forEach((el) => (reduce ? el.classList.add('in') : io.observe(el)));

  // 헤더 축소 + 떠 있는 버튼
  const onScroll = () => root.classList.toggle('scrolled', scrollY > 40);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // 히어로: 로고의 기울어진 궤도 고리를 점으로 그린다
  const cv = document.querySelector('.hero-orbit');
  if (cv) {
    const ctx = cv.getContext('2d');
    const dots = Array.from({ length: 900 }, () => ({
      a: Math.random() * Math.PI * 2,          // 궤도 위 위치
      r: 1 + (Math.random() - 0.5) * 0.22,     // 고리 두께
      s: Math.random() * 1.6 + 0.4,            // 점 크기
      c: Math.random() < 0.3 ? '#ffffff' : Math.random() < 0.5 ? '#59b8ff' : '#0a6cff',
    }));
    const tilt = -0.42;                         // 로고 고리와 같은 기울기
    let size = 0;
    const fit = () => { size = cv.clientWidth; cv.width = cv.height = size * devicePixelRatio; };
    fit();
    addEventListener('resize', fit);
    const draw = (t) => {
      const k = devicePixelRatio, c = (size * k) / 2;
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const d of dots) {
        const a = d.a + t * 0.00006;
        const x = Math.cos(a) * d.r * size * 0.38, y = Math.sin(a) * d.r * size * 0.14;
        ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(a));   // 뒤쪽은 흐리게
        ctx.fillStyle = d.c;
        ctx.fillRect(c + (x * Math.cos(tilt) - y * Math.sin(tilt)) * k, c + (x * Math.sin(tilt) + y * Math.cos(tilt)) * k, d.s * k, d.s * k);
      }
      if (!reduce) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  // "무료 진단 / 견적 문의" 버튼을 누르면 폼의 문의 종류를 맞춰 둔다
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-type]');
    if (b) document.getElementById('ask-type').value = b.dataset.type;
  });

  // 모바일 메뉴 여닫기
  const menu = document.querySelector('.menu-btn');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', root.classList.toggle('nav-open')));
  document.getElementById('nav').addEventListener('click', (ev) => { if (ev.target.closest('a')) { root.classList.remove('nav-open'); menu.setAttribute('aria-expanded', false); } });

  // 받는 메일이 아직 연결되지 않았으면 보내지 않는다 (폼은 메인에만 있다)
  const form = document.querySelector('.form');
  if (form) form.addEventListener('submit', (ev) => {
    if (form.action.includes('REPLACE_EMAIL')) { ev.preventDefault(); alert('상담 접수 메일이 아직 연결되지 않았습니다.'); }
  });
})();
