// ===== JSN - FULL FIX - PASTE WHOLE main.js =====
let cart = JSON.parse(localStorage.getItem("cart") || "[]");
function saveCart(){ localStorage.setItem("cart", JSON.stringify(cart)); }

// --- 1. CARD ONLY ON SHOP + NOT FIXED ON SCROLL ---
const allCardBtns = [...document.querySelectorAll("button, a")].filter(b => b.textContent.trim().startsWith("CARD"));
const isShop = window.location.href.includes("shop");
allCardBtns.forEach(btn => {
  if (!isShop) { btn.style.display = "none"; return; }
  // Fix: CARD stays at TOP only, NOT fixed/sticky
  btn.style.position = "static";
  btn.style.top = "auto";
  btn.style.right = "auto";
  btn.style.zIndex = "auto";
});
// On scroll down, hide CARD. On top, show CARD
window.addEventListener("scroll", () => {
  if (!isShop) return;
  allCardBtns.forEach(btn => btn.style.display = window.scrollY > 100 ? "none" : "");
});

// --- 2. RENDER CART - COUNT + TOTAL + DELETE ---
function renderCart(){
  let count = 0, total = 0;
  cart.forEach(i => { const q = i.qty || 1; count += q; total += i.price * q; });
  // CARD (2)
  allCardBtns.forEach(b => b.textContent = `CARD (${count})`);
  const totalEl = document.getElementById("cartTotal") || document.getElementById("cart-total");
  if (totalEl) totalEl.textContent = "Total: Rs " + total;
  const itemsEl = document.getElementById("cartItems") || document.getElementById("cart-items") || document.getElementById("cartItemsList");
  if (itemsEl) {
    itemsEl.innerHTML = "";
    cart.forEach((item, idx) => {
      const q = item.qty || 1;
      const d = document.createElement("div");
      d.innerHTML = `${item.name} - Rs ${item.price} x ${q} = Rs ${item.price*q} <button onclick="removeItem(${idx})">Remove</button>`;
      itemsEl.appendChild(d);
    });
    if (cart.length === 0) itemsEl.innerHTML = "Cart is empty";
  }
}
function removeItem(idx){ cart.splice(idx,1); saveCart(); renderCart(); }
window.removeItem = removeItem;

// --- 3. ADD TO CARD ---
function addToCart(name, price){
  const f = cart.find(i => i.name === name);
  if (f) f.qty = (f.qty || 1) + 1; else cart.push({name, price, qty:1});
  saveCart(); renderCart();
  alert(name + " added to CARD!");
}
document.querySelectorAll("button, a").forEach(btn => {
  const t = btn.textContent.trim().toLowerCase();
  if (t.includes("add to card") || t.includes("add to cart")) {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const card = btn.closest(".product-card") || btn.closest("div");
      const name = btn.dataset.name || card?.querySelector("h3")?.textContent?.trim() || "Hijab";
      const priceText = btn.dataset.price || card?.textContent?.match(/Rs\s*(\d+)/)?.[1] || "1200";
      addToCart(name, Number(priceText));
    });
  }
});

// --- 4. CHECKOUT -> ORDER PAGE ---
document.querySelectorAll("button, a").forEach(btn => {
  if (btn.textContent.toLowerCase().includes("checkout")) {
    btn.textContent = "Checkout - Go to Order";
    btn.addEventListener("click", (e) => { e.preventDefault(); window.location.href = "order.html"; });
  }
});

// --- 5. SEARCH - ONLY THAT CATEGORY ---
const searchInput = document.getElementById("searchInput") || document.getElementById("search") || document.querySelector("input[placeholder*='earch']");
if (searchInput) {
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.toLowerCase().trim();
    // Hide/show products
    document.querySelectorAll(".product-card").forEach(card => {
      card.style.display = card.textContent.toLowerCase().includes(q) ? "" : "none";
    });
    // Hide headings + sections with no visible products
    document.querySelectorAll("h2, h3").forEach(h => {
      if (h.closest(".product-card")) return;
      const parent = h.parentElement;
      const cards = parent.querySelectorAll(".product-card");
      if (cards.length === 0) return;
      const visible = [...cards].filter(c => c.style.display !== "none");
      h.style.display = visible.length ? "" : "none";
      // Also hide section wrapper if all hidden
      if (parent.classList.contains("category") || parent.tagName === "SECTION") {
        parent.style.display = visible.length ? "" : "none";
      }
    });
  });
}

// --- 6. QUICK VIEW - MAKE IT WORK ---
// Create modal once
let modal = document.getElementById("quickViewModal");
if (!modal) {
  modal = document.createElement("div");
  modal.id = "quickViewModal";
  modal.style.cssText = "display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:white;padding:20px;z-index:9999;border-radius:10px;box-shadow:0 0 20px rgba(0,0,0,0.3);max-width:90%;";
  modal.innerHTML = `<div id="quickViewContent"></div><br><button onclick="document.getElementById('quickViewModal').style.display='none'">Close</button>`;
  document.body.appendChild(modal);
}
document.querySelectorAll("button, a").forEach(btn => {
  if (btn.textContent.trim().toLowerCase().includes("quick view") || btn.textContent.trim().toLowerCase().includes("view hijab")) {
    btn.style.pointerEvents = "auto";
    btn.style.cursor = "pointer";
    btn.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const card = btn.closest(".product-card") || btn.closest("div");
      const name = card?.querySelector("h3")?.textContent?.trim() || "Hijab";
      const price = card?.textContent?.match(/Rs\s*\d+/)?.[0] || "Rs 1200";
      const img = card?.querySelector("img")?.src || "";
      document.getElementById("quickViewContent").innerHTML = `<h3>${name}</h3><p>${price}</p>${img ? `<img src="${img}" style="width:200px;">` : ""}<p>Beautiful premium hijab. Available in stock.</p>`;
      modal.style.display = "block";
    });
  }
});

renderCart();