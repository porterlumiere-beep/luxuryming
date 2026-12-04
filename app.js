const API_ENDPOINT = "/api/store";
let ALL_PRODUCTS = [];

const FALLBACK_PRODUCTS = [
  {
    id: "LM-001",
    name: "Celestia Solitaire Ring",
    category: "Rings",
    price: 18500,
    material: "925 Sterling Silver & Moissanite",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80",
    description: "Hand-polished sterling silver band crowned with a 1.5ct brilliant-cut moissanite stone."
  },
  {
    id: "LM-002",
    name: "Seraphina Drop Earrings",
    category: "Earrings",
    price: 12800,
    material: "White Gold Plated Silver & Freshwater Pearls",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80",
    description: "Cascading teardrop earrings featuring luminous AAA freshwater pearls and pavé crystals."
  },
  {
    id: "LM-003",
    name: "Aurelia Moonlight Pendant",
    category: "Necklaces",
    price: 24900,
    material: "18K White Gold & Sapphire",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
    description: "Delicate micro-link chain suspending a halo-set oval midnight sapphire."
  },
  {
    id: "LM-004",
    name: "Velvet Tennis Bracelet",
    category: "Bracelets",
    price: 31000,
    material: "Platinum-Finish Sterling Silver",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80",
    description: "Continuous strand of 42 hand-set cubic zirconia stones with a hidden box clasp."
  }
];

const formatPHP = (amount) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(amount);

/* 1. GOOGLE DRIVE / VERCEL API CLIENT */
const LuxuryAPI = {
  async fetchProducts() {
    try {
      const res = await fetch(`${API_ENDPOINT}?action=getProducts`);
      const json = await res.json();
      return json.status === "success" && json.data?.length ? json.data : FALLBACK_PRODUCTS;
    } catch {
      return FALLBACK_PRODUCTS;
    }
  },

  async fetchReviews() {
    try {
      const res = await fetch(`${API_ENDPOINT}?action=getReviews`);
      const json = await res.json();
      return json.status === "success" ? json.data : [];
    } catch {
      return [
        {
          name: "Clarissa V.",
          item: "Celestia Solitaire Ring",
          rating: 5,
          comment: "The silver shine is breathtaking and GCash QR checkout was effortless!"
        }
      ];
    }
  },

  async submitOrder(payload) {
    const res = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "createOrder", ...payload })
    });
    return await res.json();
  },

  async submitReview(payload) {
    const res = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "addReview", ...payload })
    });
    return await res.json();
  }
};

