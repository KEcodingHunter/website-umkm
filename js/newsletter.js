"use strict";

const formNewsletter = document.querySelector("#form-newsletter");
const inputNewsletter = document.querySelector("#newsletter-email");
const feedbackNewsletter = document.querySelector("#newsletter-feedback");
const NEWSLETTER_STORAGE_KEY = "kopi-nusa-newsletter-email";

if (formNewsletter && inputNewsletter) {
  try {
    const saved = localStorage.getItem(NEWSLETTER_STORAGE_KEY);
    if (saved) {
      inputNewsletter.value = saved;
    }
  } catch (e) {
    console.warn("Storage newsletter tidak dapat dibaca.", e);
  }

  formNewsletter.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!inputNewsletter.checkValidity()) {
      if (feedbackNewsletter) {
        feedbackNewsletter.textContent = "Masukkan format email yang valid.";
      }
      inputNewsletter.focus();
      return;
    }

    try {
      localStorage.setItem(NEWSLETTER_STORAGE_KEY, inputNewsletter.value.trim());
      if (feedbackNewsletter) {
        feedbackNewsletter.textContent = "Terima kasih, email berhasil disimpan.";
      }
    } catch (err) {
      console.warn("Storage newsletter tidak dapat disimpan.", err);
    }
  });
}
