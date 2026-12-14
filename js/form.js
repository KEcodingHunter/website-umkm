"use strict";

const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#status-form");
const preferensiInfo = document.querySelector("#preferensi-info");
const btnSimpanPreferensi = document.querySelector("#btn-simpan-preferensi");
const btnHapusPreferensi = document.querySelector("#btn-hapus-preferensi");

const fields = ["nama", "email", "telepon", "paket", "pesan", "setuju"]
  .map((id) => document.querySelector(`#${id}`))
  .filter(Boolean);
const topikInputs = document.querySelectorAll('input[name="topik"]');
const STORAGE_KEY = "kopi-nusa-preferensi-kontak";

function getFieldError(field) {
  const validity = field.validity;

  if (validity.valueMissing) {
    if (field.id === "setuju") {
      return "Konfirmasi persetujuan wajib dicentang.";
    }
    if (field.id === "paket") {
      return "Pilih paket yang diminati.";
    }
    return "Bagian ini wajib diisi.";
  }
  if (validity.typeMismatch) {
    return "Format data belum sesuai (contoh email: nama@domain.com).";
  }
  if (validity.tooShort) {
    return `Isi minimal ${field.minLength} karakter (saat ini ${field.value.length} karakter).`;
  }
  if (validity.patternMismatch) {
    return "Format nomor telepon belum sesuai (gunakan format Indonesia, contoh: 081234567890).";
  }

  return "";
}

function tampilkanError(field, pesan) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setCustomValidity(pesan);
  field.setAttribute("aria-invalid", pesan ? "true" : "false");

  if (error) {
    error.textContent = pesan;
  }
}

function validasiField(field) {
  field.setCustomValidity("");
  const pesan = getFieldError(field);
  tampilkanError(field, pesan);
  return pesan === "";
}

function validasiTopik() {
  const adaTerpilih = Array.from(topikInputs).some((input) => input.checked);
  const topikError = document.querySelector("#topik-error");
  if (!adaTerpilih) {
    if (topikError) {
      topikError.textContent = "Pilih topik pertanyaan.";
    }
    topikInputs.forEach((input) => input.setAttribute("aria-invalid", "true"));
    return false;
  }
  if (topikError) {
    topikError.textContent = "";
  }
  topikInputs.forEach((input) => input.setAttribute("aria-invalid", "false"));
  return true;
}

function setFormFeedback(state, message) {
  if (!formFeedback) return;
  formFeedback.textContent = message;
  formFeedback.classList.remove("success", "error");
  if (state === "success" || state === "error") {
    formFeedback.classList.add(state);
  }
  if (window.KopiNusaMotion && (state === "success" || state === "error")) {
    window.KopiNusaMotion.animateFeedback(formFeedback, state);
  }
}

function tampilkanPreview() {
  if (!form || !preview) return;
  const data = new FormData(form);
  preview.textContent = [
    `Nama: ${data.get("nama")}`,
    `Email: ${data.get("email")}`,
    `Telepon: ${data.get("telepon")}`,
    `Paket: ${data.get("paket")}`,
    `Topik: ${data.get("topik")}`,
    `Pesan: ${data.get("pesan")}`,
    `Persetujuan: ${data.get("setuju") ? "Disetujui" : "Belum disetujui"}`,
  ].join("\n");

  setFormFeedback("success", "Form valid. Preview berhasil dibuat.");
  if (window.KopiNusaMotion) {
    window.KopiNusaMotion.animateFeedback(preview, "success");
  }
}

function simpanPreferensi() {
  if (!form) return;
  const data = new FormData(form);
  const preferensi = {
    paket: data.get("paket") || "",
    topik: data.get("topik") || "",
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
    if (preferensiInfo) {
      preferensiInfo.textContent = `Preferensi tersimpan (Paket: "${preferensi.paket || "-"}", Topik: "${preferensi.topik || "-"}") pada ${new Date(preferensi.updatedAt).toLocaleTimeString("id-ID")}.`;
    }
    setFormFeedback("success", "Preferensi kontak berhasil disimpan ke localStorage.");
  } catch (error) {
    console.warn("Gagal menyimpan preferensi ke localStorage.", error);
  }
}

function muatPreferensi() {
  try {
    const tersimpan = localStorage.getItem(STORAGE_KEY);
    if (!tersimpan) {
      if (preferensiInfo) {
        preferensiInfo.textContent = "Preferensi belum tersimpan di browser.";
      }
      return;
    }

    const preferensi = JSON.parse(tersimpan);
    const selectPaket = document.querySelector("#paket");
    if (selectPaket && preferensi.paket) {
      selectPaket.value = preferensi.paket;
    }
    if (preferensi.topik) {
      const radioTopik = document.querySelector(`input[name="topik"][value="${preferensi.topik}"]`);
      if (radioTopik) {
        radioTopik.checked = true;
      }
    }
    if (preferensiInfo) {
      preferensiInfo.textContent = `Preferensi dimuat: Paket "${preferensi.paket || "-"}", Topik "${preferensi.topik || "-"}".`;
    }
  } catch (error) {
    console.warn("Preferensi tidak valid.", error);
    localStorage.removeItem(STORAGE_KEY);
    if (preferensiInfo) {
      preferensiInfo.textContent = "Data preferensi rusak telah dibersihkan.";
    }
  }
}

function hapusPreferensi() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    const selectPaket = document.querySelector("#paket");
    if (selectPaket) selectPaket.value = "";
    topikInputs.forEach((input) => (input.checked = false));
    if (preferensiInfo) {
      preferensiInfo.textContent = "Preferensi kosong dan tidak error.";
    }
    setFormFeedback("neutral", "Preferensi lokal berhasil dihapus.");
  } catch (error) {
    console.warn("Gagal menghapus preferensi.", error);
  }
}

if (form) {
  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        validasiField(field);
      }
    });
    field.addEventListener("blur", () => {
      validasiField(field);
    });
  });

  topikInputs.forEach((input) => {
    input.addEventListener("change", () => {
      validasiTopik();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const semuaValid = fields.every((field) => validasiField(field));
    const topikValid = validasiTopik();

    if (!semuaValid || !topikValid || !form.checkValidity()) {
      setFormFeedback("error", "Periksa kembali bagian yang ditandai.");
      form.reportValidity();
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    tampilkanPreview();
    simpanPreferensi();
  });

  if (btnSimpanPreferensi) {
    btnSimpanPreferensi.addEventListener("click", () => {
      simpanPreferensi();
    });
  }

  if (btnHapusPreferensi) {
    btnHapusPreferensi.addEventListener("click", () => {
      hapusPreferensi();
    });
  }

  muatPreferensi();
}