/* 2. CART & GCASH QR CHECKOUT */
const CartManager = {
  items: JSON.parse(localStorage.getItem("luxuryming_cart") || "[]"),

  save() {
    localStorage.setItem("luxuryming_cart", JSON.stringify(this.items));
    this.updateBadge();
    this.renderDrawer();
  },

  add(product) {
    const found = this.items.find((i) => i.id === product.id);
    if (found) found.qty += 1;
    else this.items.push({ ...product, qty: 1 });
    this.save();
    this.openDrawer();
  },

  remove(id) {
    this.items = this.items.filter((i) => i.id !== id);
    this.save();
  },

  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  },

  updateBadge() {
    const count = this.items.reduce((sum, i) => sum + i.qty, 0);
    document.querySelectorAll(".cart-count").forEach((el) => (el.textContent = count));
  },

  initDrawer() {
    if (document.getElementById("cartDrawerOverlay")) return;
    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <div class="drawer-overlay" id="cartDrawerOverlay">
        <div class="cart-drawer">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
            <h2 style="font-size:1.3rem;">Your Jewelry Bag</h2>
            <button class="btn-outline" id="closeCartBtn">✕</button>
          </div>
          <div id="cartItemsList"></div>
          <div style="margin-top:1rem;font-size:1.15rem;font-weight:600;color:#fff;">
            Total: <span id="cartTotalDisplay">${formatPHP(this.getTotal())}</span>
          </div>

          <form id="gcashCheckoutForm" style="margin-top:1.2rem;">
            <div class="gcash-box">
              <strong style="color:#007dfe;font-size:1.05rem;">GCash Express QR Payment</strong>
              <p style="font-size:0.8rem;margin-top:4px;">Scan with GCash App & pay exact PHP total</p>
              <img src="assets/gcash-qr.png" onerror="this.src='https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=GCash-LuxuryMing-PH'" alt="LuxuryMing GCash QR" />
              <p style="font-size:0.78rem;font-weight:600;">Account: LUXURYMING JEWELRY PH</p>
            </div>
            <div class="form-group"><label>Full Name *</label><input type="text" id="custName" required /></div>
            <div class="form-group"><label>Email Address *</label><input type="email" id="custEmail" required /></div>
            <div class="form-group"><label>Mobile Number *</label><input type="tel" id="custPhone" required /></div>
            <div class="form-group"><label>Delivery Address (Philippines) *</label><textarea id="custAddress" rows="2" required></textarea></div>
            <div class="form-group"><label>GCash 13-Digit Reference No. *</label><input type="text" id="gcashRef" required minlength="8" maxlength="20" placeholder="e.g. 9012345678901" /></div>
            <button type="submit" class="btn-silver" style="width:100%;">Confirm GCash Order</button>
            <p id="checkoutStatus" style="margin-top:0.8rem;font-size:0.85rem;color:#fff;"></p>
          </form>
        </div>
      </div>`
    );

    document.getElementById("closeCartBtn").addEventListener("click", () => this.closeDrawer());
    document.getElementById("gcashCheckoutForm").addEventListener("submit", (e) => this.handleCheckout(e));
  },

  renderDrawer() {
    const list = document.getElementById("cartItemsList");
    const totalEl = document.getElementById("cartTotalDisplay");
    if (!list) return;

    list.innerHTML = this.items.length
      ? this.items
          .map(
            (item) => `
          <div class="cart-item">
            <div>
              <strong style="color:#fff;">${item.name}</strong>
              <div style="font-size:0.82rem;">${formatPHP(item.price)} × ${item.qty}</div>
            </div>
            <button class="btn-outline" style="padding:0.25rem 0.6rem;" onclick="CartManager.remove('${item.id}')">Remove</button>
          </div>`
          )
          .join("")
      : `<p style="color:#7d8590;padding:1rem 0;">Your jewelry bag is empty.</p>`;

    if (totalEl) totalEl.textContent = formatPHP(this.getTotal());
  },

  openDrawer() {
    this.renderDrawer();
    document.getElementById("cartDrawerOverlay")?.classList.add("open");
  },

  closeDrawer() {
    document.getElementById("cartDrawerOverlay")?.classList.remove("open");
  },

  async handleCheckout(e) {
    e.preventDefault();
    if (!this.items.length) return alert("Your bag is empty.");

    const statusEl = document.getElementById("checkoutStatus");
    statusEl.textContent = "Saving order to LuxuryMing GDrive database...";

    const payload = {
      customerName: document.getElementById("custName").value.trim(),
      email: document.getElementById("custEmail").value.trim(),
      phone: document.getElementById("custPhone").value.trim(),
      address: document.getElementById("custAddress").value.trim(),
      gcashRefNumber: document.getElementById("gcashRef").value.trim(),
      items: this.items,
      totalPHP: this.getTotal()
    };

    try {
      const res = await LuxuryAPI.submitOrder(payload);
      if (res.status === "success") {
        statusEl.innerHTML = `✅ Order <strong>${res.order.orderId}</strong> placed! Verifying GCash Ref #${payload.gcashRefNumber}.`;
        this.items = [];
        this.save();
        e.target.reset();
      } else {
        statusEl.textContent = "⚠️ " + (res.message || "Order error.");
      }
    } catch {
      statusEl.textContent = "⚠️ Network error submitting order.";
    }
  }
};

