/**
 * ============================================================================
 * AHMED EMBARAK SADEK AHMED — PORTFOLIO APPLICATION (ES6+ Vanilla JS)
 * Modular controllers for Theme, Hero Canvas, Role Rotator, Scroll Spy,
 * Drawer, Card Spotlight, Reveal, Project Filter/Modal, Lightbox & Contact.
 * ============================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initIcons();
  initImageFallbacks();
  const themeManager = initThemeManager();
  initHeroCanvas(themeManager, prefersReducedMotion);
  initRoleRotator(prefersReducedMotion);
  initScrollProgressAndSpy();
  initMobileDrawer();
  initCardSpotlight();
  initMagneticButtons(prefersReducedMotion);
  initScrollReveal(prefersReducedMotion);
  initProjectFilterAndModal();
  initCertificateLightbox();
  initContactSection();
  initFooterAndBackToTop();
});

/* --------------------------------------------------------------------------
   1. LUCIDE ICONS INITIALIZATION
   -------------------------------------------------------------------------- */
function initIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

/* --------------------------------------------------------------------------
   2. GRACEFUL IMAGE FALLBACK HANDLER
   -------------------------------------------------------------------------- */
function initImageFallbacks() {
  const attachFallback = (img, container) => {
    if (!img || !container) return;
    const markFallback = () => container.classList.add('is-fallback');
    const clearFallback = () => container.classList.remove('is-fallback');

    img.addEventListener('error', markFallback);
    img.addEventListener('load', () => {
      if (img.naturalWidth === 0) {
        markFallback();
      } else {
        clearFallback();
      }
    });

    if (img.complete && img.naturalWidth === 0) {
      markFallback();
    }
  };

  attachFallback(document.getElementById('profileImage'), document.getElementById('profileFrame'));

  document.querySelectorAll('.project-card__media').forEach((media) => {
    attachFallback(media.querySelector('.project-card__img'), media);
  });

  document.querySelectorAll('.certificate-card__media').forEach((media) => {
    attachFallback(media.querySelector('.certificate-card__img'), media);
  });
}

/* --------------------------------------------------------------------------
   3. THEME MANAGER (Dark Mode Strict Default + Persistence)
   -------------------------------------------------------------------------- */
function initThemeManager() {
  const STORAGE_KEY = 'aes-portfolio-theme';
  const root = document.documentElement;
  const toggleBtn = document.getElementById('themeToggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const getCurrentTheme = () => (root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  const syncToggleUI = (theme) => {
    const nextLabel = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-label', nextLabel);
      toggleBtn.setAttribute('title', nextLabel);
      toggleBtn.setAttribute('data-tooltip', nextLabel);
    }
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#080D19' : '#F4F7FC');
    }
  };

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
    syncToggleUI(theme);
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
  };

  syncToggleUI(getCurrentTheme());

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  return { getCurrentTheme };
}

/* --------------------------------------------------------------------------
   4. HERO INTERACTIVE 5G / NEURAL-NETWORK CANVAS
   -------------------------------------------------------------------------- */
