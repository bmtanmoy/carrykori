// CarryKori — interactions (no libraries needed)
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* 1. Insert the scooter rider SVG everywhere it is needed */
  const tpl = $("#riderTpl");
  $$("[data-rider]").forEach((slot) =>
    slot.appendChild(tpl.content.cloneNode(true)),
  );

  /* 2. Splash intro -> reveal site */
  const splash = $("#splash");
  document.body.classList.add("no-scroll");
  window.addEventListener("load", () => {
    setTimeout(() => {
      splash.classList.add("is-done");
      document.body.classList.remove("no-scroll");
      revealNow();
    }, 2300);
  });

  /* 3. Nav: sticky shadow + mobile menu */
  const nav = $("#nav"),
    burger = $("#burger"),
    links = $("#navLinks");
  const onScroll = () => nav.classList.toggle("is-stuck", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open);
  });
  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      links.classList.remove("is-open");
      burger.classList.remove("is-open");
    }
  });

  /* 4. Reveal on scroll */
  const items = $$(".reveal");
  const io =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) =>
            entries.forEach((en) => {
              if (en.isIntersecting) {
                en.target.classList.add("is-in");
                io.unobserve(en.target);
              }
            }),
          { threshold: 0.12 },
        )
      : null;
  items.forEach((el) => (io ? io.observe(el) : el.classList.add("is-in")));
  function revealNow() {
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight)
        el.classList.add("is-in");
    });
  }

  /* 5. Toast */
  const toast = $("#toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2800);
  }

  /* 6. Shop: category filter + search */
  const cards = $$("#productGrid .card"),
    chips = $$(".chip"),
    emptyMsg = $("#emptyMsg");
  let activeCat = "all",
    query = "";
  function applyFilter() {
    let shown = 0;
    cards.forEach((c) => {
      const ok =
        (activeCat === "all" || c.dataset.cat === activeCat) &&
        c.dataset.name.toLowerCase().includes(query);
      c.classList.toggle("is-hidden", !ok);
      if (ok) shown++;
    });
    emptyMsg.hidden = shown > 0;
  }
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      activeCat = chip.dataset.cat;
      applyFilter();
    }),
  );
  $("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    query = $("#searchInput").value.trim().toLowerCase();
    activeCat = "all";
    chips.forEach((c) =>
      c.classList.toggle("is-active", c.dataset.cat === "all"),
    );
    applyFilter();
    $("#shop").scrollIntoView({ behavior: "smooth" });
  });

  /* 7. Cart (saved in this browser) */
  const drawer = $("#drawer"),
    overlay = $("#overlay"),
    list = $("#cartList");
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem("ck_cart")) || [];
  } catch (e) {
    cart = [];
  }
  const taka = (n) => "৳ " + n.toLocaleString("en-US");
  function saveCart() {
    try {
      localStorage.setItem("ck_cart", JSON.stringify(cart));
    } catch (e) {}
  }
  function renderCart() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const total = cart.reduce((s, i) => s + i.qty * i.price, 0);
    const badge = $("#cartCount");
    badge.textContent = count;
    badge.classList.remove("bump");
    void badge.offsetWidth;
    badge.classList.add("bump");
    $("#cartTotal").textContent = taka(total);
    $("#cartEmpty").hidden = cart.length > 0;
    list.innerHTML = cart
      .map(
        (i, idx) => `
      <li><span>${i.name}<small>${taka(i.price)} each</small></span>
        <span class="qty"><button data-dec="${idx}" aria-label="Less">−</button>${i.qty}<button data-inc="${idx}" aria-label="More">+</button></span></li>`,
      )
      .join("");
    saveCart();
  }
  function setDrawer(open) {
    drawer.classList.toggle("is-open", open);
    overlay.classList.toggle("is-open", open);
  }
  $("#cartOpen").addEventListener("click", () => setDrawer(true));
  $("#cartClose").addEventListener("click", () => setDrawer(false));
  overlay.addEventListener("click", () => setDrawer(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawer(false);
  });

  $("#productGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const card = btn.closest(".card");
    const price = parseInt(
      card.querySelector("strong").textContent.replace(/\D/g, ""),
      10,
    );
    const name = card.dataset.name;
    const found = cart.find((i) => i.name === name);
    found ? found.qty++ : cart.push({ name, price, qty: 1 });
    renderCart();
    showToast(name + " added to cart");
  });
  list.addEventListener("click", (e) => {
    const inc = e.target.dataset.inc,
      dec = e.target.dataset.dec;
    if (inc !== undefined) cart[inc].qty++;
    if (dec !== undefined && --cart[dec].qty <= 0) cart.splice(dec, 1);
    renderCart();
  });
  $("#checkout").addEventListener("click", () => {
    if (!cart.length) return showToast("Add some medicine first");
    // TODO: connect to your backend / payment here
    cart = [];
    renderCart();
    setDrawer(false);
    showToast("Order placed! Your rider will be on the way (demo).");
  });
  renderCart();

  /* 8. Forms (demo — connect to a backend later) */
  $("#rxFile").addEventListener("change", (e) => {
    $("#rxName").textContent = e.target.files[0]
      ? e.target.files[0].name
      : "Tap to upload prescription";
  });
  $("#rxForm").addEventListener("submit", (e) => {
    e.preventDefault();
    e.target.reset();
    $("#rxName").textContent = "Tap to upload prescription";
    showToast("Prescription sent! A pharmacist will check it.");
  });
  $("#pharmacyForm").addEventListener("submit", (e) => {
    e.preventDefault();
    e.target.reset();
    showToast("Thanks! We will contact you to verify your pharmacy.");
  });

  /* 9. Hero ETA countdown (demo loop) */
  const etaMin = $("#etaMin"),
    etaBar = $("#etaBar");
  let eta = 30;
  setInterval(() => {
    eta = eta <= 1 ? 30 : eta - 1;
    etaMin.textContent = eta;
    etaBar.style.width = ((30 - eta) / 30) * 100 + "%";
  }, 1500);

  /* 10. Tracking demo loop */
  const steps = $$("#trackSteps li"),
    fill = $("#trackFill"),
    rider = $("#trackRider");
  let s = 0;
  function trackTo(i) {
    steps.forEach((el, idx) => el.classList.toggle("is-on", idx <= i));
    const pct = (i / (steps.length - 1)) * 100;
    fill.style.width = pct + "%";
    rider.style.left = pct + "%";
  }
  trackTo(0);
  setInterval(() => {
    s = (s + 1) % steps.length;
    trackTo(s);
  }, 2600);

  /* 11. Footer year */
  $("#year").textContent = new Date().getFullYear();
})();
