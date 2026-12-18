(() => {
  'use strict';

  /* =========================================================
     1. Footer Auto Year
     ========================================================= */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* =========================================================
     2. Mobile Navigation Drawer
     ========================================================= */
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    if (open) {
      mobileMenu.removeAttribute('hidden');
    } else {
      mobileMenu.setAttribute('hidden', '');
    }
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 880 && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
      }
    });
  }

  /* =========================================================
     3. Kotak Ide Konten (Bebas tulis ide sendiri)
     ========================================================= */
  const INSTAGRAM_USERNAME = 'electronicsmotion';
  const TIKTOK_USERNAME = 'electromotion27';

  const idea = document.getElementById('idea');
  const count = document.getElementById('count');
  const status = document.getElementById('status');
  const clearBtn = document.getElementById('clear-idea');
  const copyBtn = document.getElementById('copy-idea');

  const igDmUrl = 'https://ig.me/m/' + encodeURIComponent(INSTAGRAM_USERNAME);
  const ttDmUrl = 'https://www.tiktok.com/@' + encodeURIComponent(TIKTOK_USERNAME);
  document.querySelectorAll('[data-platform="ig"]').forEach((el) => { el.href = igDmUrl; });
  document.querySelectorAll('[data-platform="tt"]').forEach((el) => { el.href = ttDmUrl; });

  function updateIdeaState() {
    if (!idea || !count) return;
    const len = idea.value.length;
    count.textContent = len + ' / 500';
    count.classList.toggle('is-near-limit', len >= 450);
    if (status) status.textContent = '';

    try {
      sessionStorage.setItem('emIdea', idea.value);
    } catch (err) {
      // sessionStorage may be disabled in private contexts
    }
  }

  if (idea) {
    try {
      idea.value = sessionStorage.getItem('emIdea') || '';
    } catch (err) {
      idea.value = '';
    }
    idea.addEventListener('input', updateIdeaState);
    updateIdeaState();
  }

  if (clearBtn && idea) {
    clearBtn.addEventListener('click', () => {
      idea.value = '';
      updateIdeaState();
      idea.focus();
    });
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        // Fallback below
      }
    }
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';
    document.body.appendChild(el);
    el.focus();
    el.select();
    el.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    el.remove();
    return ok;
  }

  function buildIdeaMessage() {
    if (!idea) return '';
    const val = idea.value.trim();
    return val ? 'Halo ElectronicsMotion! Aku punya ide konten elektronika: ' + val : '';
  }

  async function copyIdea() {
    const text = buildIdeaMessage();
    if (!text) {
      if (status) status.textContent = 'Belum ada ide yang perlu disalin.';
      return;
    }
    const ok = await copyText(text);
    if (status) {
      status.textContent = ok
        ? 'Ide berhasil disalin. Tempel di DM dan kirim ya!'
        : 'Salin otomatis tidak tersedia. Tekan lama teks ide untuk menyalinnya secara manual.';
    }
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', copyIdea);
  }

  // Native links navigate directly, independent of clipboard permission or empty text.
  document.querySelectorAll('[data-platform]').forEach((link) => {
    link.addEventListener('click', () => {
      if (buildIdeaMessage()) {
        copyIdea();
      }
    });
  });

  /* =========================================================
     4. Real-Time YouTube Feed, Modal Player & Lazy Social Embeds
     ========================================================= */
  const ytGrid = document.getElementById('yt-feed-grid');
  const ytModal = document.getElementById('yt-modal');
  const ytModalTitle = document.getElementById('yt-modal-title');
  const ytModalPlayer = document.getElementById('yt-modal-player');
  const ytModalClose = document.getElementById('yt-modal-close');

  function closeYtModal() {
    if (!ytModal || !ytModalPlayer) return;
    ytModalPlayer.innerHTML = '';
    if (ytModal.open) ytModal.close();
  }

  function openYtModal(videoId, title) {
    if (!ytModal || !ytModalPlayer || !ytModal.showModal) {
      window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(videoId), '_blank', 'noopener,noreferrer');
      return;
    }
    if (ytModalTitle) ytModalTitle.textContent = title;
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
    iframe.title = title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    ytModalPlayer.innerHTML = '';
    ytModalPlayer.appendChild(iframe);
    ytModal.showModal();
  }

  if (ytModalClose) {
    ytModalClose.addEventListener('click', closeYtModal);
  }
  if (ytModal) {
    ytModal.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeYtModal();
    });
    ytModal.addEventListener('click', (e) => {
      if (e.target === ytModal) closeYtModal();
    });
  }

  function formatIdDate(iso) {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }).format(new Date(iso));
    } catch (err) {
      return '';
    }
  }

  function renderYouTubeFallback() {
    if (!ytGrid) return;
    ytGrid.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'feed-status-card';

    const p = document.createElement('p');
    p.textContent = 'Video YouTube terbaru akan otomatis tampil saat terhubung ke server Vercel (/api/youtube). Kamu tetap bisa mengunjungi channel resmi kami kapan saja.';

    const a = document.createElement('a');
    a.href = 'https://www.youtube.com/@electronicsmotion';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.className = 'btn btn-primary btn-sm';
    a.textContent = 'Buka Channel @electronicsmotion';

    box.appendChild(p);
    box.appendChild(a);
    ytGrid.appendChild(box);
  }

  async function loadYouTubeFeed() {
    if (!ytGrid) return;
    try {
      const res = await fetch('/api/youtube', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!data || !data.ok || !Array.isArray(data.videos) || !data.videos.length) {
        renderYouTubeFallback();
        return;
      }

      ytGrid.innerHTML = '';
      data.videos.forEach((v) => {
        const card = document.createElement('article');
        card.className = 'yt-video-card';

        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = 'yt-thumb-btn';
        thumbBtn.setAttribute('aria-label', 'Putar video: ' + v.title);

        const img = document.createElement('img');
        img.src = v.thumbnail;
        img.alt = v.title;
        img.loading = 'lazy';
        img.width = 480;
        img.height = 270;

        const overlay = document.createElement('span');
        overlay.className = 'yt-play-overlay';
        overlay.innerHTML = '<span class="yt-play-circle" aria-hidden="true"><svg class="ico ico-fill" viewBox="0 0 24 24"><polygon points="8,5 19,12 8,19"/></svg></span>';

        thumbBtn.appendChild(img);
        thumbBtn.appendChild(overlay);
        thumbBtn.addEventListener('click', () => openYtModal(v.videoId, v.title));

        const body = document.createElement('div');
        body.className = 'yt-video-body';

        const dateEl = document.createElement('span');
        dateEl.className = 'yt-video-date';
        dateEl.textContent = formatIdDate(v.published) || 'YouTube ElectronicsMotion';

        const h4 = document.createElement('h4');
        h4.textContent = v.title;

        const actions = document.createElement('div');
        actions.className = 'yt-video-actions';

        const playLink = document.createElement('button');
        playLink.type = 'button';
        playLink.className = 'btn-text';
        playLink.textContent = 'Putar di sini';
        playLink.addEventListener('click', () => openYtModal(v.videoId, v.title));

        const extLink = document.createElement('a');
        extLink.href = v.url;
        extLink.target = '_blank';
        extLink.rel = 'noopener noreferrer';
        extLink.className = 'video-link';
        extLink.innerHTML = '<span>Buka di YouTube</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

        actions.appendChild(playLink);
        actions.appendChild(extLink);

        body.appendChild(dateEl);
        body.appendChild(h4);
        body.appendChild(actions);

        card.appendChild(thumbBtn);
        card.appendChild(body);
        ytGrid.appendChild(card);
      });
    } catch (err) {
      renderYouTubeFallback();
    }
  }

  let socialScriptsLoaded = false;
  function loadSocialEmbedsAndFeeds() {
    if (socialScriptsLoaded) return;
    socialScriptsLoaded = true;

    loadYouTubeFeed();

    if (!document.querySelector('script[src*="instagram.com/embed.js"]')) {
      const igScript = document.createElement('script');
      igScript.async = true;
      igScript.src = 'https://www.instagram.com/embed.js';
      igScript.onload = () => {
        if (window.instgrm && window.instgrm.Embeds) {
          window.instgrm.Embeds.process();
        }
      };
      document.body.appendChild(igScript);
    }

    if (!document.querySelector('script[src*="tiktok.com/embed.js"]')) {
      const ttScript = document.createElement('script');
      ttScript.async = true;
      ttScript.src = 'https://www.tiktok.com/embed.js';
      document.body.appendChild(ttScript);
    }
  }

  const videoSection = document.getElementById('video');
  if (videoSection) {
    if ('IntersectionObserver' in window) {
      const socialObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            loadSocialEmbedsAndFeeds();
            socialObs.disconnect();
          }
        },
        { rootMargin: '280px 0px' }
      );
      socialObs.observe(videoSection);
    } else {
      loadSocialEmbedsAndFeeds();
    }
  }

  /* =========================================================
     5. Educational Game Iframe Height Sync (ResizeObserver + postMessage)
     ========================================================= */
  const frame = document.getElementById('game-frame');
  if (frame) {
    let observer = null;

    function fitFrameHeight() {
      try {
        const doc = frame.contentDocument;
        const content = doc && doc.getElementById('ebc');
        if (!content) return;
        const nextHeight = Math.ceil(content.getBoundingClientRect().height + 4);
        if (nextHeight > 240) {
          frame.style.height = nextHeight + 'px';
        }
      } catch (err) {
        // Ignore cross-origin restriction; postMessage fallback handles it
      }
    }

    function connectObserver() {
      if (observer) observer.disconnect();
      try {
        const doc = frame.contentDocument;
        const content = doc && doc.getElementById('ebc');
        if (!content) return;
        if ('ResizeObserver' in window) {
          observer = new ResizeObserver(fitFrameHeight);
          observer.observe(content);
        }
        fitFrameHeight();
      } catch (err) {
        // postMessage handles sizing if contentDocument is unavailable
      }
    }

    frame.addEventListener('load', connectObserver);
    window.addEventListener('resize', fitFrameHeight);

    window.addEventListener('message', (event) => {
      if (event.source !== frame.contentWindow) return;
      const data = event.data;
      if (data && data.type === 'ebc-resize' && typeof data.height === 'number' && data.height > 240) {
        frame.style.height = Math.ceil(data.height + 4) + 'px';
      }
    });

    connectObserver();
  }

  /* =========================================================
     6. Scroll Reveal & Active Navigation Link
     ========================================================= */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    reveals.forEach((el) => revealObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  const navLinks = document.querySelectorAll('.nav-desktop .nav-link');
  const sections = ['beranda', 'kotak-ide', 'game', 'video', 'dukungan']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => navObs.observe(sec));
  }
})();
