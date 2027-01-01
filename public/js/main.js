// The Stripeline Publication — Blueprint Client Interactions

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile "=" Hamburger Menu Toggle + Utility Search Bar Toggle
  const menuToggle = document.getElementById('bpMenuToggle');
  const mobileDrawer = document.getElementById('bpMobileDrawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileDrawer.hasAttribute('hidden');
      if (isOpen) {
        mobileDrawer.setAttribute('hidden', '');
        menuToggle.setAttribute('aria-expanded', 'false');
      } else {
        mobileDrawer.removeAttribute('hidden');
        menuToggle.setAttribute('aria-expanded', 'true');
      }
    });
  }

  const searchToggle = document.getElementById('bpSearchToggle');
  const searchBar = document.getElementById('bpSearchBar');
  if (searchToggle && searchBar) {
    searchToggle.addEventListener('click', () => {
      const isOpen = !searchBar.hasAttribute('hidden');
      if (isOpen) {
        searchBar.setAttribute('hidden', '');
        searchToggle.setAttribute('aria-expanded', 'false');
      } else {
        searchBar.removeAttribute('hidden');
        searchToggle.setAttribute('aria-expanded', 'true');
        const input = searchBar.querySelector('input');
        if (input) input.focus();
      }
    });
  }

  const fsBtn = document.getElementById('bpFullscreenBtn');
  const playerWrap = document.getElementById('bpVideoPlayer');
  if (fsBtn && playerWrap) {
    fsBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        playerWrap.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    });
  }

  // 2. Top / Recent Stories Carousel
  const slides = Array.from(document.querySelectorAll('.bp-carousel-slide'));
  const dots = Array.from(document.querySelectorAll('.bp-dot'));
  const prevBtn = document.getElementById('bpPrevSlide');
  const nextBtn = document.getElementById('bpNextSlide');

  if (slides.length > 1) {
    let current = 0;
    const statusEl = document.getElementById('bpCarouselStatus');
    const showSlide = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
      dots.forEach((d, i) => {
        const active = i === current;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (statusEl) {
        statusEl.textContent = `Slide ${current + 1} of ${slides.length}`;
      }
    };

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(current + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => showSlide(i)));
  }

  // 3. Playable Demo Video & HTML5 Video Highlights Controller
  document.querySelectorAll('[data-demo-player]').forEach((wrap) => {
    const playerRoot = wrap.closest('.bp-video-player');
    const canvas = wrap.querySelector('.bp-demo-canvas');
    const overlayBtn = wrap.querySelector('.bp-demo-play-overlay');
    const barBtn = playerRoot ? playerRoot.querySelector('#bpPlayPause') : null;
    const timeEl = playerRoot ? playerRoot.querySelector('[data-time-current]') : null;
    const fillEl = playerRoot ? playerRoot.querySelector('[data-progress-fill]') : null;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let playing = false;
    let seconds = 70; // 01:10
    const total = 250; // 04:10
    let rafId = null;
    let lastTick = 0;

    const scenes = [
      { title: 'CASS GENERAL ASSEMBLY', sub: 'STC Building • Xavier University – Ateneo de Cagayan' },
      { title: 'TXC CAMPUS WEEK', sub: 'Student Organizations • XU Quadrangle' },
      { title: 'CAS TIGERS HIGHLIGHTS', sub: 'Collegiate Intramurals • XU Covered Courts' }
    ];

    const drawFrame = (ts) => {
      if (!playing) return;
      if (!lastTick) lastTick = ts;
      const dt = (ts - lastTick) / 1000;
      lastTick = ts;
      seconds = (seconds + dt) % total;

      const w = canvas.width;
      const h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#5C0A0F');
      grad.addColorStop(0.55, '#890F0F');
      grad.addColorStop(1, '#3B0608');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Animated subtle pulse ring
      const pulse = 48 + Math.sin(ts / 350) * 6;
      ctx.strokeStyle = 'rgba(230, 185, 69, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 - 14, pulse, 0, Math.PI * 2);
      ctx.stroke();

      const scene = scenes[Math.floor(seconds / 10) % scenes.length];
      ctx.fillStyle = '#E6B945';
      ctx.textAlign = 'center';
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText(scene.title, w / 2, h / 2 - 8);
      ctx.fillStyle = '#FEF3C7';
      ctx.font = '14px Georgia, serif';
      ctx.fillText(scene.sub, w / 2, h / 2 + 22);
      ctx.fillStyle = 'rgba(230, 185, 69, 0.75)';
      ctx.font = '11px Georgia, serif';
      ctx.fillText('[DEMO VIDEO REEL — REPLACE WITH OFFICIAL FOOTAGE]', w / 2, h - 22);

      const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
      const secs = String(Math.floor(seconds % 60)).padStart(2, '0');
      if (timeEl) timeEl.textContent = `${mins}:${secs}`;
      if (fillEl) fillEl.style.width = `${Math.round((seconds / total) * 100)}%`;

      rafId = requestAnimationFrame(drawFrame);
    };

    const togglePlay = () => {
      playing = !playing;
      wrap.classList.toggle('is-playing', playing);
      if (barBtn) barBtn.textContent = playing ? '❚❚' : '▶';
      if (playing) {
        lastTick = 0;
        rafId = requestAnimationFrame(drawFrame);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };

    if (overlayBtn) overlayBtn.addEventListener('click', togglePlay);
    if (barBtn) barBtn.addEventListener('click', togglePlay);
    wrap.addEventListener('click', (e) => {
      if (e.target === canvas) togglePlay();
    });
  });

  // Native <video> fallback button if an uploaded video is present
  const videoEl = document.getElementById('bpVideoEl');
  const playBtn = document.getElementById('bpPlayPause');
  if (videoEl && playBtn) {
    playBtn.addEventListener('click', () => {
      if (videoEl.paused) {
        videoEl.play();
        playBtn.textContent = '❚❚';
      } else {
        videoEl.pause();
        playBtn.textContent = '▶';
      }
    });
  }
});
