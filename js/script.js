"use strict";

const promoButton = document.querySelector("#promoButton");

if (promoButton) {
  promoButton.addEventListener("click", () => {
    promoButton.textContent = "Promo: Beli 2 gratis tester!";
    promoButton.classList.add("is-revealed");
    if (window.KopiNusaMotion) {
      window.KopiNusaMotion.animatePromoPop(promoButton);
    }
  });
}

function updateToggleButtonState(button, expanded) {
  if (!button) return;
  button.setAttribute("aria-expanded", expanded ? "true" : "false");
  const label = button.querySelector(".toggle-text");
  if (label) {
    label.textContent = expanded ? "Tutup detail" : "Lihat detail";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const toggleButtons = document.querySelectorAll(".btn-toggle");

  toggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".product-card");
      if (!card) return;

      const isCollapsed = card.classList.contains("collapsed");

      if (isCollapsed) {
        const container = card.closest(".product-grid") || document;
        container.querySelectorAll(".product-card").forEach((otherCard) => {
          if (otherCard !== card && !otherCard.classList.contains("collapsed")) {
            const otherBtn = otherCard.querySelector(".btn-toggle");
            updateToggleButtonState(otherBtn, false);
            if (window.KopiNusaMotion) {
              window.KopiNusaMotion.toggleFeaturedCard(otherCard, false);
            } else {
              otherCard.classList.add("collapsed");
            }
          }
        });

        updateToggleButtonState(button, true);
        if (window.KopiNusaMotion) {
          window.KopiNusaMotion.toggleFeaturedCard(card, true);
        } else {
          card.classList.remove("collapsed");
        }
      } else {
        updateToggleButtonState(button, false);
        if (window.KopiNusaMotion) {
          window.KopiNusaMotion.toggleFeaturedCard(card, false);
        } else {
          card.classList.add("collapsed");
        }
      }
    });
  });
});
