const DATA_URL = "data/products.json";
const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");
const tombolFilterStok = document.querySelectorAll("[data-filter-stok]");

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

let products = [];
let activeCategory = "Semua";
let activeStock = "Semua";
let isLoading = false;
let fetchError = "";

function formatRupiah(nilai) {
  return rupiahFormatter.format(nilai);
}

function statusStok(stok) {
  if (stok === 0) {
    return { label: "Habis", className: "empty" };
  }
  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }
  return { label: "Tersedia", className: "" };
}

function hitungHargaPromo(product) {
  if (product && typeof product.diskonPersen === "number" && product.diskonPersen > 0) {
    return product.harga - (product.harga * product.diskonPersen) / 100;
  }
  return product ? product.harga : 0;
}

function labelKategori(kategori) {
  switch (kategori) {
    case "Kopi":
      return "Produk Kopi Pilihan";
    case "Bundling":
      return "Paket Hemat Seduh";
    case "Aksesoris":
      return "Perlengkapan Seduh";
    default:
      return "Produk UMKM";
  }
}

function setStatus(state, message) {
  if (!catalogStatus) {
    return;
  }
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

function createPriceElement(product) {
  const harga = document.createElement("p");
  harga.classList.add("price");

  const hargaAkhir = hitungHargaPromo(product);
  if (product.diskonPersen && product.diskonPersen > 0) {
    const promoSpan = document.createElement("span");
    promoSpan.classList.add("promo-price");
    promoSpan.textContent = formatRupiah(hargaAkhir);

    const asliSpan = document.createElement("span");
    asliSpan.classList.add("original-price");
    asliSpan.textContent = formatRupiah(product.harga);

    const diskonSpan = document.createElement("span");
    diskonSpan.classList.add("discount-badge");
    diskonSpan.textContent = `Diskon ${product.diskonPersen}%`;

    harga.append(promoSpan, asliSpan, diskonSpan);
  } else {
    harga.textContent = formatRupiah(product.harga);
  }

  return harga;
}

function createEmptyState(message) {
  const wrapper = document.createElement("div");
  wrapper.classList.add("col-12");

  const pesan = document.createElement("p");
  pesan.classList.add("empty-state");
  pesan.textContent = message;

  wrapper.append(pesan);
  return wrapper;
}

function createProductCard(product) {
  const col = document.createElement("article");
  col.classList.add("col-md-6");
  if (product.id !== undefined) {
    col.dataset.productId = String(product.id);
  }

  const card = document.createElement("div");
  card.classList.add("card", "product-card", "js-product-card", "h-100", "shadow-sm");

  if (product.gambar) {
    const img = document.createElement("img");
    img.classList.add("card-img-top", "catalog-card-image");
    img.src = product.gambar;
    img.alt = product.alt || `Foto produk ${product.nama}`;
    img.width = 400;
    img.height = 260;
    img.loading = "lazy";
    card.append(img);
  }

  const body = document.createElement("div");
  body.classList.add("card-body", "d-flex", "flex-column", "gap-2");

  const status = statusStok(product.stok);
  const badge = document.createElement("span");
  badge.classList.add("badge", "stock-badge", "align-self-start");
  if (status.className) {
    badge.classList.add(status.className);
  }
  badge.textContent = status.label;

  const nama = document.createElement("h3");
  nama.classList.add("h5", "card-title", "mb-0");
  nama.textContent = product.nama;

  const kategori = document.createElement("p");
  kategori.classList.add("category-text", "mb-0");
  kategori.textContent = `${product.kategori} — ${labelKategori(product.kategori)}`;

  const deskripsi = document.createElement("p");
  deskripsi.classList.add("card-text", "product-description", "mb-0");
  deskripsi.textContent = product.deskripsi || "";

  const harga = createPriceElement(product);
  harga.classList.add("mb-2");

  const footer = document.createElement("div");
  footer.classList.add("card-footer", "mt-auto");

  const infoStok = document.createElement("span");
  infoStok.classList.add("stock-count");
  infoStok.textContent = `Sisa stok: ${product.stok}`;

  const infoAksi = document.createElement("span");
  infoAksi.classList.add("action-tag");
  infoAksi.textContent = product.stok > 0 ? "Siap dipesan" : "Hubungi admin";

  footer.append(infoStok, infoAksi);

  const tombolSembunyikan = document.createElement("button");
  tombolSembunyikan.type = "button";
  tombolSembunyikan.classList.add("btn", "btn-sm", "btn-outline-secondary", "ghost-button", "align-self-start");
  tombolSembunyikan.textContent = "Sembunyikan";
  tombolSembunyikan.addEventListener("click", () => {
    const finishRemoval = () => {
      col.remove();
      if (produkRingkasan && produkGrid) {
        const sisaKartu = produkGrid.querySelectorAll(".js-product-card").length;
        produkRingkasan.textContent = `Kartu "${product.nama}" disembunyikan sementara (${sisaKartu} kartu tampil di layar, total data tetap ${products.length} produk).`;
      }
    };

    if (window.KopiNusaMotion) {
      window.KopiNusaMotion.animateCardRemove(col, finishRemoval);
    } else {
      finishRemoval();
    }
  });

  body.append(badge, nama, kategori, deskripsi, harga, footer, tombolSembunyikan);
  card.append(body);
  col.append(card);
  return col;
}

function renderFeaturedProduct(items) {
  if (!produkUnggulan) {
    return;
  }

  const unggulan = items.find((item) => item.unggulan === true);
  produkUnggulan.replaceChildren();

  if (!unggulan) {
    return;
  }

  const label = document.createElement("div");
  label.classList.add("featured-badge");
  label.textContent = "Rekomendasi Pilihan Barista";

  const konten = document.createElement("div");
  konten.classList.add("featured-content");

  const judul = document.createElement("h3");
  judul.textContent = unggulan.nama;

  const deskripsi = document.createElement("p");
  deskripsi.classList.add("category-text");
  deskripsi.textContent = unggulan.deskripsi || `${labelKategori(unggulan.kategori)} — Kualitas Terbaik Petungkriyono`;

  const harga = createPriceElement(unggulan);

  const infoStok = document.createElement("p");
  infoStok.classList.add("stock-info");

  const status = statusStok(unggulan.stok);
  const badgeStok = document.createElement("span");
  badgeStok.classList.add("stock-badge");
  if (status.className) {
    badgeStok.classList.add(status.className);
  }
  badgeStok.textContent = status.label;

  const teksStok = document.createTextNode(` (Stok saat ini: ${unggulan.stok})`);
  infoStok.append(badgeStok, teksStok);

  konten.append(judul, deskripsi, harga, infoStok);
  produkUnggulan.append(label, konten);
}

function buildEmptyFilterMessage(category, stock) {
  if (stock !== "Semua" && category !== "Semua") {
    return `Belum ada produk pada kategori ${category} dengan status stok "${stock}".`;
  }
  if (stock !== "Semua") {
    return `Belum ada produk dengan status stok "${stock}".`;
  }
  if (category !== "Semua") {
    return `Belum ada produk pada kategori ${category}.`;
  }
  return "Belum ada produk pada data JSON.";
}

function renderProducts(items) {
  if (!produkGrid || !produkRingkasan) {
    return;
  }

  produkGrid.replaceChildren();

  const labelKat = activeCategory === "Semua" ? "Semua kategori" : `Kategori ${activeCategory}`;
  const infoStok = activeStock === "Semua" ? "" : ` (Stok: ${activeStock})`;

  if (items.length === 0) {
    const emptyMsg = buildEmptyFilterMessage(activeCategory, activeStock);
    produkGrid.append(createEmptyState(emptyMsg));
    produkRingkasan.textContent = `${labelKat}${infoStok} menampilkan 0 produk dari ${products.length} total produk.`;
    setStatus("empty", emptyMsg);
    if (window.KopiNusaMotion) {
      window.KopiNusaMotion.animateCatalogCards(produkGrid);
    }
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  produkRingkasan.textContent = `${labelKat}${infoStok} menampilkan ${items.length} produk dari ${products.length} total produk.`;
  setStatus("success", `${products.length} produk berhasil dimuat (${items.length} ditampilkan).`);

  if (window.KopiNusaMotion) {
    window.KopiNusaMotion.animateCatalogCards(produkGrid);
  }
}

function applyFilter(category = activeCategory, stock = activeStock) {
  activeCategory = category;
  activeStock = stock;

  if (isLoading || fetchError) {
    return;
  }

  const filtered = products.filter((product) => {
    const cocokKategori = activeCategory === "Semua" || product.kategori === activeCategory;
    const cocokStok = activeStock === "Semua" || statusStok(product.stok).label === activeStock;
    return cocokKategori && cocokStok;
  });

  renderProducts(filtered);
}

function setupFilterEvents() {
  if (!produkGrid || !produkRingkasan) {
    return;
  }

  tombolFilter.forEach((button) => {
    button.addEventListener("click", (event) => {
      const target = event.currentTarget;
      tombolFilter.forEach((item) => item.classList.remove("is-active"));
      target.classList.add("is-active");
      applyFilter(target.dataset.filter ?? "Semua", activeStock);
    });
  });

  tombolFilterStok.forEach((button) => {
    button.addEventListener("click", (event) => {
      const target = event.currentTarget;
      tombolFilterStok.forEach((item) => item.classList.remove("is-active"));
      target.classList.add("is-active");
      applyFilter(activeCategory, target.dataset.filterStok ?? "Semua");
    });
  });
}

async function loadProducts(url = DATA_URL) {
  if (!produkGrid || !produkRingkasan) {
    return;
  }

  isLoading = true;
  fetchError = "";

  try {
    setStatus("loading", "Memuat data produk...");

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Format data produk harus berupa Array of Objects.");
    }

    products = data;
    isLoading = false;

    if (products.length === 0) {
      if (produkUnggulan) {
        produkUnggulan.replaceChildren();
      }
      renderProducts([]);
      setStatus("empty", "Belum ada produk pada data JSON.");
      return;
    }

    renderFeaturedProduct(products);
    applyFilter(activeCategory, activeStock);
  } catch (error) {
    isLoading = false;
    fetchError = error.message;
    products = [];
    if (produkUnggulan) {
      produkUnggulan.replaceChildren();
    }
    produkGrid.replaceChildren(createEmptyState("Gagal memuat data katalog produk."));
    produkRingkasan.textContent = "Data produk gagal dimuat.";
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  }
}

setupFilterEvents();
loadProducts();
