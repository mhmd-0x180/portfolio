/**
 * Portfolio Application Controller
 * Handles DOM hydration from data.js, scroll-spy nav pill, glass highlights, modal, and clipboard toast.
 */
(() => {
  'use strict';

  const { profile, projects } = window.PORTFOLIO_DATA;
  const SECTION_IDS = ['top', 'work', 'about', 'contact'];
  const artMap = new Map();

  let activeSection = '';
  let lastFocusedEl = null;
  let toastTimer = 0;

  /* --------------------------------------------------------------------------
     Utilities
     -------------------------------------------------------------------------- */
  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    });
    try {
      history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`);
    } catch {
      // Ignore history restrictions on file:// origins
    }
  }

  function createSvgArrow() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M5 12h14M13 6l6 6-6 6');
    svg.appendChild(path);
    return svg;
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('on');
    }, 2400);
  }

  function attachGlow(el) {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  }

  /* --------------------------------------------------------------------------
     DOM Rendering
     -------------------------------------------------------------------------- */
  function renderProfile() {
    const initials = profile.name
      .split(' ')
      .map((part) => part[0])
      .join('');

    document.getElementById('corner-name').textContent = profile.name;
    const fallbackSvg = `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#0d1320"/><text x="50" y="57" text-anchor="middle" fill="#f6f8fb" font-family="system-ui,sans-serif" font-weight="800" font-size="38">${initials}</text></svg>`
    )}`;

    const avatarImg = document.getElementById('floating-avatar-img');
    avatarImg.src = profile.avatar || fallbackSvg;
    avatarImg.alt = profile.name;
    avatarImg.onerror = () => {
      if (avatarImg.src !== fallbackSvg) avatarImg.src = fallbackSvg;
    };
    document.getElementById('hero-greeting').textContent = profile.greeting;
    document.getElementById('hero-role').textContent = profile.role;

    // Animated per-character hero name
    const nameEl = document.getElementById('hero-name');
    nameEl.setAttribute('aria-label', profile.name);
    profile.name.split(' ').forEach((word, wordIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'word';
      wordSpan.setAttribute('aria-hidden', 'true');
      word.split('').forEach((char, charIdx) => {
        const chSpan = document.createElement('span');
        chSpan.className = 'ch';
        chSpan.style.setProperty('--d', `${0.18 + (wordIdx * 5 + charIdx) * 0.035}s`);
        chSpan.textContent = char;
        wordSpan.appendChild(chSpan);
      });
      nameEl.appendChild(wordSpan);
    });

    // About section
    document.getElementById('about-statement').textContent = profile.statement;
    document.getElementById('about-body').textContent = profile.about;

    const expList = document.getElementById('about-experience');
    profile.experience.forEach((item) => {
      const li = document.createElement('li');

      const yrs = document.createElement('span');
      yrs.className = 'yrs';
      yrs.textContent = item.years;

      const desc = document.createElement('span');
      const strong = document.createElement('strong');
      strong.textContent = item.place;
      desc.appendChild(strong);
      desc.appendChild(document.createElement('br'));
      desc.appendChild(document.createTextNode(item.role));

      li.append(yrs, desc);
      expList.appendChild(li);
    });

    const skillsContainer = document.getElementById('about-skills');
    profile.skills.forEach((group) => {
      const block = document.createElement('div');

      const heading = document.createElement('p');
      heading.className = 'hand skill-g';
      heading.textContent = group.group;

      const ul = document.createElement('ul');
      ul.className = 'chips';
      group.items.forEach((skill) => {
        const li = document.createElement('li');
        li.textContent = skill;
        ul.appendChild(li);
      });

      block.append(heading, ul);
      skillsContainer.appendChild(block);
    });

    // Contact section
    const emailBtn = document.getElementById('copy-email');
    emailBtn.setAttribute('aria-label', `Copy email address ${profile.email}`);
    document.getElementById('contact-email').textContent = profile.email;

    const linksList = document.getElementById('contact-links');
    profile.links.forEach((link) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = link.href;
      a.target = '_blank';
      a.rel = 'noreferrer noopener';
      a.append(document.createTextNode(`${link.label} `), createSvgArrow());
      li.appendChild(a);
      linksList.appendChild(li);
    });

    document.getElementById('foot-copy').textContent = `© ${profile.year} ${profile.name}`;
  }

  function renderWorkGrid() {
    document.getElementById('work-eyebrow').textContent =
      `Selected work · ${projects.length} projects`;

    const grid = document.getElementById('work-grid');

    projects.forEach((project) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'card glass';
      card.setAttribute('aria-label', `${project.name}, ${project.kind}, ${project.year}. Open details`);

      const media = document.createElement('div');
      media.className = 'card-media';
      const art = document.createElement('span');
      art.className = 'art';
      art.dataset.artId = project.id;
      if (project.cover) {
        art.style.backgroundImage = `url("${encodeURI(project.cover)}")`;
      }
      media.appendChild(art);

      const body = document.createElement('div');
      body.className = 'card-body';

      const head = document.createElement('div');
      head.className = 'card-head';

      const meta = document.createElement('span');
      meta.className = 'card-meta';
      meta.textContent = project.kind;

      const year = document.createElement('span');
      year.className = 'card-year';
      year.textContent = project.year;

      head.append(meta, year);

      const title = document.createElement('span');
      title.className = 'card-title';
      title.textContent = project.name;

      const tag = document.createElement('span');
      tag.className = 'card-tag hand';
      tag.textContent = project.tagline;

      const foot = document.createElement('div');
      foot.className = 'card-foot';

      const tags = document.createElement('div');
      tags.className = 'card-tags';
      project.stack.slice(0, 3).forEach((tech) => {
        const pill = document.createElement('span');
        pill.textContent = tech;
        tags.appendChild(pill);
      });

      const cta = document.createElement('span');
      cta.className = 'card-cta';
      cta.append(document.createTextNode('View '), createSvgArrow());

      foot.append(tags, cta);
      body.append(head, title, tag, foot);
      card.append(media, body);

      attachGlow(card);
      card.addEventListener('click', () => openModal(project));
      grid.appendChild(card);
    });
  }

  /* --------------------------------------------------------------------------
     Project Detail Modal
     -------------------------------------------------------------------------- */
  const modal = document.getElementById('project-modal');
  const sheetDialog = document.getElementById('sheet-dialog');
  const sheetClose = document.getElementById('sheet-close');

  const sheetStatic = document.getElementById('sheet-static');
  const sheetVideoPool = document.getElementById('sheet-video-pool');
  const sheetThumbs = document.getElementById('sheet-thumbs');
  const videoPool = new Map();
  let activeMediaList = [];
  let activeMediaIdx = 0;
  let ytApiPromise = null;

  function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (ytApiPromise) return ytApiPromise;

    ytApiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prev === 'function') prev();
        resolve(window.YT);
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    });
    return ytApiPromise;
  }

  function getVideoKey(item) {
    return item.type === 'youtube' ? `yt:${item.id}` : `vid:${item.src}`;
  }

  function recCueYouTube(entry) {
    if (!entry.ready || !entry.player) return;
    const t = entry.watched && typeof entry.player.getCurrentTime === 'function'
      ? Math.floor(entry.player.getCurrentTime() || 0)
      : 0;
    entry.player.cueVideoById({ videoId: entry.id, startSeconds: t });
  }

  function ensureVideoEntry(item) {
    const key = getVideoKey(item);
    if (videoPool.has(key)) return videoPool.get(key);

    if (item.type === 'youtube') {
      const slot = document.createElement('div');
      slot.className = 'sheet-video-slot';
      const mount = document.createElement('div');
      slot.appendChild(mount);
      sheetVideoPool.appendChild(slot);

      const entry = {
        type: 'youtube',
        id: item.id,
        el: slot,
        player: null,
        ready: false,
        active: false,
        watched: false,
        state: -1
      };
      videoPool.set(key, entry);

      loadYouTubeAPI().then((YT) => {
        const host = window.location.hostname;
        const playerVars = { rel: 0, playsinline: 1 };
        if (
          window.location.origin &&
          window.location.origin !== 'null' &&
          host !== '127.0.0.1' &&
          host !== ''
        ) {
          playerVars.origin = window.location.origin;
        }

        entry.player = new YT.Player(mount, {
          videoId: item.id,
          width: '100%',
          height: '100%',
          playerVars,
          events: {
            onReady() {
              entry.ready = true;
              const iframe = entry.player.getIframe();
              if (iframe) {
                iframe.setAttribute('aria-label', item.alt || 'Project video');
                iframe.referrerPolicy = 'strict-origin-when-cross-origin';
              }
            },
            onStateChange(e) {
              entry.state = e.data;
              if (!entry.active) {
                if (e.data === YT.PlayerState.PLAYING) {
                  if (entry.watched) {
                    entry.player.pauseVideo();
                  } else {
                    recCueYouTube(entry);
                  }
                } else if (e.data === YT.PlayerState.BUFFERING) {
                  recCueYouTube(entry);
                }
                return;
              }
              if (e.data === YT.PlayerState.PLAYING) {
                entry.watched = true;
              }
            }
          }
        });
      });

      return entry;
    }

    const video = document.createElement('video');
    video.src = encodeURI(item.src);
    if (item.poster) video.poster = encodeURI(item.poster);
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    sheetVideoPool.appendChild(video);

    const entry = {
      type: 'video',
      el: video,
      active: false
    };
    videoPool.set(key, entry);
    return entry;
  }

  function deactivateEntry(entry) {
    if (!entry.active) return;
    entry.active = false;
    entry.el.classList.remove('is-active');

    if (entry.type === 'video') {
      entry.el.pause();
      return;
    }

    if (entry.ready && entry.player && window.YT) {
      const state = typeof entry.player.getPlayerState === 'function'
        ? entry.player.getPlayerState()
        : entry.state;

      if (state === window.YT.PlayerState.PLAYING) {
        entry.watched = true;
        entry.player.pauseVideo();
      } else if (state === window.YT.PlayerState.BUFFERING || !entry.watched) {
        recCueYouTube(entry);
      }
    }
  }

  function stopStageMedia() {
    videoPool.forEach((entry) => deactivateEntry(entry));
  }

  function renderGalleryItem(index) {
    if (!activeMediaList.length) return;
    activeMediaIdx = (index + activeMediaList.length) % activeMediaList.length;
    const item = activeMediaList[activeMediaIdx];

    stopStageMedia();

    if (item.type === 'youtube' || item.type === 'video') {
      sheetStatic.hidden = true;
      const entry = ensureVideoEntry(item);
      entry.active = true;
      entry.el.classList.add('is-active');

      if (
        entry.type === 'youtube' &&
        entry.ready &&
        entry.player &&
        window.YT &&
        entry.player.getPlayerState() === window.YT.PlayerState.BUFFERING
      ) {
        recCueYouTube(entry);
      }
    } else {
      sheetStatic.hidden = false;
      sheetStatic.replaceChildren();
      const img = document.createElement('img');
      img.src = encodeURI(item.src);
      img.alt = item.alt || '';
      sheetStatic.appendChild(img);
    }

    Array.from(sheetThumbs.children).forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeMediaIdx);
      btn.setAttribute('aria-pressed', i === activeMediaIdx ? 'true' : 'false');
    });
  }

  function setupGallery(project) {
    stopStageMedia();
    sheetStatic.replaceChildren();
    sheetThumbs.replaceChildren();

    if (project.media && project.media.length > 0) {
      activeMediaList = project.media.map((m, i) => ({
        ...m,
        alt: `${project.name} preview${i + 1}`
      }));

      activeMediaList.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sheet-thumb';
        const isVideo = item.type === 'video' || item.type === 'youtube';
        btn.setAttribute('aria-label', `Preview ${idx + 1}${isVideo ? ' (video)' : ''}`);

        const thumbImg = document.createElement('img');
        const thumbSrc =
          item.type === 'youtube'
            ? item.poster || `https://i.ytimg.com/vi/${encodeURIComponent(item.id)}/hqdefault.jpg`
            : item.type === 'video'
              ? item.poster || project.cover || ''
              : item.src;
        thumbImg.src = encodeURI(thumbSrc);
        thumbImg.alt = '';
        thumbImg.loading = 'lazy';
        btn.appendChild(thumbImg);

        if (isVideo) {
          const badge = document.createElement('span');
          badge.className = 'sheet-thumb-badge';
          badge.innerHTML =
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
          btn.appendChild(badge);
        }

        btn.addEventListener('click', () => renderGalleryItem(idx));
        sheetThumbs.appendChild(btn);
      });

      sheetThumbs.hidden = activeMediaList.length <= 1;
      renderGalleryItem(0);
    } else {
      activeMediaList = [];
      sheetThumbs.hidden = true;
      sheetStatic.hidden = false;
      const artSpan = document.createElement('span');
      artSpan.className = 'art';
      const url = artMap.get(project.id);
      if (url) artSpan.style.backgroundImage = `url(${url})`;
      sheetStatic.appendChild(artSpan);
    }
  }

  function openModal(project) {
    lastFocusedEl = document.activeElement;

    modal.hidden = false;
    setupGallery(project);

    document.getElementById('sheet-eyebrow').textContent =
      `${project.year} · ${project.kind} · ${project.role}`;
    document.getElementById('sheet-h').textContent = project.name;
    document.getElementById('sheet-tag').textContent = project.tagline;
    document.getElementById('sheet-sum').textContent = project.summary;

    const metricsEl = document.getElementById('sheet-metrics');
    metricsEl.replaceChildren();
    project.metrics.forEach(([value, label]) => {
      const box = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      box.append(dt, dd);
      metricsEl.appendChild(box);
    });

    const chipsEl = document.getElementById('sheet-chips');
    chipsEl.replaceChildren();
    project.stack.forEach((tech) => {
      const li = document.createElement('li');
      li.textContent = tech;
      chipsEl.appendChild(li);
    });

    const sheetActions = document.getElementById('sheet-actions');
    const sheetRepo = document.getElementById('sheet-repo');
    if (project.repo) {
      sheetRepo.href = project.repo;
      sheetActions.hidden = false;
    } else {
      sheetRepo.href = '#';
      sheetActions.hidden = true;
    }

    document.documentElement.style.overflow = 'hidden';
    sheetClose.focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    stopStageMedia();
    modal.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  modal.addEventListener('click', closeModal);
  sheetDialog.addEventListener('click', (e) => e.stopPropagation());
  sheetClose.addEventListener('click', closeModal);
  window.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowRight' && activeMediaList.length > 1) renderGalleryItem(activeMediaIdx + 1);
    if (e.key === 'ArrowLeft' && activeMediaList.length > 1) renderGalleryItem(activeMediaIdx - 1);
  });

  /* --------------------------------------------------------------------------
     Navigation Pill & Scroll-Spy
     -------------------------------------------------------------------------- */
  const navPill = document.getElementById('nav-pill');
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const dimOverlay = document.getElementById('stage-dim');

  const navEl = document.querySelector('.nav');
  const navMark = document.getElementById('nav-mark');
  const heroAvatarSlot = document.getElementById('hero-avatar-slot');
  const floatingAvatar = document.getElementById('floating-avatar');

  const HERO_SIZE = 92;
  const NAV_SIZE = 40;
  const ENTER_NAV_Y = 120;
  const EXIT_NAV_Y = 80;

  let avatarInNav = false;
  let avatarP = 0; // 0 = hero, 1 = nav
  let avatarVel = 0;
  let avatarRaf = 0;
  let lastFrameTime = 0;
  let lastSlotP = -1;

  function renderAvatar() {
    const slotP = Math.min(1, Math.max(0, avatarP));

    if (slotP !== lastSlotP) {
      lastSlotP = slotP;
      navMark.style.width = `${(NAV_SIZE * slotP).toFixed(2)}px`;
      navMark.style.marginRight = `${(6 * slotP).toFixed(2)}px`;
      navMark.classList.toggle('is-interactive', slotP > 0.85);
    }

    const heroRect = heroAvatarSlot.getBoundingClientRect();
    const navRect = navMark.getBoundingClientRect();
    const navElRect = navEl.getBoundingClientRect();

    const heroCx = heroRect.left + heroRect.width / 2;
    const heroCy = heroRect.top + heroRect.height / 2;
    const navCx = navRect.left + navRect.width / 2;
    const navCy = navElRect.top + navElRect.height / 2;

    const cx = heroCx + (navCx - heroCx) * avatarP;
    const cy = heroCy + (navCy - heroCy) * avatarP;
    const scale = 1 + (NAV_SIZE / HERO_SIZE - 1) * avatarP;

    floatingAvatar.style.transform =
      `translate3d(${(cx - HERO_SIZE / 2).toFixed(2)}px, ${(cy - HERO_SIZE / 2).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    floatingAvatar.style.borderWidth = `${(2 - 0.5 * slotP).toFixed(2)}px`;
  }

  function stepAvatarSpring(now) {
    const dt = Math.min(0.032, (now - lastFrameTime) / 1000 || 0.016);
    lastFrameTime = now;

    const target = avatarInNav ? 1 : 0;
    const stiffness = 240;
    const damping = 30;

    const force = (target - avatarP) * stiffness;
    avatarVel += (force - avatarVel * damping) * dt;
    avatarP += avatarVel * dt;

    if (Math.abs(target - avatarP) < 0.001 && Math.abs(avatarVel) < 0.001) {
      avatarP = target;
      avatarVel = 0;
      avatarRaf = 0;
      renderAvatar();
      return;
    }

    renderAvatar();
    avatarRaf = requestAnimationFrame(stepAvatarSpring);
  }

  function syncAvatar(immediate = false) {
    const y = window.scrollY;
    const nextInNav = immediate
      ? y > ENTER_NAV_Y
      : avatarInNav
        ? y > EXIT_NAV_Y
        : y > ENTER_NAV_Y;

    const stateChanged = nextInNav !== avatarInNav;
    avatarInNav = nextInNav;

    if (immediate || prefersReducedMotion()) {
      cancelAnimationFrame(avatarRaf);
      avatarRaf = 0;
      avatarP = avatarInNav ? 1 : 0;
      avatarVel = 0;
      renderAvatar();
      return;
    }

    if (stateChanged && !avatarRaf) {
      lastFrameTime = performance.now();
      avatarRaf = requestAnimationFrame(stepAvatarSpring);
    } else if (!avatarRaf) {
      renderAvatar();
    }
  }

  function updateNavPill() {
    const activeLink = navLinks.find((a) => a.dataset.nav === activeSection);
    navLinks.forEach((a) => {
      const isCurrent = a === activeLink;
      a.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        a.setAttribute('aria-current', 'true');
      } else {
        a.removeAttribute('aria-current');
      }
    });

    if (!activeLink) {
      navPill.style.opacity = '0';
      return;
    }

    navPill.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    navPill.style.width = `${activeLink.offsetWidth}px`;
    navPill.style.opacity = '1';
  }

  function updateScrollState() {
    // Dim WebGL stage as user scrolls past hero
    const progress = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.8)));
    dimOverlay.style.opacity = String(0.72 * progress);

    // Morph avatar between hero and navbar
    syncAvatar();

    // Determine active section
    let current = '';
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) {
        current = id;
      }
    }
    const nextSection = current === 'top' ? '' : current;
    if (nextSection !== activeSection) {
      activeSection = nextSection;
      updateNavPill();
    }
  }

  let scrollTicking = false;
  function onScrollOrResize() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      updateScrollState();
      updateNavPill();
    });
  }

  /* --------------------------------------------------------------------------
     Initialization
     -------------------------------------------------------------------------- */
  function init() {
    loadYouTubeAPI();
    renderProfile();
    renderWorkGrid();

    // Pointer specular highlight on buttons & mail pill
    document.querySelectorAll('[data-glow]').forEach(attachGlow);

    // Smooth anchor navigation
    document.querySelectorAll('[data-scroll]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToSection(el.dataset.scroll);
      });
    });

    // Copy email action
    document.getElementById('copy-email').addEventListener('click', () => {
      const onSuccess = () => showToast('Email address copied');
      const onFallback = () => showToast(`Copy ${profile.email} by hand`);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(profile.email).then(onSuccess, onFallback);
      } else {
        onFallback();
      }
    });

    // Mount WebGL stage
    const stageCanvas = document.getElementById('stage-canvas');
    window.BlackHoleShader.mountStage(stageCanvas);

    // Generate per-project WebGL artwork after first paint
    window.setTimeout(() => {
      const urls = window.BlackHoleShader.renderProjectArt(projects.map((p) => p.art));
      if (!urls) return;
      projects.forEach((project, idx) => {
        artMap.set(project.id, urls[idx]);
        if (project.cover) return;
        const el = document.querySelector(`[data-art-id="${project.id}"]`);
        if (el) {
          el.style.backgroundImage = `url(${urls[idx]})`;
        }
      });
    }, 60);

    // Scroll & resize listeners
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateNavPill);
    }
    syncAvatar(true);
    requestAnimationFrame(() => floatingAvatar.classList.add('is-ready'));
    updateScrollState();

    // Deep-link hash scroll on initial load
    const initialHash = location.hash.slice(1);
    if (['work', 'about', 'contact'].includes(initialHash)) {
      window.setTimeout(() => scrollToSection(initialHash), 60);
    }
  }

  init();
})();
