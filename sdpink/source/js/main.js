/**
 * sdpink 主题交互脚本 v1.2
 * 轻量、无依赖：移动端导航、滚动动画、图片优化、代码复制、运行时间、可爱动效、本地音乐播放器。
 */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('DOMContentLoaded', () => {
    restoreTheme();
    initMobileNav();
    initHeaderScroll();
    initRevealAnimation();
    initImageEnhance();
    initCodeCopy();
    initWidgetToggles();
    initBackToTop();
    initRunningTime();
    initSearch();
    initThemeToggle();
    initCuteSparkles();
    initMusicPlayer();
  });

  function initMobileNav() {
    const toggle = $('.mobile-nav-toggle');
    const nav = $('.nav');
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      nav.classList.toggle('active', open);
      toggle.classList.toggle('active', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    };

    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('active')));
    $$('.nav a', nav).forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setOpen(false);
    });
  }

  function initHeaderScroll() {
    const header = $('.header');
    if (!header) return;

    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const currentY = window.scrollY;
      header.classList.toggle('scrolled', currentY > 24);
      header.classList.toggle('is-hidden', currentY > lastY && currentY > 260);
      lastY = Math.max(currentY, 0);
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
  }

  function initRevealAnimation() {
    const elements = $$('.post-item, .widget, .hero-card, .section-title, .page, .post, .categories, .tags');
    if (!elements.length) return;

    elements.forEach((el, index) => {
      el.classList.add('reveal');
      el.style.transitionDelay = reduceMotion ? '0ms' : `${Math.min(index * 35, 240)}ms`;
    });

    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    elements.forEach((el) => observer.observe(el));
  }

  function initImageEnhance() {
    $$('.post-content img, .page-content img, .post-excerpt img').forEach((img) => {
      if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
      if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
      if (!img.hasAttribute('alt')) img.setAttribute('alt', '');
    });

    const lazyImages = $$('img[data-src]');
    if (!lazyImages.length) return;

    if (!('IntersectionObserver' in window)) {
      lazyImages.forEach((img) => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.classList.remove('lazy');
        observer.unobserve(img);
      });
    }, { rootMargin: '180px 0px' });

    lazyImages.forEach((img) => observer.observe(img));
  }

  function initCodeCopy() {
    $$('pre').forEach((pre) => {
      if ($('.copy-btn', pre)) return;

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'copy-btn';
      button.textContent = '复制';
      button.setAttribute('aria-label', '复制代码');
      pre.appendChild(button);

      button.addEventListener('click', async () => {
        const code = pre.querySelector('code')?.innerText || pre.innerText.replace(/复制$/, '').trim();
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(code);
          } else {
            fallbackCopy(code);
          }
          button.textContent = '已复制 ♡';
        } catch (error) {
          button.textContent = '复制失败';
        }
        window.setTimeout(() => { button.textContent = '复制'; }, 1600);
      });
    });
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }

  function initWidgetToggles() {
    const widgets = $$('.widget');
    if (!widgets.length) return;

    const shouldCollapse = window.innerWidth < 768;
    widgets.forEach((widget, index) => {
      const title = $('.widget-title', widget);
      if (!title || $('.widget-header', widget)) return;

      const header = document.createElement('div');
      header.className = 'widget-header';

      const titleClone = title.cloneNode(true);
      title.remove();

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'widget-toggle';
      button.setAttribute('aria-label', '展开或收起模块');

      const body = document.createElement('div');
      body.className = 'widget-body';
      while (widget.firstChild) body.appendChild(widget.firstChild);

      header.appendChild(titleClone);
      header.appendChild(button);
      widget.appendChild(header);
      widget.appendChild(body);

      const key = 'sdpink_widget_' + index;
      const saved = storageGet(key);
      const collapsed = saved ? saved === 'collapsed' : shouldCollapse;
      setWidgetState(widget, button, body, collapsed);

      button.addEventListener('click', () => {
        const nextCollapsed = !widget.classList.contains('collapsed');
        setWidgetState(widget, button, body, nextCollapsed);
        storageSet(key, nextCollapsed ? 'collapsed' : 'expanded');
      });
    });
  }

  function setWidgetState(widget, button, body, collapsed) {
    widget.classList.toggle('collapsed', collapsed);
    button.textContent = collapsed ? '+' : '−';
    button.setAttribute('aria-expanded', String(!collapsed));
    body.style.maxHeight = collapsed ? '0px' : body.scrollHeight + 'px';
  }

  function initBackToTop() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'back-to-top';
    button.textContent = '↑';
    button.setAttribute('aria-label', '回到顶部');
    document.body.appendChild(button);

    button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    window.addEventListener('scroll', () => {
      button.classList.toggle('visible', window.scrollY > 360);
    }, { passive: true });
  }

  function initRunningTime() {
    const el = $('#running-time');
    if (!el) return;

    const start = new Date(el.dataset.since || new Date()).getTime();
    const update = () => {
      const diff = Math.max(Date.now() - start, 0);
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor(diff / 3600000) % 24;
      const minutes = Math.floor(diff / 60000) % 60;
      const seconds = Math.floor(diff / 1000) % 60;
      el.textContent = `${days} 天 ${hours} 小时 ${minutes} 分 ${seconds} 秒`;
    };

    update();
    window.setInterval(update, 1000);
  }

  function initSearch() {
    const input = $('.search-input');
    if (!input) return;

    const items = $$('.post-item');
    input.addEventListener('input', debounce(() => {
      const query = input.value.trim().toLowerCase();
      items.forEach((item) => {
        const text = item.innerText.toLowerCase();
        item.hidden = query ? !text.includes(query) : false;
      });
    }, 160));
  }

  function restoreTheme() {
    const saved = storageGet('sdpink_color_scheme');
    if (saved === 'dark') document.documentElement.classList.add('dark-theme');
  }

  function initThemeToggle() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.setAttribute('aria-label', '切换明暗模式');

    const refresh = () => {
      button.textContent = document.documentElement.classList.contains('dark-theme') ? '☀️' : '🌙';
    };

    refresh();
    button.addEventListener('click', () => {
      const dark = document.documentElement.classList.toggle('dark-theme');
      storageSet('sdpink_color_scheme', dark ? 'dark' : 'light');
      refresh();
    });
    document.body.appendChild(button);
  }

  function initCuteSparkles() {
    if (reduceMotion) return;
    let last = 0;
    const symbols = ['♡', '✦', '✿', '♪'];
    document.addEventListener('pointermove', (event) => {
      const now = Date.now();
      if (now - last < 140) return;
      last = now;
      const sparkle = document.createElement('span');
      sparkle.className = 'sdpink-sparkle';
      sparkle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      sparkle.style.left = `${event.clientX + 8}px`;
      sparkle.style.top = `${event.clientY + 8}px`;
      document.body.appendChild(sparkle);
      window.setTimeout(() => sparkle.remove(), 950);
    }, { passive: true });
  }

  function initMusicPlayer() {
    const player = $('#sdpink-music-player');
    if (!player) return;

    const audio = $('.music-audio', player);
    const tracks = $$('.music-track', player);
    const playBtn = $('.music-play', player);
    const prevBtn = $('.music-prev', player);
    const nextBtn = $('.music-next', player);
    const toggleBtn = $('.music-toggle', player);
    const closeBtn = $('.music-close', player);
    const title = $('.music-title', player);
    const artist = $('.music-artist', player);
    const progress = $('.music-progress', player);
    const current = $('.music-current', player);
    const duration = $('.music-duration', player);
    const volume = $('.music-volume', player);
    const modeBtn = $('.music-mode', player);

    if (!audio || !tracks.length || !playBtn) return;

    let index = Math.max(Number(storageGet('sdpink_music_index')) || 0, 0);
    if (index >= tracks.length) index = 0;
    let loopMode = player.dataset.loop || storageGet('sdpink_music_loop') || 'all';
    const savedVolume = storageGet('sdpink_music_volume');
    audio.volume = savedVolume !== null ? Number(savedVolume) : Number(player.dataset.volume || 0.55);
    if (volume) volume.value = String(audio.volume);

    const setPanelOpen = (open) => {
      player.classList.toggle('is-open', open);
      player.classList.toggle('is-mini', !open);
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', String(open));
        toggleBtn.setAttribute('aria-label', open ? '收起音乐播放器' : '展开音乐播放器');
      }
      storageSet('sdpink_music_open', open ? 'true' : 'false');
    };

    const savedOpen = storageGet('sdpink_music_open');
    if (savedOpen === 'true') setPanelOpen(true);

    const loadTrack = (nextIndex, shouldPlay) => {
      index = (nextIndex + tracks.length) % tracks.length;
      const item = tracks[index];
      audio.src = item.dataset.src;
      title.textContent = item.dataset.title || '本地音乐';
      artist.textContent = item.dataset.artist || 'Local';
      tracks.forEach((track) => track.classList.toggle('active', Number(track.dataset.index) === index));
      storageSet('sdpink_music_index', String(index));
      updateModeLabel();
      if (shouldPlay) playAudio();
    };

    const playAudio = async () => {
      try {
        await audio.play();
      } catch (error) {
        setPlaying(false);
      }
    };

    const setPlaying = (playing) => {
      player.classList.toggle('is-playing', playing);
      playBtn.textContent = playing ? '❚❚' : '▶';
      playBtn.setAttribute('aria-label', playing ? '暂停' : '播放');
    };

    const updateModeLabel = () => {
      if (!modeBtn) return;
      const map = { all: '列表循环', one: '单曲循环', none: '顺序播放' };
      modeBtn.textContent = map[loopMode] || map.all;
    };

    const next = (shouldPlay) => loadTrack(index + 1, shouldPlay);
    const prev = (shouldPlay) => loadTrack(index - 1, shouldPlay);

    toggleBtn?.addEventListener('click', () => setPanelOpen(true));
    closeBtn?.addEventListener('click', () => setPanelOpen(false));
    playBtn.addEventListener('click', () => {
      if (audio.paused) playAudio();
      else audio.pause();
    });
    nextBtn?.addEventListener('click', () => next(!audio.paused));
    prevBtn?.addEventListener('click', () => prev(!audio.paused));

    tracks.forEach((track) => {
      track.addEventListener('click', () => loadTrack(Number(track.dataset.index), true));
    });

    audio.addEventListener('play', () => setPlaying(true));
    audio.addEventListener('pause', () => setPlaying(false));
    audio.addEventListener('loadedmetadata', () => {
      duration.textContent = formatTime(audio.duration);
    });
    audio.addEventListener('timeupdate', () => {
      current.textContent = formatTime(audio.currentTime);
      if (audio.duration && progress) {
        progress.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
      }
    });
    audio.addEventListener('ended', () => {
      if (loopMode === 'one') {
        audio.currentTime = 0;
        playAudio();
      } else if (loopMode === 'all' || index < tracks.length - 1) {
        next(true);
      } else {
        setPlaying(false);
      }
    });

    progress?.addEventListener('input', () => {
      if (!audio.duration) return;
      audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
    });

    volume?.addEventListener('input', () => {
      audio.volume = Number(volume.value);
      storageSet('sdpink_music_volume', String(audio.volume));
    });

    modeBtn?.addEventListener('click', () => {
      loopMode = loopMode === 'all' ? 'one' : loopMode === 'one' ? 'none' : 'all';
      storageSet('sdpink_music_loop', loopMode);
      updateModeLabel();
    });

    loadTrack(index, false);
    if (player.dataset.autoplay === 'true') {
      playAudio();
    }
  }

  function formatTime(value) {
    if (!Number.isFinite(value)) return '0:00';
    const minutes = Math.floor(value / 60);
    const seconds = Math.floor(value % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  }

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // 忽略隐私模式或存储不可用时的错误
    }
  }

  function debounce(fn, delay) {
    let timer = 0;
    return function (...args) {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => fn.apply(this, args), delay);
    };
  }
})();
