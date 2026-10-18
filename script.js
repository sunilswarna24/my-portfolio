/* ============================================================
   Portfolio Script — Siva Sunil Chandra Swarna
   Handles: scroll animations, active nav, mobile menu,
            photo fallback, staggered reveal delays
   ============================================================ */

(function () {
  'use strict';

  // ── DOM references ─────────────────────────────────────────
  const navbar     = document.getElementById('navbar');
  const navLinks   = document.getElementById('navLinks');
  const hamburger  = document.getElementById('hamburger');
  const heroImg    = document.getElementById('heroImg');
  const placeholder= document.getElementById('photoPlaceholder');
  const reveals    = document.querySelectorAll('.reveal');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const navAllLinks = document.querySelectorAll('.nav-links a');
  const sections   = document.querySelectorAll('section[id], footer[id]');

  // ── Photo: hide placeholder when real photo loads ──────────
  function hidePlaceholder() {
    if (placeholder) placeholder.style.display = 'none';
    if (heroImg) {
      heroImg.style.opacity = '1';
      heroImg.style.transition = 'opacity 0.6s ease';
    }
  }

  function showPlaceholder() {
    if (heroImg) heroImg.style.display = 'none';
    if (placeholder) placeholder.style.display = 'flex';
  }

  if (heroImg) {
    // Hide first, THEN check complete — correct order
    heroImg.style.opacity = '0';
    if (heroImg.complete && heroImg.naturalWidth > 0) {
      // Already cached/loaded — reveal immediately
      hidePlaceholder();
    } else {
      heroImg.addEventListener('load', hidePlaceholder);
      heroImg.addEventListener('error', showPlaceholder);
    }
  }

  // ── Education logos: show fallback text if image fails ────────
  document.querySelectorAll('.edu-logo-img').forEach((img) => {
    const handleLogoLoad = () => {
      const fallback = img.nextElementSibling;
      if (fallback) fallback.style.opacity = '0';
    };
    const handleLogoError = () => {
      img.style.display = 'none';
      const fallback = img.nextElementSibling;
      if (fallback) fallback.style.opacity = '0.18';
    };
    if (img.complete && img.naturalWidth > 0) {
      handleLogoLoad();
    } else if (img.complete) {
      handleLogoError();
    } else {
      img.addEventListener('load', handleLogoLoad);
      img.addEventListener('error', handleLogoError);
    }
  });

  // ── Navbar: add .scrolled class after 10px ─────────────────
  function handleNavScroll() {
    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // ── Active nav link based on scroll position ───────────────
  const observerNav = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navAnchors.forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach((sec) => observerNav.observe(sec));

  // ── Scroll-reveal: stagger children in the same section ────
  // Add incremental transition-delay to sibling .reveal elements
  // so they animate in sequence rather than all at once.
  const sectionContainers = document.querySelectorAll(
    '.about-grid, .exp-tabs, .projects-grid, .skills-grid, .r101-list, .blog-grid, .contact-inner'
  );

  sectionContainers.forEach((container) => {
    const children = container.querySelectorAll(':scope > .reveal');
    children.forEach((child, i) => {
      child.style.transitionDelay = `${i * 0.1}s`;
    });
  });

  // ── Experience tab switching ────────────────────────────────
  const expTabs   = document.querySelectorAll('.exp-tab');
  const expPanels = document.querySelectorAll('.exp-panel');

  expTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.panel;

      expTabs.forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });

      expPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.id === `exp-panel-${target}`);
      });
    });
  });

  // ── Intersection Observer for .reveal elements ─────────────
  const observerReveal = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observerReveal.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  reveals.forEach((el) => observerReveal.observe(el));

  // ── Mobile hamburger menu ───────────────────────────────────
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close menu when a nav link is clicked
  navAllLinks.forEach((a) => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // ── Smooth scroll for anchor links (polyfill for Safari) ───
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ── Hero reveal on load (no IntersectionObserver needed) ───
  window.addEventListener('load', () => {
    document.querySelectorAll('.hero .reveal').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), 200 + i * 120);
    });
  });

})();
