const CART_STORAGE_KEY = "cart";

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (_) {
    return [];
  }
}

let cart = readCart();

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function formatPrice(value) {
  return `Rs ${Number(value).toLocaleString("en-PK")}`;
}

function getProductCard(element) {
  return element.closest(".product-card") || element.closest(".card");
}

function getProductName(card) {
  return card?.querySelector("h3")?.textContent?.trim() || "Hijab";
}

function getProductPrice(card) {
  const priceText = card?.querySelector(".price")?.textContent || "";
  const priceMatch = priceText.match(/([\d,]+)/);
  if (priceMatch) return Number(priceMatch[1].replace(/,/g, ""));

  const dataPrice = Number(card?.dataset?.price);
  return Number.isFinite(dataPrice) && dataPrice > 0 ? dataPrice : 1200;
}

function setupMenu() {
  const menuButton = document.getElementById("menuBtn");
  const navigation = document.getElementById("nav");
  if (!menuButton || !navigation) return;

  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

function setupDarkMode() {
  let button = document.getElementById("darkToggle");
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") document.body.classList.add("dark");

  if (!button) {
    button = document.createElement("button");
    button.id = "darkToggle";
    button.type = "button";
    const headerBar = document.querySelector(".bar");
    if (headerBar) headerBar.appendChild(button);
  } else {
    const headerBar = document.querySelector(".bar");
    if (headerBar && button.parentElement !== headerBar) {
      headerBar.appendChild(button);
    }
  }

  button.type = "button";
  button.classList.add("theme-toggle");

  function updateThemeButton() {
    const isDark = document.body.classList.contains("dark");
    const action = isDark ? "light" : "dark";
    const icon = isDark ? "fa-sun" : "fa-moon";
    button.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i>`;
    button.setAttribute("aria-label", `Switch to ${action} mode`);
    button.title = `Switch to ${action} mode`;
  }

  updateThemeButton();
  button.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    updateThemeButton();
  });
}

function setupCart() {
  const isShop = /(^|\/)shop\.html(?:$|\?|#)/i.test(window.location.pathname);

  if (isShop) {
    const controls = document.querySelector(".wrap");
    let cartButton = document.getElementById("cartButton");

    if (controls && !cartButton) {
      cartButton = document.createElement("button");
      cartButton.id = "cartButton";
      cartButton.type = "button";
      cartButton.className = "btn small";
      controls.insertBefore(cartButton, controls.querySelector("h2"));
    }

    if (cartButton) {
      cartButton.style.margin = "0 0.5rem 1rem 0";
      cartButton.addEventListener("click", () => {
        const items = document.getElementById("cartItems");
        if (items) items.scrollIntoView({ behavior: "smooth", block: "center" });
        else window.location.href = "order.html";
      });
    }

    if (!document.getElementById("cartItems")) {
      const cartItems = document.createElement("div");
      cartItems.id = "cartItems";
      cartItems.style.marginBottom = "1rem";
      const cartHost = document.querySelector(".wrap");
      cartHost?.appendChild(cartItems);
    }
  }

  renderCart();
}

function renderCart() {
  let count = 0;
  let total = 0;

  cart.forEach(item => {
    const quantity = Number(item.qty) || 1;
    count += quantity;
    total += Number(item.price) * quantity;
  });

  const cartButton = document.getElementById("cartButton");
  if (cartButton) cartButton.textContent = `CARD (${count})`;

  const countElement = document.getElementById("cartCount");
  if (countElement) countElement.textContent = String(count);

  const totalElement = document.getElementById("cartTotal") || document.getElementById("cart-total");
  if (totalElement) totalElement.textContent = `Total: ${formatPrice(total)}`;

  const itemsElement =
    document.getElementById("cartItems") ||
    document.getElementById("cart-items") ||
    document.getElementById("cartItemsList");

  if (itemsElement) {
    itemsElement.replaceChildren();

    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Cart is empty";
      itemsElement.appendChild(empty);
    } else {
      cart.forEach((item, index) => {
        const row = document.createElement("div");
        row.style.margin = "0.35rem 0";
        const quantity = Number(item.qty) || 1;
        row.textContent = `${item.name} - ${formatPrice(item.price)} x ${quantity} = ${formatPrice(item.price * quantity)} `;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn small";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", () => removeItem(index));
        row.appendChild(removeButton);
        itemsElement.appendChild(row);
      });
    }
  }
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function addToCart(name, price) {
  const numericPrice = Number(price);
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty = (Number(existing.qty) || 1) + 1;
  } else {
    cart.push({ name, price: Number.isFinite(numericPrice) ? numericPrice : 1200, qty: 1 });
  }
  saveCart();
  renderCart();
}

function setupShopActions() {
  if (!/(^|\/)shop\.html(?:$|\?|#)/i.test(window.location.pathname)) return;

  const cards = document.querySelectorAll(".card");

  cards.forEach(card => {
    const name = getProductName(card);
    const price = getProductPrice(card);

    if (card.querySelector("[data-cart-action]")) return;

    const actions = document.createElement("div");
    actions.style.marginTop = "0.75rem";

    const cartButton = document.createElement("button");
    cartButton.type = "button";
    cartButton.className = "btn small";
    cartButton.dataset.cartAction = "true";
    cartButton.textContent = "Add to Cart";
    cartButton.addEventListener("click", () => addToCart(name, price));

    const quickButton = document.createElement("button");
    quickButton.type = "button";
    quickButton.className = "btn small";
    quickButton.dataset.quickAction = "true";
    quickButton.textContent = "Quick View";
    quickButton.style.marginLeft = "0.5rem";
    quickButton.addEventListener("click", () => openQuickView(card));

    actions.append(cartButton, quickButton);
    card.appendChild(actions);
  });
}

function openQuickView(card) {
  let modal = document.getElementById("quickViewModal");
  if (!modal) modal = document.getElementById("quickModal");

  if (modal) {
    if (modal.id === "quickViewModal") {
      const content = modal.querySelector("#quickViewContent");
      if (content) {
        const image = card.querySelector("img")?.src || "";
        content.innerHTML =
          `<h3>${getProductName(card)}</h3><p>${formatPrice(getProductPrice(card))}</p>` +
          (image ? `<img src="${image}" alt="${getProductName(card)}" style="width:200px;">` : "") +
          "<p>Beautiful premium product. Available in stock.</p>";
      }
    } else {
      const text = document.getElementById("modalText");
      if (text) text.textContent = `${getProductName(card)} - ${formatPrice(getProductPrice(card))}`;
    }
  } else {
    modal = document.createElement("div");
    modal.id = "quickViewModal";
    modal.style.cssText =
      "display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:white;padding:20px;z-index:9999;border-radius:10px;box-shadow:0 0 20px rgba(0,0,0,0.3);max-width:90%;";
    modal.innerHTML =
      '<div id="quickViewContent"></div><br><button type="button" id="closeQuickView">Close</button>';
    document.body.appendChild(modal);

    const content = modal.querySelector("#quickViewContent");
    content.innerHTML =
      `<h3>${getProductName(card)}</h3><p>${formatPrice(getProductPrice(card))}</p>`;
  }

  modal.style.display = "block";
  const close = document.getElementById("closeModal") || document.getElementById("closeQuickView");
  if (close && !close.dataset.quickViewBound) {
    close.dataset.quickViewBound = "true";
    close.addEventListener("click", () => {
      modal.style.display = "none";
    });
  }
}

function setupSearch() {
  const searchInput =
    document.getElementById("searchInput") ||
    document.getElementById("search") ||
    document.querySelector("input[placeholder*='earch']");
  if (!searchInput) return;

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();

    document.querySelectorAll(".card").forEach(card => {
      card.style.display = card.textContent.toLowerCase().includes(query) ? "" : "none";
    });

    document.querySelectorAll("h2").forEach(heading => {
      const nextElement = heading.nextElementSibling;
      if (!nextElement?.classList.contains("grid")) return;
      const visibleCard = [...nextElement.querySelectorAll(".card")]
        .some(card => card.style.display !== "none");
      heading.style.display = visibleCard ? "" : "none";
      nextElement.style.display = visibleCard ? "" : "none";
    });
  });
}

function setupOrderPage() {
  const productSelect = document.getElementById("product");
  const quantityInput = document.getElementById("qty");
  const finalPrice = document.getElementById("finalPrice");
  if (!productSelect) return;

  const prices = {
    "Dusty Rose Georgette Hijab": 750,
    "Ivory Georgette Hijab": 750,
    "Olive Georgette Hijab": 700,
    "Sage Chiffon Hijab": 950,
    "Sky Blue Chiffon Hijab": 950,
    "Blush Chiffon Hijab": 900,
    "Plum Silk Hijab": 1000,
    "Champagne Silk Hijab": 900,
    "Mocha Jersey Hijab": 1200,
    "Charcoal Jersey Hijab": 1000,
    "Classic Black Niqab": 1500,
    "Two-Layer Navy Niqab": 1300,
    "Soft Grey Niqab": 1300,
    "Brown Niqab": 1500
  };

  const chosen = new URLSearchParams(window.location.search).get("product");
  if (chosen) {
    const matchingOption = [...productSelect.options].find(option =>
      option.value === chosen || option.textContent === chosen
    );
    if (matchingOption) productSelect.value = matchingOption.value;
  }

  function updatePrice() {
    const quantity = Math.max(1, Number(quantityInput?.value) || 1);
    const unitPrice = prices[productSelect.value] || 0;
    if (finalPrice) finalPrice.textContent = `Total: ${formatPrice(unitPrice * quantity)}`;
  }

  productSelect.addEventListener("change", updatePrice);
  quantityInput?.addEventListener("input", updatePrice);
  updatePrice();
}

function initialize() {
  setupMenu();
  setupDarkMode();
  setupCart();
  setupShopActions();
  setupSearch();
  setupOrderPage();
}

window.removeItem = removeItem;
window.addToCart = addToCart;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialize);
} else {
  initialize();
}