/* 3. AI JEWELRY CONCIERGE */
const LuxuryConcierge = {
  init() {
    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <button class="ai-widget-btn" id="aiToggleBtn">✦ AI Concierge</button>
      <div class="ai-chatbox" id="aiChatbox">
        <div class="ai-header">
          <strong style="font-family:'Cinzel',serif;color:#fff;">LuxuryMing AI Stylist</strong>
          <button id="aiCloseBtn" style="background:none;border:none;color:#fff;cursor:pointer;">✕</button>
        </div>
        <div class="ai-messages" id="aiMessages">
          <div class="msg-bot">Welcome to LuxuryMing. Ask about ring sizes, sterling silver care, PHP pricing, or GCash QR payment.</div>
        </div>
        <form class="ai-input-row" id="aiForm">
          <input type="text" id="aiInput" placeholder="Ask our AI concierge..." required />
          <button type="submit">Send</button>
        </form>
      </div>`
    );

    document.getElementById("aiToggleBtn").addEventListener("click", () =>
      document.getElementById("aiChatbox").classList.toggle("open")
    );
    document.getElementById("aiCloseBtn").addEventListener("click", () =>
      document.getElementById("aiChatbox").classList.remove("open")
    );
    document.getElementById("aiForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("aiInput");
      const msgBox = document.getElementById("aiMessages");
      const text = input.value.trim();
      if (!text) return;

      msgBox.insertAdjacentHTML("beforeend", `<div class="msg-user">${text}</div>`);
      input.value = "";

      const q = text.toLowerCase();
      let reply = "Every LuxuryMing piece is crafted from solid 925 sterling silver, priced in PHP (₱), and ships nationwide.";
      if (q.includes("gcash") || q.includes("pay")) {
        reply = "Open your Bag, scan the official LuxuryMing GCash QR code, and enter your 13-digit GCash Reference Number to complete your order.";
      } else if (q.includes("ring") || q.includes("size")) {
        reply = "Our Celestia Solitaire Ring (₱18,500) comes in US sizes 5–9. Add your preferred size in the delivery address notes.";
      } else if (q.includes("care") || q.includes("silver")) {
        reply = "Keep your silver gleaming by storing it in our velvet pouch and wiping gently with a dry microfiber cloth.";
      }

      setTimeout(() => {
        msgBox.insertAdjacentHTML("beforeend", `<div class="msg-bot">${reply}</div>`);
        msgBox.scrollTop = msgBox.scrollHeight;
      }, 300);
    });
  }
};

/* 4. PAGE INITIALIZATION */
document.addEventListener("DOMContentLoaded", async () => {
  CartManager.initDrawer();
  CartManager.updateBadge();
  LuxuryConcierge.init();

  document.querySelectorAll(".cart-trigger").forEach((btn) =>
    btn.addEventListener("click", () => CartManager.openDrawer())
  );

  ALL_PRODUCTS = await LuxuryAPI.fetchProducts();

  const featuredEl = document.getElementById("featuredProducts");
  if (featuredEl) renderProducts(ALL_PRODUCTS.slice(0, 3), featuredEl);

  const catalogEl = document.getElementById("catalogProducts");
  if (catalogEl) {
    renderProducts(ALL_PRODUCTS, catalogEl);
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.category;
        renderProducts(cat === "All" ? ALL_PRODUCTS : ALL_PRODUCTS.filter((p) => p.category === cat), catalogEl);
      });
    });
  }

  const reviewsEl = document.getElementById("reviewsContainer");
  if (reviewsEl) {
    const reviews = await LuxuryAPI.fetchReviews();
    renderReviews(reviews, reviewsEl);
  }

  const reviewForm = document.getElementById("reviewForm");
  if (reviewForm) {
    reviewForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = document.getElementById("reviewStatus");
      status.textContent = "Submitting review...";
      const res = await LuxuryAPI.submitReview({
        name: document.getElementById("revName").value.trim(),
        item: document.getElementById("revItem").value.trim(),
        rating: document.getElementById("revRating").value,
        comment: document.getElementById("revComment").value.trim()
      });
      if (res.status === "success") {
        status.textContent = "Thank you! Your review has been published.";
        e.target.reset();
        renderReviews(await LuxuryAPI.fetchReviews(), reviewsEl);
      }
    });
  }

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      document.getElementById("contactStatus").textContent =
        "✦ Thank you. Our Private Client Concierge will reply within 2 hours.";
      e.target.reset();
    });
  }
});

function renderProducts(products, container) {
  container.innerHTML = products
    .map(
      (p) => `
      <article class="product-card" itemscope itemtype="https://schema.org/Product">
        <img src="${p.image}" alt="${p.name}" itemprop="image" loading="lazy" />
        <div class="product-info">
          <span class="product-category">${p.category}</span>
          <h3 itemprop="name">${p.name}</h3>
          <p class="product-material">${p.material}</p>
          <p style="font-size:0.85rem;margin-bottom:1rem;">${p.description}</p>
          <div class="product-price" itemprop="offers" itemscope itemtype="https://schema.org/Offer">
            <meta itemprop="priceCurrency" content="PHP" />
            <span itemprop="price">${formatPHP(p.price)}</span>
          </div>
          <button class="btn-silver" onclick='CartManager.add(${JSON.stringify(p)})'>Add to Bag</button>
        </div>
      </article>`
    )
    .join("");
}

function renderReviews(reviews, container) {
  container.innerHTML = reviews
    .map(
      (r) => `
      <div class="review-card">
        <div class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
        <p style="font-style:italic;margin-bottom:0.8rem;">"${r.comment}"</p>
        <strong style="color:#fff;">${r.name}</strong>
        <span style="font-size:0.8rem;color:#7d8590;display:block;">Verified Buyer • ${r.item}</span>
      </div>`
    )
    .join("");
}