import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const useMotionEngine = (isAppLoaded: boolean = true) => {
  useEffect(() => {
    if (!isAppLoaded) return;
    // Allow React 19 DOM mutations (e.g. HeroCompass3D mount) and body overflow release to settle
    const rafId = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        ScrollTrigger.update();
      });
    });
    return () => cancelAnimationFrame(rafId);
  }, [isAppLoaded]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let footerMouseMoveHandler: ((e: MouseEvent) => void) | null = null;
    let footerOrientationHandler: ((e: DeviceOrientationEvent) => void) | null = null;
    let compassSyncHandler: (() => void) | null = null;

    // Re-calibrate ScrollTrigger when tab wakes up from sleep or session restore (Gecko/Zen Browser Tab Unload)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      }
    };

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted || document.visibilityState === 'visible') {
        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      }
    };

    const handlePreloaderReset = () => {
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        ScrollTrigger.update();
      });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('adventure:preloader-reset', handlePreloaderReset);

    const ctx = gsap.context(() => {
      // 0. Accessible Fallback for Reduced Motion
      if (prefersReducedMotion) {
        gsap.set('#top-notch-header', { opacity: 1, visibility: 'visible' });
      }

      // ======================================================================
      // 1. HERO -> ABOUT CENTER CIRCLE PORTAL TRANSITION (CLIP-PATH BLOOM)
      // ======================================================================
      const stageWrapper = document.getElementById('hero-stage-wrapper');
      const aboutSection = document.getElementById('profile');
      const notchHeader = document.getElementById('top-notch-header');
      const expeditionsSection = document.getElementById('works');
      const mm = gsap.matchMedia();

      mm.add('(min-width: 961px)', () => {
        if (stageWrapper && aboutSection) {
        let worksLeaderSynced = false;

        const dispatchCompassWarp = (progress: number, immediate = false) => {
          const compassWarp = Math.min(1.0, Math.max(0.0, progress / 0.09));
          window.dispatchEvent(
            new CustomEvent('adventure:compass-warp', {
              detail: { progress: compassWarp, immediate: immediate || progress >= 0.18 },
            })
          );
        };

        const portalTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: stageWrapper,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.9,
            onRefresh: (self) => {
              self.animation?.progress(self.progress);
              dispatchCompassWarp(self.progress, true);
            },
            onUpdate: (self) => {
              // Coordinate 3D Compass Warp (Hero -> Black Void transition: 0.00 -> 0.09)
              dispatchCompassWarp(self.progress);

              // Coordinate Notch Dock appearance
              if (notchHeader) {
                if (self.progress > 0.065) {
                  notchHeader.classList.add('is-visible');
                  notchHeader.classList.remove('is-hidden');
                } else if (self.progress < 0.02) {
                  notchHeader.classList.remove('is-visible');
                  notchHeader.classList.add('is-hidden');
                }
              }
              // Coordinate About section pointer-events interactivity (aktif selama jeda baca Section 01)
              if (self.progress >= 0.05 && self.progress < 0.27) {
                aboutSection.classList.add('is-active');
              } else {
                aboutSection.classList.remove('is-active');
              }

              // Coordinate Expeditions stage visibility & interactivity (aktif saat Section 02 meluncur naik menutup Section 01)
              if (expeditionsSection) {
                if (self.progress >= 0.235 && self.progress < 0.995) {
                  expeditionsSection.classList.add('is-active');
                } else {
                  expeditionsSection.classList.remove('is-active');
                }
              }

              if (self.progress >= 0.489 && self.progress < 0.68 && !worksLeaderSynced) {
                worksLeaderSynced = true;
                window.dispatchEvent(new CustomEvent('adventure:works-leader-sync'));
              } else if (self.progress < 0.46 || self.progress >= 0.68) {
                worksLeaderSynced = false;
              }
            },
          },
        });

        compassSyncHandler = () => {
          if (portalTimeline.scrollTrigger) {
            dispatchCompassWarp(portalTimeline.scrollTrigger.progress, true);
          }
        };
        window.addEventListener('adventure:compass-sync-request', compassSyncHandler);

        // 1a. Reset display and ensure bio container is 100% hidden initially
        portalTimeline.set('.hero-left-col, .hero-top-bar', { opacity: 1 }, 0);
        portalTimeline.set('#profile', { display: 'flex', opacity: 0 }, 0);
        portalTimeline.set('.about-container', { opacity: 0 }, 0);
        portalTimeline.set('#works', { visibility: 'hidden', pointerEvents: 'none', display: 'none', yPercent: 100 }, 0);
        portalTimeline.set('#expeditions-swiss-container', { opacity: 1, pointerEvents: 'none' }, 0);
        portalTimeline.set('#works-cutting-mat', { autoAlpha: 0 }, 0);
        portalTimeline.set('#works-entrance-wordmark', { autoAlpha: 0, y: prefersReducedMotion ? 0 : 18, scale: prefersReducedMotion ? 1 : 0.96 }, 0);
        portalTimeline.set('#works-wordmark-solid', { autoAlpha: 1 }, 0);
        portalTimeline.set('#works-wordmark-hatch', { autoAlpha: 0 }, 0);
        portalTimeline.set('.swiss-crosshair', { autoAlpha: 0 }, 0);
        portalTimeline.set('.swiss-col-dial', { autoAlpha: 0, x: prefersReducedMotion ? 0 : -68, y: 0 }, 0);
        portalTimeline.set('#dial-hit-area', { scale: 1, transformOrigin: '50% 50%' }, 0);
        portalTimeline.set('.cad-leader-overlay', { autoAlpha: 0 }, 0);
        portalTimeline.set('.swiss-stage-top-meta', { autoAlpha: 0, y: prefersReducedMotion ? 0 : -28 }, 0);
        portalTimeline.set('.swiss-stage-bottom-meta', { autoAlpha: 0, y: prefersReducedMotion ? 0 : 30 }, 0);
        portalTimeline.set('.works-poster-stack-shell', { autoAlpha: 0, y: prefersReducedMotion ? 0 : 88, scale: prefersReducedMotion ? 1 : 0.94 }, 0);
        portalTimeline.set('#works-dial-vault-void', { scale: 0, autoAlpha: 0 }, 0);
        portalTimeline.set('#works-dial-vault', { autoAlpha: 0, y: prefersReducedMotion ? 0 : 18, pointerEvents: 'none' }, 0);

        // Konten kiri Hero (judul & bio) meredup lembut setelah keluar zona baca atas
        portalTimeline.fromTo(
          '.hero-left-col, .hero-top-bar',
          { opacity: 1 },
          {
            opacity: 0,
            duration: 0.32,
            ease: 'power1.out',
          },
          0.14
        );

        // Background hitam pekat Section 01 (#about) memudar masuk
        // Layar telah 100% solid hitam pekat pada t = 0.85
        portalTimeline.fromTo(
          aboutSection,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.65,
            ease: 'power2.inOut',
          },
          0.15
        );

        // ======================================================================
        // TOTAL BLACK VOID (t = 0.85 -> 1.30): Seluruh layar 100% HITAM PEKAT
        // Kompas 3D telah menembus layar & larut. Section Bio BELUM MUNCUL.
        // ======================================================================

        // 1b. Munculkan kontainer bio hanya SETELAH seluruh layar benar-benar hitam (t >= 1.30)
        portalTimeline.to(
          '.about-container',
          {
            opacity: 1,
            duration: 0.25,
            ease: 'power1.out',
          },
          1.30
        );

        // 1c. Entrance Tiap Elemen Section 2 (Muncul berurutan dari kegelapan total)
        portalTimeline.fromTo(
          '.about-kicker',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' },
          1.35
        );

        portalTimeline.fromTo(
          '.field-zine-card',
          { opacity: 0, y: 24, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.2)' },
          1.38
        );

        // Frame artikel bio di sisi kanan
        portalTimeline.fromTo(
          '.about-article',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.30, ease: 'power2.out' },
          1.38
        );

        // Stagger per-kata pada headline Section 2
        portalTimeline.fromTo(
          '.about-headline .about-word',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, stagger: 0.025, duration: 0.25, ease: 'power2.out' },
          1.42
        );

        // Stagger per-kata pada bio editorial Section 2
        portalTimeline.fromTo(
          '.about-lead .about-word, .about-body .about-word',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, stagger: 0.006, duration: 0.20, ease: 'power2.out' },
          1.50
        );

        // Entrance tombol Bio Toggle & Resume CTA di Section 2
        portalTimeline.fromTo(
          '.about-bio-toggle, .about-actions',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, stagger: 0.04, duration: 0.20, ease: 'power2.out' },
          1.58
        );

        // Selvagant emblem logo badge
        portalTimeline.fromTo(
          '.field-zine-logo-badge',
          { opacity: 0, scale: 0.88, y: -8 },
          { opacity: 1, scale: 1, y: 0, duration: 0.20, ease: 'power2.out' },
          1.60
        );

        // ======================================================================
        // JEDA TENANG MEMBACA SECTION 01 & PARALLAX SCROLL PADA KARTU PROFIL
        // (Diperpanjang agar ruang baca Profile 01 lega sebelum Works naik di t = 3.25)
        // ======================================================================
        portalTimeline.fromTo(
          '.field-card-wrapper',
          { y: 0 },
          {
            y: -44,
            duration: 2.00,
            ease: 'none',
          },
          1.45
        );

        // ----------------------------------------------------------------------
        // 1d. Curtain Slide-Up Transition: Section 02 meluncur naik menutup Section 01
        // ----------------------------------------------------------------------

        // Konten bio editorial meredup halus mendahului naiknya tirai Section 02 secara penuh
        portalTimeline.to(
          '.about-container',
          {
            opacity: 0,
            y: -24,
            duration: 0.36,
            ease: 'none',
          },
          3.34
        );

        // Background kanvas putih Section 02 siap solid & siapkan container works (kosong penuh)
        portalTimeline.set('#expeditions-white-canvas', { opacity: 1 }, 3.25);
        portalTimeline.set('#works', { display: 'flex', visibility: 'visible', pointerEvents: 'auto' }, 3.25);

        // Curtain Slide-Up: Lembaran Section 02 kosong meluncur naik menutup layar penuh pada t = 3.80
        portalTimeline.fromTo(
          '#works',
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: 0.55,
            ease: 'none',
          },
          3.25
        );

        // Sembunyikan Section 01 (#profile) & 3D Hero Compass setelah tirai Section 02 menutup sempurna
        portalTimeline.set('#profile', { opacity: 0, visibility: 'hidden', display: 'none' }, 3.85);
        portalTimeline.set('.hero-compass-3d-wrapper', { visibility: 'hidden', pointerEvents: 'none' }, 3.25);
        portalTimeline.set('#expeditions-swiss-container', { pointerEvents: 'auto' }, 3.95);

        // Step 1 -> 2 (t = 3.95 -> 4.70): Reveal tulisan WORKS solid besar fade in perlahan & bertahan tenang
        portalTimeline.fromTo(
          '#works-entrance-wordmark',
          { autoAlpha: 0, y: prefersReducedMotion ? 0 : 18, scale: prefersReducedMotion ? 1 : 0.96 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.50,
            ease: 'power2.out',
          },
          3.95
        );

        // Step 3a (t = 4.70 -> 5.25): Fill solid berubah perlahan menjadi garis miring diagonal
        portalTimeline.fromTo(
          '#works-wordmark-hatch',
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: 0.50,
            ease: 'power2.out',
          },
          4.70
        );
        portalTimeline.to(
          '#works-wordmark-solid',
          {
            autoAlpha: 0,
            duration: 0.52,
            ease: 'power2.inOut',
          },
          4.73
        );

        // Step 3b (t = 5.45 -> 6.10): WORKS bergaris miring memudar keluar secara perlahan digantikan latar cutting mat & crosshair
        portalTimeline.to(
          '#works-entrance-wordmark',
          {
            autoAlpha: 0,
            y: prefersReducedMotion ? 0 : -10,
            scale: prefersReducedMotion ? 1 : 1.04,
            duration: 0.65,
            ease: 'power2.inOut',
          },
          5.45
        );
        portalTimeline.fromTo(
          '#works-cutting-mat',
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: 0.58,
            ease: 'power2.out',
          },
          5.40
        );
        portalTimeline.fromTo(
          '.swiss-crosshair',
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.45, ease: 'power2.out' },
          5.48
        );

        // Step 4 (t = 6.09 -> 6.55): Dial masuk dari kiri, judul dari atas, info project dari bawah
        portalTimeline.fromTo(
          '.swiss-col-dial',
          { autoAlpha: 0, x: prefersReducedMotion ? 0 : -72 },
          {
            autoAlpha: 1,
            x: 0,
            duration: 0.40,
            ease: 'power3.out',
          },
          6.09
        );
        portalTimeline.fromTo(
          '.swiss-stage-top-meta',
          { autoAlpha: 0, y: prefersReducedMotion ? 0 : -28 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.36,
            ease: 'power3.out',
          },
          6.12
        );
        portalTimeline.fromTo(
          '.swiss-stage-bottom-meta',
          { autoAlpha: 0, y: prefersReducedMotion ? 0 : 30 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.36,
            ease: 'power3.out',
          },
          6.15
        );
        portalTimeline.fromTo(
          '.cad-leader-overlay',
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: 0.22,
            ease: 'power2.out',
          },
          6.37
        );

        // Step 5 (t = 6.31 -> 6.70): Poster project naik dari bawah & menetap pada progress 0.487
        portalTimeline.fromTo(
          '.works-poster-stack-shell',
          { autoAlpha: 0, y: prefersReducedMotion ? 0 : 96, scale: prefersReducedMotion ? 1 : 0.94 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            ease: 'power3.out',
          },
          6.31
        );

        // Unified Scroll-Coupled Poster Stack & CAD Dial Scrub (t = 6.70 -> 9.13, progress 0.487 -> 0.664)
        const worksProgressProxy = { progress: 0 };
        portalTimeline.to(
          worksProgressProxy,
          {
            progress: 1,
            duration: 2.43,
            ease: 'none',
            onUpdate: () => {
              window.dispatchEvent(
                new CustomEvent('adventure:works-progress', { detail: { progress: worksProgressProxy.progress } })
              );
            },
          },
          6.70
        );

        // ----------------------------------------------------------------------
        // 1e. Dial Spin-Warp Portal -> Darkroom All-Projects Vault (t = 9.50 -> 13.75)
        // ----------------------------------------------------------------------

        // Right editorial stage & crosshairs exit softly once Project 04 has settled (t = 9.50 -> 9.80)
        portalTimeline.to(
          '.swiss-stage-top-meta, .works-poster-stack-shell, .swiss-stage-bottom-meta, .cad-leader-overlay, .swiss-crosshair',
          {
            autoAlpha: 0,
            duration: 0.30,
            ease: 'power2.inOut',
          },
          9.50
        );

        // Dial glides cleanly to dead center of viewport BEFORE dark center void appears (t = 9.50 -> 9.95)
        portalTimeline.to(
          '.swiss-col-dial',
          {
            x: () => (window.innerWidth <= 900 || prefersReducedMotion ? 0 : window.innerWidth * 0.5),
            y: () => {
              const container = document.getElementById('expeditions-swiss-container');
              if (!container || window.innerWidth <= 900 || prefersReducedMotion) return 0;
              const cs = getComputedStyle(container);
              const pt = parseFloat(cs.paddingTop) || 0;
              const pb = parseFloat(cs.paddingBottom) || 0;
              return -((pt - pb) * 0.5);
            },
            duration: 0.45,
            ease: 'power2.inOut',
          },
          9.50
        );
        portalTimeline.to(
          '#dial-hit-area',
          {
            scale: prefersReducedMotion ? 1 : 1.08,
            transformOrigin: '50% 50%',
            duration: 0.50,
            ease: 'power2.inOut',
          },
          9.50
        );

        // Accelerating Dial Spin-Warp (t = 9.60 -> 10.63): 96deg -> 1176deg (spins faster as void opens)
        const dialWarpProxy = { progress: 0 };
        portalTimeline.to(
          dialWarpProxy,
          {
            progress: 1,
            duration: 1.03,
            ease: 'power2.in',
            onUpdate: () => {
              window.dispatchEvent(
                new CustomEvent('adventure:works-dial-warp', { detail: { progress: dialWarpProxy.progress } })
              );
            },
          },
          9.60
        );

        // Center black dot blooms ONLY AFTER dial finishes centering (t = 9.97 -> 10.63) using GPU-composited scale
        portalTimeline.set('#works-dial-vault-void', { autoAlpha: 1 }, 9.96);
        portalTimeline.fromTo(
          '#works-dial-vault-void',
          { scale: 0.002 },
          {
            scale: 1,
            duration: 0.66,
            ease: 'power2.in',
          },
          9.97
        );

        // Dissolve centered dial behind the expanding void
        portalTimeline.to(
          '.swiss-col-dial',
          {
            autoAlpha: 0,
            duration: 0.30,
            ease: 'power2.in',
          },
          10.33
        );

        // Enable Vault interactivity & reveal Swiss Ledger Index + Live Preview inside the darkroom (t = 10.67 -> 11.05)
        portalTimeline.set('#works-dial-vault', { pointerEvents: 'auto' }, 10.65);
        portalTimeline.to(
          '#works-dial-vault',
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.38,
            ease: 'power2.out',
          },
          10.67
        );
        portalTimeline.fromTo(
          '.dial-vault-row',
          { autoAlpha: 0, y: prefersReducedMotion ? 0 : 12 },
          {
            autoAlpha: 1,
            y: 0,
            stagger: 0.025,
            duration: 0.24,
            ease: 'power2.out',
          },
          10.75
        );

        // Calm browsing room inside Dial Vault before Section 4 (#skills) slides up at 0.905 (t = 12.44 -> 13.75)
        portalTimeline.to(
          '#works-dial-vault',
          {
            y: 0,
            duration: 0.50,
            ease: 'none',
          },
          13.25
        );
        }
      });

      mm.add('(max-width: 960px)', () => {
        // Natural touch-scroll flow on mobile/tablet: keep 3D compass assembled at Hero
        window.dispatchEvent(
          new CustomEvent('adventure:compass-warp', {
            detail: { progress: 0, immediate: true },
          })
        );

        if (aboutSection) {
          gsap.fromTo(
            '.field-card-wrapper',
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: 'power2.out',
              scrollTrigger: { trigger: aboutSection, start: 'top 80%', once: true },
            }
          );

          gsap.fromTo(
            '.about-headline .about-word, .about-lead .about-word',
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.012,
              duration: 0.4,
              ease: 'power2.out',
              scrollTrigger: { trigger: aboutSection, start: 'top 76%', once: true },
            }
          );

          gsap.fromTo(
            '.about-bio-toggle, .about-actions',
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.06,
              duration: 0.4,
              ease: 'power2.out',
              scrollTrigger: { trigger: aboutSection, start: 'top 70%', once: true },
            }
          );
        }

        if (expeditionsSection) {
          gsap.set(
            '#works-dial-vault, .works-white-canvas, .expeditions-swiss-container, .works-poster-stack-shell, .swiss-stage-top-meta, .swiss-left-project-info, .swiss-stage-heading-badge, .swiss-bottom-info',
            { clearProps: 'transform,opacity,visibility,pointerEvents' }
          );
        }
      });

      // ======================================================================
      // 4. SELECTED EXPEDITIONS -> FIELD ARSENAL TRANSITION (DOSSIER SHEET OVERLAP)
      // ======================================================================
      const arsenalSection = document.getElementById('skills') || document.getElementById('arsenal') || document.getElementById('field-arsenal');
      if (arsenalSection) {

        // 4c. Centered Header & Tagline Stagger Entrance
        gsap.fromTo(
          '.arsenal-header > *',
          { autoAlpha: 0, y: 28 },
          {
            autoAlpha: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.85,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: arsenalSection,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        // 4d. Pillar Tab Buttons Stagger Entrance
        gsap.fromTo(
          '.arsenal-tab-btn',
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            stagger: 0.06,
            duration: 0.55,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.arsenal-control-bar',
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        // 4e. Accordion Gallery Panels 3D Stagger Reveal (Desktop) / Direct Render (Mobile)
        const isMobileScreen = window.innerWidth <= 768;
        if (!isMobileScreen) {
          gsap.fromTo(
            '.ag-panel',
            { autoAlpha: 0, y: 48, scale: 0.96, rotateX: 6 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              rotateX: 0,
              stagger: 0.14,
              duration: 0.95,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: '.arsenal-gallery-wrapper',
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        } else {
          gsap.set('.ag-panel', { autoAlpha: 1, y: 0, scale: 1, rotateX: 0 });
        }
      }

      // ======================================================================
      // 4b. VISITOR LOGBOOK HEADER REVEAL (MATCHING SKILLS HEADER)
      // ======================================================================
      const logbookSection = document.getElementById('logbook');
      if (logbookSection && !prefersReducedMotion) {
        gsap.fromTo(
          '.logbook-header-left > *, .logbook-header-right',
          { autoAlpha: 0, y: 28 },
          {
            autoAlpha: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.85,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: logbookSection,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // ======================================================================
      // 5. FOOTER MULTI-STAGE ENTRANCE & LAYERED CHOREOGRAPHY
      // ======================================================================
      const footerSection = document.getElementById('footer');
      if (footerSection) {
        // 5a. Marquee Ribbon slide & fade in
        gsap.from('.footer-marquee-ribbon', {
          scrollTrigger: {
            trigger: footerSection,
            start: 'top 92%',
            toggleActions: 'play none none reverse',
          },
          y: -22,
          opacity: 0,
          duration: 1.1,
          ease: 'power2.out',
        });

        // 5b. 4-Column Colophon stagger entrance (Lebih lama dan anggun)
        gsap.from('.footer-identity-col, .footer-journal-col, .footer-col', {
          scrollTrigger: {
            trigger: '.footer-container',
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
          y: 40,
          opacity: 0,
          stagger: 0.16,
          duration: 1.0,
          ease: 'power2.out',
        });

        // 5c. Landscape Stage: Multi-layer individual entrances & parallax
        const landscapeStage = document.querySelector('.footer-landscape-stage');
        if (landscapeStage) {
          // Layer 1: Background mountain sky soft zoom & fade
          gsap.from('.footer-landscape-bg', {
            scrollTrigger: {
              trigger: landscapeStage,
              start: 'top bottom+=60',
              toggleActions: 'play none none reverse',
            },
            scale: 1.08,
            opacity: 0,
            duration: 1.6,
            ease: 'power2.out',
          });

          // Layer 3: Foreground hill with mossy CRT monitor
          gsap.from('.footer-landscape-fg', {
            scrollTrigger: {
              trigger: landscapeStage,
              start: 'top bottom',
              toggleActions: 'play none none reverse',
            },
            y: 55,
            opacity: 0,
            duration: 1.3,
            ease: 'power2.out',
          });

          // Layer 2 & 4: Coordinated Finale Timeline (Aktif saat landscape stage terlihat)
          // 1. SLVGNT turun berurutan dari atas ke balik bukit
          // 2. Setelah SLVGNT selesai mendarat, badge ALL RIGHTS RESERVED naik dari bawah di tengah
          const isMobileViewport = window.matchMedia('(max-width: 768px)').matches;
          const charTarget = isMobileViewport
            ? '.footer-landscape-wordmark--mobile .slvgnt-char'
            : '.footer-landscape-wordmark--desktop .slvgnt-char';

          const finaleTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: landscapeStage,
              start: 'top+=20% bottom',
              toggleActions: 'play none none reverse',
            },
          });

          // Step 1: SLVGNT vector characters drop down majestically & smoothly from above
          finaleTimeline.fromTo(
            charTarget,
            { y: -60, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              stagger: 0.08,
              duration: 1.0,
              ease: 'power3.out',
            },
            0
          );

          // Step 2: Frosted glass copyright badge rises straight up after SLVGNT lands
          finaleTimeline.fromTo(
            '.footer-stage-copyright',
            {
              y: 40,
              opacity: 0,
            },
            {
              y: 0,
              opacity: 1,
              duration: 0.95,
              ease: 'power3.out',
            },
            0.90 // Dimulai tepat saat karakter SLVGNT mendarat mantap
          );

          // Background sky parallax scrub as user scrolls the landscape
          gsap.to('.footer-landscape-bg', {
            yPercent: -5,
            ease: 'none',
            scrollTrigger: {
              trigger: landscapeStage,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 0.4,
            },
          });

          // 5d. Interactive 3D Cursor-Dependent Parallax on Landscape Diorama
          // Note: SLVGNT stands firmly anchored as the monumental baseline behind the hills
          const prefersReduced =
            typeof window !== 'undefined' && window.matchMedia
              ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
              : false;

          let isLandscapeVisible = false;
          let landscapeObserver: IntersectionObserver | null = null;
          let updateCachedRect: (() => void) | null = null;

          if (!prefersReduced) {
            const stageEl = landscapeStage as HTMLElement;
            const bgX = gsap.quickTo('.footer-landscape-bg', 'x', { duration: 0.9, ease: 'power2.out' });
            const bgY = gsap.quickTo('.footer-landscape-bg', 'y', { duration: 0.9, ease: 'power2.out' });
            const fgX = gsap.quickTo('.footer-landscape-fg', 'x', { duration: 0.5, ease: 'power2.out' });
            const fgY = gsap.quickTo('.footer-landscape-fg', 'y', { duration: 0.5, ease: 'power2.out' });
            const copyrightX = gsap.quickTo('.footer-stage-copyright', 'x', { duration: 0.4, ease: 'power2.out' });
            const copyrightY = gsap.quickTo('.footer-stage-copyright', 'y', { duration: 0.4, ease: 'power2.out' });

            landscapeObserver = new IntersectionObserver(
              ([entry]) => {
                isLandscapeVisible = entry.isIntersecting;
              },
              { rootMargin: '50px 0px 50px 0px' }
            );
            landscapeObserver.observe(stageEl);

            let cachedRect = stageEl.getBoundingClientRect();
            updateCachedRect = () => {
              if (isLandscapeVisible) {
                cachedRect = stageEl.getBoundingClientRect();
              }
            };
            window.addEventListener('resize', updateCachedRect, { passive: true });
            window.addEventListener('scroll', updateCachedRect, { passive: true });

            const handleFooterMouseMove = (e: MouseEvent) => {
              if (!isLandscapeVisible) return;

              const normX = ((e.clientX - cachedRect.left) / cachedRect.width - 0.5) * 2;
              const normY = ((e.clientY - cachedRect.top) / cachedRect.height - 0.5) * 2;

              bgX(normX * -18);
              bgY(normY * -10);
              fgX(normX * 10);
              fgY(normY * 6);
              copyrightX(normX * 16);
              copyrightY(normY * 12);
            };

              footerMouseMoveHandler = handleFooterMouseMove;
            window.addEventListener('mousemove', footerMouseMoveHandler, { passive: true });

            // Mobile Device Orientation Parallax for Footer Landscape (Calibrated diorama depth with safe bleed bounds)
            const handleFooterOrientation = (e: DeviceOrientationEvent) => {
              if (!isLandscapeVisible || e.gamma === null || e.beta === null) return;
              const normX = Math.max(-1, Math.min(1, e.gamma / 22));
              const normY = Math.max(-1, Math.min(1, (e.beta - 45) / 22));

              bgX(normX * -34);
              bgY(normY * -20);
              fgX(normX * 24);
              fgY(normY * 16);
              copyrightX(normX * 28);
              copyrightY(normY * 18);
            };

            footerOrientationHandler = handleFooterOrientation;
            if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
              window.addEventListener('deviceorientation', footerOrientationHandler, { passive: true });
            }
          }
        }
      }
    });

    return () => {
      ctx.revert();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('adventure:preloader-reset', handlePreloaderReset);
      if (compassSyncHandler) {
        window.removeEventListener('adventure:compass-sync-request', compassSyncHandler);
      }
      if (footerMouseMoveHandler) {
        window.removeEventListener('mousemove', footerMouseMoveHandler);
      }
      if (footerOrientationHandler) {
        window.removeEventListener('deviceorientation', footerOrientationHandler);
      }
    };
  }, []);
};
