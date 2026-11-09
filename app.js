const products = [
  {
    id: 1,
    name: "Napa",
    generic: "Paracetamol · 500 mg",
    vendor: "Lazz Pharma",
    price: 12,
    rx: false,
  },
  {
    id: 2,
    name: "Napa Extra",
    generic: "Paracetamol + Caffeine · 500/65 mg",
    vendor: "Tamanna Pharmacy",
    price: 25,
    rx: false,
  },
  {
    id: 3,
    name: "Seclo",
    generic: "Omeprazole · 20 mg",
    vendor: "Lazz Pharma",
    price: 60,
    rx: false,
  },
  {
    id: 4,
    name: "Sergel",
    generic: "Esomeprazole · 20 mg",
    vendor: "Gulshan Health Care",
    price: 70,
    rx: false,
  },
  {
    id: 5,
    name: "Fexo",
    generic: "Fexofenadine · 120 mg",
    vendor: "Banani Pharma Point",
    price: 90,
    rx: false,
  },
  {
    id: 6,
    name: "Ceevit",
    generic: "Vitamin C · 250 mg",
    vendor: "Tamanna Pharmacy",
    price: 45,
    rx: false,
  },
  {
    id: 7,
    name: "Comet",
    generic: "Metformin · 500 mg",
    vendor: "Uttara Medicine Corner",
    price: 50,
    rx: true,
  },
  {
    id: 8,
    name: "Orsaline-N",
    generic: "Oral Rehydration Salt · Sachet",
    vendor: "Lazz Pharma",
    price: 6,
    rx: false,
  },
];

const STORAGE_KEY = "carrykori_cart";
let cart = loadCart();

const grid = document.getElementById("medicine-grid");
const noResult = document.getElementById("no-result");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const seeAll = document.getElementById("see-all");
const areaSelect = document.getElementById("area-select");
const cartCount = document.getElementById("cart-count");
const cartItemsEl = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const rxNote = document.getElementById("rx-note");
const drawer = document.getElementById("cart-drawer");
const overlay = document.getElementById("overlay");
const checkoutBtn = document.getElementById("checkout-btn");

/* ---------- Cart storage ---------- */
function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (e) {}
}

/* ---------- Render medicines ---------- */
function renderProducts(list) {
  grid.innerHTML = list
    .map(
      (p) => `
    <article class="medicine-card">
      <div class="med-img"><svg class="icon"><use href="#i-pill"/></svg></div>
      <div class="med-top">
        <h3 class="med-name">${p.name}</h3>
        ${p.rx ? '<span class="rx-badge">Rx</span>' : ""}
      </div>
      <p class="med-generic">${p.generic}</p>
      <p class="med-vendor">${p.vendor}</p>
      <div class="med-bottom">
        <span class="med-price"><small>৳</small>${p.price}</span>
        <button class="btn-add" data-id="${p.id}">Add to cart</button>
      </div>
    </article>`,
    )
    .join("");
  noResult.hidden = list.length > 0;
}

/* ---------- Cart logic ---------- */
function addToCart(id) {
  const item = cart.find((c) => c.id === id);
  if (item) {
    item.qty += 1;
  } else {
    cart.push({ id: id, qty: 1 });
  }
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  saveCart();
  renderCart();
}

function renderCart() {
  const totalQty = cart.reduce((sum, c) => sum + c.qty, 0);
  cartCount.textContent = totalQty;
  cartCount.classList.toggle("show", totalQty > 0);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    cartTotal.textContent = "৳0";
    rxNote.hidden = true;
    checkoutBtn.disabled = true;
    return;
  }

  let total = 0;
  let hasRx = false;

  cartItemsEl.innerHTML = cart
    .map((c) => {
      const p = products.find((x) => x.id === c.id);
      total += p.price * c.qty;
      if (p.rx) hasRx = true;
      return `
      <div class="cart-item">
        <div class="cart-item-icon"><svg class="icon icon-lg"><use href="#i-pill"/></svg></div>
        <div class="cart-item-info">
          <h4>${p.name}</h4>
          <span>৳${p.price} × ${c.qty} = ৳${p.price * c.qty}</span>
        </div>
        <div class="qty">
          <button data-action="minus" data-id="${p.id}" aria-label="Decrease">−</button>
          <span>${c.qty}</span>
          <button data-action="plus" data-id="${p.id}" aria-label="Increase">+</button>
        </div>
      </div>`;
    })
    .join("");

  cartTotal.textContent = "৳" + total;
  rxNote.hidden = !hasRx;
  checkoutBtn.disabled = false;
}

/* ---------- Drawer open/close ---------- */
function openCart() {
  drawer.classList.add("open");
  overlay.classList.add("show");
}

function closeCart() {
  drawer.classList.remove("open");
  overlay.classList.remove("show");
}

/* ---------- Events ---------- */
grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-add");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
  btn.textContent = "Added ✓";
  setTimeout(() => (btn.textContent = "Add to cart"), 900);
});

cartItemsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  changeQty(id, btn.dataset.action === "plus" ? 1 : -1);
});

document.getElementById("cart-open").addEventListener("click", openCart);
document.getElementById("cart-close").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

checkoutBtn.addEventListener("click", () => {
  alert("Order placed! Your medicine will arrive in 30 minutes.");
  cart = [];
  saveCart();
  renderCart();
  closeCart();
});

/* Search */
function filterProducts() {
  const q = searchInput.value.trim().toLowerCase();
  const result = products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) || p.generic.toLowerCase().includes(q),
  );
  renderProducts(result);
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  filterProducts();
  document.getElementById("popular").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", filterProducts);

seeAll.addEventListener("click", (e) => {
  e.preventDefault();
  searchInput.value = "";
  renderProducts(products);
});

/* Area select */
areaSelect.addEventListener("change", () => {
  const area = areaSelect.value;
  document.getElementById("hero-area-text").textContent =
    "30 min delivery in " + area;
  document.getElementById("pharmacy-title").textContent =
    "Nearby Pharmacies in " + area;
});

/* ---------- Init ---------- */
renderProducts(products);
renderCart();
