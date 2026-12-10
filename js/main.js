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
    showToast(b.dataset.name + " added!");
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
// ===== CART DRAWER FOR ALL PAGES =====


if (!document.getElementById("cartBtn")) {
  const cartBtn = document.createElement("button");
  cartBtn.id = "cartBtn";
  cartBtn.textContent = "🛒 Cart (0)";
  cartBtn.style.cssText = "position:fixed; top:70px; right:150px; z-index:10000; padding:8px 14px; border-radius:20px; border:none; background:#b76e79; color:#fff; cursor:pointer;";
  document.body.appendChild(cartBtn);
  cartBtn.addEventListener("click", openCart);
}

if (!document.getElementById("cartDrawer")) {
  const drawer = document.createElement("div");
  drawer.id = "cartDrawer";
  drawer.style.cssText = "display:none; position:fixed; top:0; right:0; width:320px; height:100%; background:white; z-index:10001; padding:20px; box-shadow:-4px 0 20px rgba(0,0,0,0.3); overflow-y:auto;";
  drawer.innerHTML = `
    <h2>Your Cart</h2>
    <div id="cartList"></div>
    <h3 id="cartTotal">Total: Rs 0</h3>
    <button id="checkoutWhatsApp" style="width:100%; padding:12px; background:#25D366; color:white; border:none; border-radius:10px; cursor:pointer;">Checkout on WhatsApp</button>
    <br><br>
    <button onclick="document.getElementById('cartDrawer').style.display='none'" style="width:100%; padding:10px;">Close</button>
  `;
  document.body.appendChild(drawer);
  document.getElementById("checkout on Order page").addEventListener("click", () => {
    if ( cart.length === 0) { showToast("Cart is empty!"); return; }
    let msg = "New Order from Noor Hijabs:%0A";
    let total = 0;
     cart.forEach(item => {
     msg += `${item.name} - Rs ${item.price} x ${item.qty || 1}%0A`;
      total += item.price * (item.qty || 1);
    });
    msg += `Total: Rs ${total + 250} (incl. Rs 250 delivery)`;
    window.location.href = "order.html";
  });
}

function openCart() {
  const list = document.getElementById("cartList");
  const drawer = document.getElementById("cartDrawer");
  let total = 0;
  if ( cart.length === 0) {
    list.innerHTML = "<p>Cart is empty!</p>";
  } else {
    list.innerHTML =  cart.map((item, i) => {
     total += item.price * (item.qty || 1);
const q = item.qty || 1;
return "<p>" + item.name + " - Rs " + item.price + " x " + q + " = Rs " + (item.price * q) + " <button onclick=\"removeFromCart(" + i + ")\">X</button></p>";
    }).join("");
  }
  document.getElementById("cartTotal").textContent = "Total: Rs " + (total + 250);
  drawer.style.display = "block";
}

function removeFromCart(i) {
   cart.splice(i, 1);
  localStorage.setItem("noorCart", JSON.stringify( cart));
  openCart();
  updateCartBtn();
}

function updateCartBtn() {
  const b = document.getElementById("cartBtn");
  if (b) b.textContent = "🛒 Cart (" +  cart.length + ")";
}
updateCartBtn();