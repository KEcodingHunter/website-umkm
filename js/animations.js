"use strict";

(function () {
  const prefersReduced = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hasGsap = () => typeof window.gsap !== "undefined";
  const hasScrollTrigger = () => typeof window.ScrollTrigger !== "undefined";

  function refreshTriggers() {
    if (hasScrollTrigger()) {
      window.ScrollTrigger.refresh();
    }
  }

  window.KopiNusaMotion = {
    animatePromoPop(el) {
      if (!el || !hasGsap() || prefersReduced()) return;
      window.gsap.fromTo(
        el,
        { scale: 0.93 },
        { scale: 1, duration: 0.48, ease: "back.out(2.2)", overwrite: "auto", clearProps: "transform" }
      );
    },

    toggleFeaturedCard(card, shouldExpand) {
      if (!card) return;
      const body = card.querySelector(".card-body");
      if (!body) return;

      if (!hasGsap() || prefersReduced()) {
        card.classList.toggle("collapsed", !shouldExpand);
        return;
      }

      window.gsap.killTweensOf(body);

      if (shouldExpand) {
        card.classList.remove("collapsed");
        const targetHeight = body.scrollHeight;
        window.gsap.fromTo(
          body,
          { height: 0, opacity: 0 },
          {
            height: targetHeight,
            opacity: 1,
            duration: 0.38,
            ease: "power3.out",
            clearProps: "height,opacity",
            onComplete: refreshTriggers,
          }
        );
      } else {
        window.gsap.to(body, {
          height: 0,
          opacity: 0,
          duration: 0.26,
          ease: "power2.inOut",
          onComplete: () => {
            card.classList.add("collapsed");
            window.gsap.set(body, { clearProps: "height,opacity" });
            refreshTriggers();
          },
        });
      }
    },

    animateCatalogCards(container) {
      if (!container || !hasGsap()) return;
      const items = container.querySelectorAll(".js-product-card, .empty-state");
      if (!items.length) return;

      if (prefersReduced()) {
        refreshTriggers();
        return;
      }

      window.gsap.fromTo(
        items,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.46,
          stagger: 0.06,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "transform,opacity",
          onComplete: refreshTriggers,
        }
      );
    },

    animateCardRemove(el, onDone) {
      if (!el) return;
      if (!hasGsap() || prefersReduced()) {
        if (typeof onDone === "function") onDone();
        refreshTriggers();
        return;
      }

      window.gsap.to(el, {
        opacity: 0,
        scale: 0.94,
        y: -10,
        duration: 0.24,
        ease: "power2.in",
        onComplete: () => {
          if (typeof onDone === "function") onDone();
          refreshTriggers();
        },
      });
    },

    animateFeedback(el, type) {
      if (!el || !hasGsap() || prefersReduced()) return;
      if (type === "error") {
        window.gsap.fromTo(
          el,
          { x: -7 },
          { x: 0, duration: 0.44, ease: "elastic.out(1.2, 0.35)", overwrite: "auto", clearProps: "transform" }
        );
      } else {
        window.gsap.fromTo(
          el,
          { scale: 0.985, opacity: 0.72 },
          { scale: 1, opacity: 1, duration: 0.34, ease: "power2.out", overwrite: "auto", clearProps: "transform,opacity" }
        );
      }
    },
  };

  function initAnimations() {
    if (!hasGsap()) return;

    const gsap = window.gsap;
    const ST = window.ScrollTrigger;
    if (ST) {
      gsap.registerPlugin(ST);
    }

    const header = document.querySelector(".site-header");
    let progressBar = null;
    if (header && !header.querySelector(".scroll-progress-bar")) {
      progressBar = document.createElement("div");
      progressBar.className = "scroll-progress-bar";
      progressBar.setAttribute("aria-hidden", "true");
      header.appendChild(progressBar);
    }

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 48rem)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions;

        if (header && ST) {
          ST.create({
            start: "24px top",
            onEnter: () => header.classList.add("is-scrolled"),
            onLeaveBack: () => header.classList.remove("is-scrolled"),
          });
        }

        if (reduceMotion) {
          return;
        }

        if (progressBar && ST) {
          gsap.to(progressBar, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.15,
            },
          });
        }

        const hero = document.querySelector(".hero");
        if (hero) {
          const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
          const heroChildren = hero.querySelectorAll(".hero-content > *");
          const heroMedia = hero.querySelector(".hero-media");
          const heroImage = hero.querySelector(".hero-image");

          heroTl.from(hero, { y: 16, opacity: 0, duration: 0.55, clearProps: "transform,opacity" });
          if (heroChildren.length) {
            heroTl.from(
              heroChildren,
              { y: 22, opacity: 0, duration: 0.62, stagger: 0.08, clearProps: "transform,opacity" },
              "-=0.35"
            );
          }
          if (heroMedia) {
            heroTl.from(
              heroMedia,
              { clipPath: "inset(0 0 100% 0 round 18px)", duration: 0.85, ease: "expo.out", clearProps: "clipPath" },
              "-=0.5"
            );
          }
          if (heroImage) {
            heroTl.from(heroImage, { scale: 1.12, duration: 1, ease: "expo.out", clearProps: "transform" }, "<");
            if (isDesktop && ST) {
              gsap.fromTo(
                heroImage,
                { yPercent: -5 },
                {
                  yPercent: 6,
                  ease: "none",
                  scrollTrigger: {
                    trigger: hero,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.6,
                  },
                }
              );
            }
          }
        }

        const featuredSection = document.querySelector(".featured-section");
        if (featuredSection && ST) {
          const introItems = featuredSection.querySelectorAll(".section-intro > *");
          if (introItems.length) {
            gsap.from(introItems, {
              y: 18,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: featuredSection, start: "top 86%", once: true },
            });
          }
          const featuredCards = featuredSection.querySelectorAll(".product-card");
          if (featuredCards.length) {
            gsap.from(featuredCards, {
              y: 34,
              opacity: 0,
              duration: 0.72,
              stagger: 0.12,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: featuredSection.querySelector(".product-grid") || featuredSection,
                start: "top 86%",
                once: true,
              },
            });
          }
        }

        const profil = document.querySelector("#profil");
        if (profil) {
          const profilTl = gsap.timeline({ defaults: { ease: "power3.out" } });
          const frame = profil.querySelector(".profile-image-frame");
          const photo = profil.querySelector(".profile-image");
          const copy = profil.querySelectorAll(".profile-copy > *");

          if (frame) {
            profilTl.from(frame, {
              clipPath: "inset(0 100% 0 0 round 26px)",
              duration: 0.85,
              ease: "expo.out",
              clearProps: "clipPath",
            });
          }
          if (photo) {
            profilTl.from(photo, { scale: 1.1, duration: 0.95, ease: "expo.out", clearProps: "transform" }, "<");
          }
          if (copy.length) {
            profilTl.from(
              copy,
              { y: 20, opacity: 0, duration: 0.6, stagger: 0.1, clearProps: "transform,opacity" },
              "-=0.55"
            );
          }

          const keunggulanItems = document.querySelectorAll(".keunggulan-list li");
          if (keunggulanItems.length && ST) {
            gsap.from(keunggulanItems, {
              y: 22,
              opacity: 0,
              duration: 0.55,
              stagger: 0.09,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: ".keunggulan-list", start: "top 88%", once: true },
            });
          }
        }

        const produkTitle = document.querySelector("#produk-page-title");
        if (produkTitle) {
          const introSection = produkTitle.closest("section");
          if (introSection) {
            const topTargets = introSection.querySelectorAll("h1, .page-lead, .brand-highlight-box");
            gsap.from(topTargets, {
              y: 20,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
          }

          const kategoriChips = document.querySelectorAll(".kategori-pills li");
          if (kategoriChips.length) {
            gsap.from(kategoriChips, {
              y: 14,
              opacity: 0,
              duration: 0.45,
              stagger: 0.06,
              delay: 0.15,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
          }

          if (ST) {
            const pilihanCards = document.querySelectorAll('[aria-labelledby="produk-pilihan-title"] .card');
            if (pilihanCards.length) {
              gsap.from(pilihanCards, {
                y: 28,
                opacity: 0,
                duration: 0.6,
                stagger: 0.1,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: '[aria-labelledby="produk-pilihan-title"]',
                  start: "top 86%",
                  once: true,
                },
              });
            }

            const faqItems = document.querySelectorAll("#faqProduk .accordion-item");
            if (faqItems.length) {
              gsap.from(faqItems, {
                y: 18,
                opacity: 0,
                duration: 0.48,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: { trigger: "#faqProduk", start: "top 88%", once: true },
              });
            }

            const tableWrap = document.querySelector(".table-container");
            if (tableWrap) {
              gsap.from(tableWrap, {
                y: 24,
                opacity: 0,
                duration: 0.6,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: { trigger: tableWrap, start: "top 88%", once: true },
              });
            }
          }
        }

        const galleryGrid = document.querySelector(".gallery-grid");
        if (galleryGrid) {
          const headingNodes = document.querySelectorAll("main > h1, main > .page-lead");
          if (headingNodes.length) {
            gsap.from(headingNodes, {
              y: 18,
              opacity: 0,
              duration: 0.5,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
          }
          const mediaCards = galleryGrid.querySelectorAll(".media-card");
          if (mediaCards.length) {
            gsap.from(mediaCards, {
              y: 28,
              opacity: 0,
              duration: 0.68,
              stagger: 0.14,
              delay: 0.12,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
          }
          const audioBox = document.querySelector(".audio-showcase");
          if (audioBox && ST) {
            gsap.from(audioBox, {
              y: 22,
              opacity: 0,
              duration: 0.58,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: audioBox, start: "top 90%", once: true },
            });
          }
        }

        const kontakForm = document.querySelector("#form-kontak");
        if (kontakForm) {
          const kontakTop = document.querySelectorAll("main > h1, main > .page-lead, #status-form");
          const kontakTl = gsap.timeline({ defaults: { ease: "power3.out" } });
          if (kontakTop.length) {
            kontakTl.from(kontakTop, {
              y: 16,
              opacity: 0,
              duration: 0.48,
              stagger: 0.06,
              clearProps: "transform,opacity",
            });
          }
          kontakTl.from(
            kontakForm,
            { y: 22, opacity: 0, duration: 0.58, clearProps: "transform,opacity" },
            "-=0.25"
          );

          const previewBox = document.querySelector("#preview-form");
          if (previewBox && ST) {
            gsap.from(previewBox, {
              y: 18,
              opacity: 0,
              duration: 0.52,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: previewBox, start: "top 92%", once: true },
            });
          }
        }

        const kontakSingkat = document.querySelector("#kontak-singkat");
        if (kontakSingkat && ST) {
          gsap.from(kontakSingkat, {
            y: 22,
            opacity: 0,
            duration: 0.52,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: kontakSingkat, start: "top 95%", once: true },
          });
        }
      }
    );

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshTriggers);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAnimations);
  } else {
    initAnimations();
  }
})();