function initHeroCanvas(themeManager, prefersReducedMotion) {
  const canvas = document.getElementById('heroCanvas');
  const heroSection = document.getElementById('home');
  if (!canvas || !heroSection) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  let animationFrameId = null;
  let isHeroVisible = true;

  const mouse = { x: null, y: null, radius: 130 };

  const getPalette = () => {
    const isDark = themeManager.getCurrentTheme() === 'dark';
    return isDark
      ? {
          nodePrimary: 'rgba(0, 212, 255, 0.72)',
          nodeSecondary: 'rgba(65, 105, 255, 0.72)',
          lineRgb: '0, 212, 255',
          maxLineAlpha: 0.22
        }
      : {
          nodePrimary: 'rgba(0, 127, 163, 0.55)',
          nodeSecondary: 'rgba(65, 105, 255, 0.55)',
          lineRgb: '0, 127, 163',
          maxLineAlpha: 0.16
        };
  };

  const createParticles = () => {
    const area = width * height;
    const count = Math.max(26, Math.min(72, Math.floor(area / 18000)));
    particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      radius: Math.random() * 1.8 + 1.4,
      secondary: idx % 3 === 0
    }));
  };

  const resize = () => {
    const rect = heroSection.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
    if (prefersReducedMotion) drawFrame(false);
  };

  const drawFrame = (animateMotion = true) => {
    const palette = getPalette();
    const maxDist = width < 640 ? 105 : 145;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (animateMotion) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x <= 0 || p.x >= width) p.vx *= -1;
        if (p.y <= 0 || p.y >= height) p.vy *= -1;

        if (mouse.x !== null && mouse.y !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius && dist > 0) {
            const force = (mouse.radius - dist) / mouse.radius;
            p.x += (dx / dist) * force * 1.15;
            p.y += (dy / dist) * force * 1.15;
          }
        }
      }

      // Draw connecting lines
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * palette.maxLineAlpha;
          ctx.strokeStyle = `rgba(${palette.lineRgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      // Draw node
      ctx.fillStyle = p.secondary ? palette.nodeSecondary : palette.nodePrimary;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const loop = () => {
    if (!isHeroVisible || document.hidden || prefersReducedMotion) {
      animationFrameId = null;
      return;
    }
    drawFrame(true);
    animationFrameId = window.requestAnimationFrame(loop);
  };

  const startLoop = () => {
    if (!prefersReducedMotion && !animationFrameId && isHeroVisible && !document.hidden) {
      animationFrameId = window.requestAnimationFrame(loop);
    }
  };

  const stopLoop = () => {
    if (animationFrameId) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  };

  heroSection.addEventListener('pointermove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  heroSection.addEventListener('pointerleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0].isIntersecting;
        if (isHeroVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(heroSection);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  window.addEventListener('themechange', () => {
    if (prefersReducedMotion || !animationFrameId) {
      drawFrame(false);
    }
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  resize();
  startLoop();
}

/* --------------------------------------------------------------------------
   5. DYNAMIC ROLE ROTATOR (TYPEWRITER / FADE CYCLE)
   -------------------------------------------------------------------------- */
function initRoleRotator(prefersReducedMotion) {
  const el = document.getElementById('roleRotator');
  if (!el) return;

  const roles = [
    '5G & O-RAN Optimization',
    'Autonomous AI Agents',
    'Machine Learning Engineering',
    'Cloud & Network Security'
  ];

  if (prefersReducedMotion) {
    el.textContent = roles[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = false;

  const tick = () => {
    const current = roles[roleIndex];

    if (isDeleting) {
      charIndex -= 1;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 36);
    } else {
      charIndex += 1;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        isDeleting = true;
        setTimeout(tick, 2200);
        return;
      }
      setTimeout(tick, 58);
    }
  };

  setTimeout(() => {
    isDeleting = true;
    tick();
  }, 2200);
}

/* --------------------------------------------------------------------------
   6. SCROLL PROGRESS BAR, STICKY HEADER & SCROLL-SPY
   -------------------------------------------------------------------------- */
function initScrollProgressAndSpy() {
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  const navLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));
  const sections = Array.from(document.querySelectorAll('main > section[id]'));

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) {
      progressBar.style.width = `${progress.toFixed(2)}%`;
    }
    if (header) {
      header.classList.toggle('scrolled', scrollTop > 16);
    }

    // Scroll-spy calculation based on viewport offset
    const triggerY = scrollTop + 140;
    let activeId = sections[0] ? sections[0].id : 'home';

    for (const sec of sections) {
      if (sec.offsetTop <= triggerY) {
        activeId = sec.id;
      }
    }

    // Ensure last section activates at bottom of page
    if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 24 && sections.length) {
      activeId = sections[sections.length - 1].id;
    }

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-section') === activeId);
    });
  };

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateScrollUI();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  updateScrollUI();
}

/* --------------------------------------------------------------------------
   7. MOBILE NAVIGATION DRAWER
   -------------------------------------------------------------------------- */
function initMobileDrawer() {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const backdrop = document.getElementById('mobileDrawerBackdrop');
  const closeBtn = document.getElementById('mobileDrawerClose');
  const drawerLinks = document.querySelectorAll('.mobile-nav-link, .mobile-drawer-cta');

  if (!menuBtn || !drawer || !backdrop) return;

  const openDrawer = () => {
    backdrop.hidden = false;
    window.requestAnimationFrame(() => {
      backdrop.classList.add('open');
      drawer.classList.add('open');
    });
    drawer.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('scroll-locked');
  };

  const closeDrawer = () => {
    backdrop.classList.remove('open');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('scroll-locked');
    setTimeout(() => {
      if (!drawer.classList.contains('open')) {
        backdrop.hidden = true;
      }
    }, 300);
  };

  menuBtn.addEventListener('click', () => {
    const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
    if (isExpanded) closeDrawer();
    else openDrawer();
  });

  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);

  drawerLinks.forEach((link) => link.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      closeDrawer();
    }
  });
}

/* --------------------------------------------------------------------------
   8. MOUSE-TRACKING SPOTLIGHT GLOW ON CARDS
   -------------------------------------------------------------------------- */
function initCardSpotlight() {
  const cards = document.querySelectorAll('.spotlight-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* --------------------------------------------------------------------------
   9. SUBTLE MAGNETIC FEEL ON PRIMARY CTA BUTTONS
   -------------------------------------------------------------------------- */
function initMagneticButtons(prefersReducedMotion) {
  if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = (e.clientX - rect.left - rect.width / 2) * 0.14;
      const relY = (e.clientY - rect.top - rect.height / 2) * 0.18;
      btn.style.transform = `translate(${relX.toFixed(1)}px, ${relY.toFixed(1)}px)`;
    });

    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}

/* --------------------------------------------------------------------------
   10. STAGGERED SCROLL-REVEAL ANIMATIONS
   -------------------------------------------------------------------------- */
function initScrollReveal(prefersReducedMotion) {
  const items = Array.from(document.querySelectorAll('.reveal'));
  if (!items.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  // Assign subtle stagger delays per sibling group
  const groupedParents = new Map();
  items.forEach((el) => {
    const parent = el.parentElement;
    const count = groupedParents.get(parent) || 0;
    el.style.setProperty('--reveal-delay', `${Math.min(count * 75, 300)}ms`);
    groupedParents.set(parent, count + 1);
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   11. PROJECTS CATEGORY FILTER & DETAILS MODAL
   -------------------------------------------------------------------------- */
function initProjectFilterAndModal() {
  const filterButtons = document.querySelectorAll('.filter-pill');
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/);
        const show = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Modal Elements
  const modal = document.getElementById('projectModal');
  const modalClose = document.getElementById('projectModalClose');
  const modalMedia = document.getElementById('modalMedia');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalAchievements = document.getElementById('modalAchievements');
  const modalTech = document.getElementById('modalTech');
  const modalFooter = document.getElementById('modalFooter');

  if (!modal) return;
  let lastTriggerBtn = null;

  const closeModal = () => {
    modal.classList.remove('is-open');
    document.body.classList.remove('scroll-locked');
    setTimeout(() => {
      modal.hidden = true;
      if (lastTriggerBtn) lastTriggerBtn.focus();
    }, 240);
  };

  const openModal = (card, triggerBtn) => {
    lastTriggerBtn = triggerBtn;

    const title = card.getAttribute('data-title') || '';
    const category = card.getAttribute('data-category-label') || '';
    const description = card.getAttribute('data-description') || '';
    const achievementsRaw = card.getAttribute('data-achievements') || '';
    const techRaw = card.getAttribute('data-tech') || '';
    const githubUrl = (card.getAttribute('data-github') || '').trim();

    modalCategory.textContent = category;
    modalTitle.textContent = title;
    modalDesc.textContent = description;

    // Clone project visual (photo or SVG fallback)
    modalMedia.innerHTML = '';
    const mediaContainer = card.querySelector('.project-card__media');
    if (mediaContainer && !mediaContainer.classList.contains('is-fallback')) {
      const img = mediaContainer.querySelector('.project-card__img');
      if (img) {
        const cloneImg = document.createElement('img');
        cloneImg.src = img.src;
        cloneImg.alt = img.alt;
        modalMedia.appendChild(cloneImg);
      }
    } else if (mediaContainer) {
      const svg = mediaContainer.querySelector('.media-fallback svg');
      if (svg) modalMedia.appendChild(svg.cloneNode(true));
    }

    // Achievements
    const achievements = achievementsRaw ? achievementsRaw.split('|').filter(Boolean) : [];
    modalAchievements.innerHTML = '';
    if (achievements.length) {
      modalAchievements.hidden = false;
      achievements.forEach((ach) => {
        const span = document.createElement('span');
        span.innerHTML = `<i data-lucide="trophy"></i> ${escapeHtml(ach)}`;
        modalAchievements.appendChild(span);
      });
    } else {
      modalAchievements.hidden = true;
    }

    // Tech stack
    modalTech.innerHTML = '';
    techRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((tech) => {
        const tag = document.createElement('span');
        tag.className = 'tech-tag';
        tag.textContent = tech;
        modalTech.appendChild(tag);
      });

    // Footer actions
    modalFooter.innerHTML = '';
    if (githubUrl) {
      const ghLink = document.createElement('a');
      ghLink.href = githubUrl;
      ghLink.target = '_blank';
      ghLink.rel = 'noopener noreferrer';
      ghLink.className = 'btn btn-primary btn-sm';
      ghLink.innerHTML = '<i data-lucide="github"></i><span>View on GitHub</span>';
      modalFooter.appendChild(ghLink);
    } else {
      const ghPlaceholder = document.createElement('span');
      ghPlaceholder.className = 'btn btn-outline btn-sm btn-disabled';
      ghPlaceholder.setAttribute('aria-disabled', 'true');
      ghPlaceholder.innerHTML = '<i data-lucide="github"></i><span>GitHub · Coming Soon</span>';
      modalFooter.appendChild(ghPlaceholder);
    }

    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'btn btn-glass btn-sm';
    doneBtn.textContent = 'Close';
    doneBtn.addEventListener('click', closeModal);
    modalFooter.appendChild(doneBtn);

    initIcons();

    modal.hidden = false;
    document.body.classList.add('scroll-locked');
    window.requestAnimationFrame(() => {
      modal.classList.add('is-open');
      modalClose.focus();
    });
  };

  projectCards.forEach((card) => {
    const btn = card.querySelector('.view-project-btn');
    if (btn) {
      btn.addEventListener('click', () => openModal(card, btn));
    }
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   12. CERTIFICATE GALLERY LIGHTBOX
   -------------------------------------------------------------------------- */
function initCertificateLightbox() {
  const cards = Array.from(document.querySelectorAll('.certificate-card'));
  const lightbox = document.getElementById('certLightbox');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const imgEl = document.getElementById('lightboxImage');
  const fallbackEl = document.getElementById('lightboxFallback');
  const fallbackPathEl = document.getElementById('lightboxFallbackPath');
  const badgeEl = document.getElementById('lightboxBadge');
  const counterEl = document.getElementById('lightboxCounter');
  const titleEl = document.getElementById('lightboxTitle');
  const eventEl = document.getElementById('lightboxEvent');
  const orgEl = document.getElementById('lightboxOrg');

  if (!cards.length || !lightbox) return;

  let currentIndex = 0;
  let lastFocusedCard = null;

  const renderSlide = (index) => {
    currentIndex = (index + cards.length) % cards.length;
    const card = cards[currentIndex];

    const imgSrc = card.getAttribute('data-cert-img') || '';
    const title = card.getAttribute('data-cert-title') || '';
    const event = card.getAttribute('data-cert-event') || '';
    const org = card.getAttribute('data-cert-org') || '';
    const badge = card.getAttribute('data-cert-badge') || '';

    titleEl.textContent = title;
    eventEl.textContent = event;
    orgEl.textContent = org;
    badgeEl.textContent = badge;
    counterEl.textContent = `${currentIndex + 1} / ${cards.length}`;

    imgEl.hidden = false;
    fallbackEl.hidden = true;
    imgEl.alt = title;
    imgEl.src = imgSrc;

    imgEl.onerror = () => {
      imgEl.hidden = true;
      fallbackEl.hidden = false;
      if (fallbackPathEl) fallbackPathEl.textContent = `Expected path: ${imgSrc}`;
    };

    imgEl.onload = () => {
      if (imgEl.naturalWidth === 0) {
        imgEl.hidden = true;
        fallbackEl.hidden = false;
      } else {
        imgEl.hidden = false;
        fallbackEl.hidden = true;
      }
    };
  };

  const openLightbox = (index, triggerCard) => {
    lastFocusedCard = triggerCard;
    renderSlide(index);
    lightbox.hidden = false;
    document.body.classList.add('scroll-locked');
    window.requestAnimationFrame(() => {
      lightbox.classList.add('is-open');
      closeBtn.focus();
    });
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    document.body.classList.remove('scroll-locked');
    setTimeout(() => {
      lightbox.hidden = true;
      if (lastFocusedCard) lastFocusedCard.focus();
    }, 240);
  };

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx, card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx, card);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });
}

/* --------------------------------------------------------------------------
   13. CONTACT INFO ACTIONS & FORMSPREE-READY VALIDATOR
   -------------------------------------------------------------------------- */
function initContactSection() {
  const copyBtn = document.getElementById('copyEmailBtn');
  const copyToast = document.getElementById('copyToast');

  const showToast = (msg) => {
    if (!copyToast) return;
    copyToast.textContent = msg;
    copyToast.classList.add('visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      copyToast.classList.remove('visible');
    }, 3200);
  };

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = (copyBtn.getAttribute('data-email') || '').trim();
      if (!email || email.includes('[ADD YOUR EMAIL]')) {
        showToast('Email placeholder active — update [ADD YOUR EMAIL] in index.html before publishing.');
        return;
      }

      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard.`);
      } catch (_) {
        showToast(`Email: ${email}`);
      }
    });
  }

  // Prevent jumping to top on unconfigured placeholder links
  document.querySelectorAll('[data-placeholder-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') {
        e.preventDefault();
        const type = link.getAttribute('data-placeholder-link');
        showToast(`Update the ${type} URL placeholder inside index.html to activate this link.`);
      }
    });
  });

  // Contact Form Validation & Submission
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    fullName: {
      input: document.getElementById('fullName'),
      error: document.getElementById('fullNameError'),
      validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).')
    },
    emailAddress: {
      input: document.getElementById('emailAddress'),
      error: document.getElementById('emailAddressError'),
      validate: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? '' : 'Please enter a valid email address.'
    },
    subject: {
      input: document.getElementById('subject'),
      error: document.getElementById('subjectError'),
      validate: (val) => (val.trim().length >= 3 ? '' : 'Please provide a clear subject.')
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('messageError'),
      validate: (val) => (val.trim().length >= 10 ? '' : 'Please write a message of at least 10 characters.')
    }
  };

  const feedbackEl = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitFormBtn');

  const validateField = (key) => {
    const field = fields[key];
    const message = field.validate(field.input.value);
    field.error.textContent = message;
    field.input.classList.toggle('is-invalid', Boolean(message));
    return !message;
  };

  Object.keys(fields).forEach((key) => {
    fields[key].input.addEventListener('input', () => {
      if (fields[key].input.classList.contains('is-invalid') || fields[key].input.value.trim() !== '') {
        validateField(key);
      }
    });
    fields[key].input.addEventListener('blur', () => validateField(key));
  });

  const showFeedback = (message, type) => {
    feedbackEl.hidden = false;
    feedbackEl.className = `form-feedback is-${type}`;
    feedbackEl.textContent = message;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const allValid = Object.keys(fields).every((key) => validateField(key));
    if (!allValid) {
      showFeedback('Please correct the highlighted fields before submitting.', 'error');
      return;
    }

    const actionUrl = form.getAttribute('action') || '';
    if (actionUrl.includes('YOUR_FORM_ID')) {
      showFeedback(
        'Contact form endpoint is not yet configured. Replace YOUR_FORM_ID in index.html with your Formspree form ID to enable live message delivery.',
        'info'
      );
      return;
    }

    submitBtn.disabled = true;
    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span>Sending...</span>';

    try {
      const response = await fetch(actionUrl, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        form.reset();
        Object.keys(fields).forEach((key) => {
          fields[key].input.classList.remove('is-invalid');
          fields[key].error.textContent = '';
        });
        showFeedback('Thank you! Your message has been sent successfully.', 'success');
      } else {
        showFeedback('Unable to send message right now. Please try again later or reach out via email.', 'error');
      }
    } catch (_) {
      showFeedback('Network error while sending message. Please verify your connection and try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
      initIcons();
    }
  });
}

/* --------------------------------------------------------------------------
   14. FOOTER YEAR & BACK TO TOP
   -------------------------------------------------------------------------- */
function initFooterAndBackToTop() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* --------------------------------------------------------------------------
   UTILITIES
   -------------------------------------------------------------------------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
