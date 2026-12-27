(() => {
  'use strict';

  const SONG_URL =
    'https://karthi-abhi-wedding.lovable.app/__l5e/assets-v1/aeb8f3bc-a662-4b9f-9292-d4bfc2ca387f/wedding-song.mp3';
  const WEDDING_DATE = new Date('2027-02-18T04:30:00+05:30');
  // Deployed Google Apps Script Web App URL
  const WISHES_SCRIPT_URL =
    'https://script.google.com/macros/s/AKfycbz0dbxUFlw0lLsPgeNp7C7m82ihPlFnGrTXE8oi-2qtRdtywJOIEzC4nhTrn2rEUL_z/exec';

  const $ = (sel) => document.querySelector(sel);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const gateEl = $('#gate');
  const sealBtn = $('#seal');
  const envImg = $('#envelope-img');
  const musicBtn = $('#music');
  const song = $('#song');
  const countEl = $('#count');
  const wishForm = $('#wish');
  const cv = $('#petals');
  const cx = cv.getContext('2d');

  /* ---------- UI Loading for Envelope ---------- */
  const markGateReady = () => gateEl.classList.add('is-ready');

  if (envImg.complete && envImg.naturalWidth > 0) {
    markGateReady();
  } else {
    envImg.addEventListener('load', markGateReady, { once: true });
    envImg.addEventListener('error', markGateReady, { once: true });
    // Safety fallback so envelope never stays hidden
    setTimeout(markGateReady, 1800);
  }

  /* ---------- Background Music ---------- */
  song.src = SONG_URL;

  const updateMusicUI = () => {
    const playing = !song.paused;
    musicBtn.classList.toggle('is-playing', playing);
    musicBtn.setAttribute('aria-pressed', String(playing));
    musicBtn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  };

  musicBtn.addEventListener('click', () => {
    if (song.paused) {
      song.play().then(updateMusicUI).catch(() => {});
    } else {
      song.pause();
      updateMusicUI();
    }
  });
  song.addEventListener('play', updateMusicUI);
  song.addEventListener('pause', updateMusicUI);

  /* ---------- Falling Rose Petals (GPU-friendly, capped DPR, pauses when tab hidden) ---------- */
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;

  const resizeCanvas = () => {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    const maxDpr = viewW <= 1024 ? 1.5 : 1.75;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    cv.width = Math.round(viewW * dpr);
    cv.height = Math.round(viewH * dpr);
    cv.style.width = `${viewW}px`;
    cv.style.height = `${viewH}px`;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  const createPetalSprite = ([light, dark]) => {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(48, 82, 4, 48, 44, 52);
    grad.addColorStop(0, dark);
    grad.addColorStop(0.65, light);
    grad.addColorStop(1, dark);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(48, 90);
    g.bezierCurveTo(8, 74, 0, 30, 22, 12);
    g.bezierCurveTo(33, 3, 44, 8, 48, 18);
    g.bezierCurveTo(54, 6, 70, 4, 80, 17);
    g.bezierCurveTo(96, 38, 84, 76, 48, 90);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.25)';
    g.lineWidth = 1;
    for (const x of [24, 36, 48, 60, 72]) {
      g.beginPath();
      g.moveTo(48, 86);
      g.quadraticCurveTo((x + 48) / 2, 56, x, 24);
      g.stroke();
    }
    return c;
  };

  const sprites = [
    ['#f2bcc0', '#c96a7a'],
    ['#d9707c', '#8c2f43'],
    ['#fbe3dc', '#dfa0a0'],
  ].map(createPetalSprite);

  const makePetal = (i, anywhere = false) => ({
    img: sprites[i % sprites.length],
    x: Math.random() * viewW,
    y: anywhere ? Math.random() * viewH : -40,
    s: 14 + Math.random() * 18,
    v: 0.5 + Math.random() * 0.8,
    a: Math.random() * Math.PI * 2,
    f: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.02,
  });

  const petalCount = viewW < 600 ? 10 : 18;
  const petals = Array.from({ length: petalCount }, (_, i) => makePetal(i, true));

  const drawPetals = () => {
    if (calm || document.hidden) return;
    cx.clearRect(0, 0, viewW, viewH);
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.y += p.v;
      p.f += 0.022;
      p.a += p.spin;
      p.x += Math.sin(p.f * 0.7) * 0.85;
      if (p.y > viewH + 40) {
        Object.assign(p, makePetal(i));
      }
      cx.save();
      cx.translate(p.x | 0, p.y | 0);
      cx.rotate(p.a + Math.sin(p.f) * 0.45);
      cx.scale(Math.cos(p.f), 0.85 + Math.sin(p.f * 1.3) * 0.15);
      cx.globalAlpha = 0.88;
      cx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s);
      cx.restore();
    }
  };

  const loop = () => {
    drawPetals();
    requestAnimationFrame(loop);
  };
  if (!calm) requestAnimationFrame(loop);

  /* ---------- Scroll Reveals ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  let delay = 0;
  document.querySelectorAll('.hero [data-r]').forEach((el) => {
    delay += 0.12;
    el.style.setProperty('--d', `${delay.toFixed(2)}s`);
  });

  /* ---------- Opening Burst VFX ---------- */
  const playBurst = () => {
    if (calm) return;
    const pulseEl = sealBtn.querySelector('.seal-pulse');
    const r = (pulseEl || sealBtn).getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;

    const fx = (css, frames, ms, d = 0, imgSrc = null) => {
      const el = document.createElement(imgSrc ? 'img' : 'div');
      if (imgSrc) el.src = imgSrc;
      el.className = 'fx';
      el.style.cssText = `${css};--x:${x}px;--y:${y}px`;
      document.body.append(el);
      el.animate(frames, {
        duration: ms,
        delay: d,
        easing: 'cubic-bezier(0.15, 0.8, 0.3, 1)',
        fill: 'both',
      }).onfinish = () => el.remove();
    };

    fx(
      'width:40px;height:40px;border-radius:50%;background:radial-gradient(#fff,#ffe9b0 45%,transparent 70%)',
      [
        { scale: 0, opacity: 1 },
        { scale: 42, opacity: 0 },
      ],
      1100
    );

    for (let i = 0; i < 3; i++) {
      fx(
        'width:96px;height:96px;border-radius:50%;border:2px solid #d4a24c',
        [
          { scale: 0.5, opacity: 1 },
          { scale: 8, opacity: 0 },
        ],
        1200,
        i * 180
      );
    }

    const pics = sprites.map((c) => c.toDataURL());
    const burstCount = window.innerWidth < 600 ? 64 : 96;
    const petalLimit = Math.floor(burstCount * 0.55);

    for (let i = 0; i < burstCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 70 + Math.random() * Math.max(window.innerWidth, window.innerHeight) * 0.55;
      const isPetal = i < petalLimit;
      const size = isPetal ? 16 + Math.random() * 24 : 4 + Math.random() * 6;
      fx(
        `width:${size}px;height:${size}px${
          isPetal
            ? ''
            : ';border-radius:50%;background:#ffd977;box-shadow:0 0 10px 3px #e8b84a'
        }`,
        [
          { transform: 'translate(0,0) rotate(0deg) scale(0.2)', opacity: 1 },
          {
            transform: `translate(${Math.cos(angle) * dist}px,${Math.sin(angle) * dist}px) rotate(${
              Math.random() * 540
            }deg) scale(1)`,
            opacity: 1,
            offset: 0.6,
          },
          {
            transform: `translate(${Math.cos(angle) * dist * 1.1}px,${
              Math.sin(angle) * dist + 150
            }px) rotate(${Math.random() * 900}deg) scale(0.8)`,
            opacity: 0,
          },
        ],
        1800 + Math.random() * 700,
        0,
        isPetal ? pics[i % pics.length] : null
      );
    }
  };

  /* ---------- Open Gate Sequence ---------- */
  let opened = false;
  const openInvitation = () => {
    if (opened) return;
    opened = true;

    sealBtn.blur();
    gateEl.classList.add('is-opening');
    playBurst();
    song.play().then(updateMusicUI).catch(() => {});

    // Unlock native scrolling immediately and reveal hero cleanly (zero ghosting)
    setTimeout(() => {
      document.body.classList.remove('locked');
      document.querySelectorAll('[data-r]').forEach((el) => io.observe(el));
    }, calm ? 0 : 360);

    // Fade gate out completely
    setTimeout(() => {
      gateEl.classList.add('is-gone');
    }, calm ? 0 : 720);

    // Remove gate from layout/compositor so it can never linger or block clicks
    setTimeout(() => {
      gateEl.hidden = true;
    }, calm ? 50 : 1150);
  };

  sealBtn.addEventListener('click', openInvitation);

  /* ---------- Countdown Timer (build DOM once, update text nodes only) ---------- */
  const countUnits = ['days', 'hours', 'minutes', 'seconds'];
  const countNodes = {};
  countEl.innerHTML = countUnits
    .map((label) => `<div><b data-unit="${label}">00</b><small>${label}</small></div>`)
    .join('');
  countUnits.forEach((label) => {
    countNodes[label] = countEl.querySelector(`[data-unit="${label}"]`);
  });

  const tick = () => {
    const s = Math.max(0, Math.floor((WEDDING_DATE - Date.now()) / 1000));
    const vals = {
      days: String(Math.floor(s / 86400)).padStart(2, '0'),
      hours: String(Math.floor((s / 3600) % 24)).padStart(2, '0'),
      minutes: String(Math.floor((s / 60) % 60)).padStart(2, '0'),
      seconds: String(s % 60).padStart(2, '0'),
    };
    countUnits.forEach((label) => {
      if (countNodes[label].textContent !== vals[label]) {
        countNodes[label].textContent = vals[label];
      }
    });
  };
  tick();
  setInterval(tick, 1000);

  /* ---------- Wishes Form & Customized Confirmation Popup ---------- */
  const wishBtn = $('#wish-btn');
  const wishStatus = $('#wish-status');
  const wishModal = $('#wish-modal');
  const wishModalTitle = $('#wish-modal-title');
  const wishModalText = $('#wish-modal-text');
  const wishModalSeal = $('#wish-modal-seal');
  const wishModalSign = $('#wish-modal-sign');
  const wishModalCloseBtn = wishModal ? wishModal.querySelector('.wish-modal-btn') : null;
  let lastFocus = null;
  let modalCloseTimer = null;

  const setWishStatus = (text, isError = false) => {
    if (!wishStatus) return;
    wishStatus.textContent = text;
    wishStatus.classList.toggle('is-err', isError);
  };

  const openWishModal = ({ title, text, symbol = '♥', showSign = true }) => {
    if (!wishModal) return;
    clearTimeout(modalCloseTimer);
    lastFocus = document.activeElement;
    wishModalTitle.textContent = title;
    wishModalText.textContent = text;
    wishModalSeal.textContent = symbol;
    wishModalSign.style.display = showSign ? '' : 'none';
    wishModal.hidden = false;
    requestAnimationFrame(() => {
      wishModal.classList.add('is-open');
      if (wishModalCloseBtn) wishModalCloseBtn.focus({ preventScroll: true });
    });
  };

  const closeWishModal = () => {
    if (!wishModal || wishModal.hidden) return;
    wishModal.classList.remove('is-open');
    clearTimeout(modalCloseTimer);
    modalCloseTimer = setTimeout(() => {
      wishModal.hidden = true;
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus({ preventScroll: true });
      }
    }, calm ? 0 : 280);
  };

  if (wishModal) {
    wishModal.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeWishModal);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !wishModal.hidden) closeWishModal();
    });
  }

  wishForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#nm').value.trim();
    const message = $('#msg').value.trim();
    if (!name || !message) return;

    if (!WISHES_SCRIPT_URL) {
      setWishStatus(
        'Google Sheet endpoint is not configured yet. Paste your Apps Script Web App URL in js/main.js.',
        true
      );
      return;
    }

    wishBtn.disabled = true;
    const prevLabel = wishBtn.textContent;
    wishBtn.textContent = 'Sending…';
    setWishStatus('');

    try {
      // text/plain avoids CORS preflight issues with Google Apps Script /exec redirects
      await fetch(WISHES_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ name, message }),
      });

      wishForm.reset();
      openWishModal({
        title: 'Thank You!',
        text: `Dear ${name}, your warm wishes have been saved with love.`,
        symbol: '♥',
        showSign: true,
      });
    } catch {
      openWishModal({
        title: 'Oops!',
        text: 'We could not save your wishes right now. Please check your connection and try again.',
        symbol: '!',
        showSign: false,
      });
    } finally {
      wishBtn.disabled = false;
      wishBtn.textContent = prevLabel;
    }
  });

  /* ---------- 3D Floral Corner Tilt (desktop pointer only; updates corner nodes directly, never :root) ---------- */
  if (!calm && !isTouch) {
    const florals = [...document.querySelectorAll('.fl')];
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let lastRx = 0;
    let lastRy = 0;
    const aim = (a, b) => {
      tx = Math.max(-1, Math.min(1, a));
      ty = Math.max(-1, Math.min(1, b));
    };
    window.addEventListener(
      'pointermove',
      (e) => {
        aim((e.clientX / viewW) * 2 - 1, (e.clientY / viewH) * 2 - 1);
      },
      { passive: true }
    );
    const tiltLoop = (t) => {
      if (!document.hidden) {
        x += (tx + Math.sin(t / 1900 || 0) * 0.25 - x) * 0.045;
        y += (ty + Math.cos(t / 2300 || 0) * 0.25 - y) * 0.045;
        const rx = -y * 6;
        const ry = x * 6;
        if (Math.abs(rx - lastRx) > 0.05 || Math.abs(ry - lastRy) > 0.05) {
          lastRx = rx;
          lastRy = ry;
          const tf = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          for (let i = 0; i < florals.length; i++) {
            florals[i].style.transform = tf;
          }
        }
      }
      requestAnimationFrame(tiltLoop);
    };
    requestAnimationFrame(tiltLoop);
  }
})();
