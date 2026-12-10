// AUTO DARK BUTTON FOR ALL PAGES
if (!document.getElementById("darkToggle")) {
  const btn = document.createElement("button");
  btn.id = "darkToggle";
  btn.textContent = "🌙 Dark Mode";
  btn.style.cssText = "position:fixed; top:10px; right:10px; z-index:10000; padding:8px 14px; border-radius:20px; border:none; background:#333; color:#fff; cursor:pointer;";
  document.body.appendChild(btn);
}
// Auto-add buttons to ALL cards
document.querySelectorAll(".card").forEach(card => {
   const nameEl = card.querySelector("h3");
  const priceEl = card.querySelector(".price");
  if (!nameEl || !priceEl) return;
  const name = nameEl.textContent;
  const price = priceEl.textContent.replace(/[^0-9]/g, "");
  const btn1 = document.createElement("button");
  btn1.className = "add-btn";
  btn1.dataset.name = name;
  btn1.dataset.price = price;
  btn1.textContent = "Add to Cart";
  const btn2 = document.createElement("button");
  btn2.className = "quick-btn";
  btn2.dataset.name = name;
  btn2.dataset.price = price;
  btn2.textContent = "Quick View";
  card.append(btn1, btn2);
});
// main.js - shows or hides the menu on small screens
const btn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
if (btn && nav) {
  btn.addEventListener("click", function () {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
}

// ===== ADDED NOW - 5 Real JS Features =====

// 1. LIVE SEARCH
const searchInput = document.getElementById("searchInput");
if (searchInput) {
  searchInput.addEventListener("input", () => {
    const word = searchInput.value.toLowerCase();
    document.querySelectorAll(".card").forEach(p => {
      p.style.display = p.textContent.toLowerCase().includes(word) ? "" : "none";
    });
  });
}

// 2. CART + TOTAL + localStorage
let cart = JSON.parse(localStorage.getItem("noorCart")) || [];
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
function updateCart() {
  const total = cart.reduce((s, i) => s + i.price, 0);
  if (cartCountEl) cartCountEl.textContent = cart.length;
  if (cartTotalEl) cartTotalEl.textContent = "Rs " + total;
  localStorage.setItem("noorCart", JSON.stringify(cart));
}
document.querySelectorAll(".add-btn").forEach(b => {
  b.addEventListener("click", () => {
    cart.push({ name: b.dataset.name, price: Number(b.dataset.price) });
    updateCart();
    alert(b.dataset.name + " added!");
  });
});
updateCart();

// 3. ORDER CALCULATOR
const qtyInput = document.getElementById("qty");
const productSelect = document.getElementById("product");
const finalPriceEl = document.getElementById("finalPrice");
function updateTotal() {
  if (!qtyInput || !finalPriceEl) return;
  let price = 1200;
  if (productSelect) {
    const text = productSelect.options[productSelect.selectedIndex].text;
    const match = text.match(/Rs\s*(\d+)/);
    if (match) price = parseInt(match[1]);
  }
  const qty = Number(qtyInput.value) || 0;
  finalPriceEl.textContent = "Total: Rs " + (qty * price + 250);
}
if (qtyInput) qtyInput.addEventListener("input", updateTotal);
if (productSelect) productSelect.addEventListener("change", updateTotal);
updateTotal();


// 4. DARK MODE
const toggleBtn = document.getElementById("darkToggle");
if (localStorage.getItem("mode") === "dark") document.body.classList.add("dark");
if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("mode", document.body.classList.contains("dark") ? "dark" : "light");
  });
}

// 5. QUICK VIEW MODAL
const modal = document.getElementById("quickModal");
const modalText = document.getElementById("modalText");
const closeModal = document.getElementById("closeModal");
document.querySelectorAll(".quick-btn").forEach(b => {
  b.addEventListener("click", () => {
    if (modal && modalText) {
      modalText.textContent = b.dataset.name + " - Rs " + b.dataset.price;
      modal.style.display = "block";
    }
  });
});
if (closeModal && modal) closeModal.addEventListener("click", () => modal.style.display = "none");
