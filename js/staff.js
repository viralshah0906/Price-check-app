/* ---------- UTIL ---------- */
function showLoading(v) {
  document.getElementById("loading").style.display = v ? "flex" : "none";
}

function formatDate(val) {
  if (!val) return "Never";
  const d = new Date(val);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

/* ---------- STAFF ---------- */
function loadProducts() {
  showLoading(true);
  fetch(API + "?action=getProducts")
    .then(r => r.json())
    .then(data => {
      showLoading(false);
      const q = document.getElementById("search").value.toLowerCase();
      const box = document.getElementById("products");
      box.innerHTML = "";

      data
        .filter(p => p["Product Name"].toLowerCase().includes(q))
        .forEach(p => {
          const div = document.createElement("div");
          div.className = "card " + (p["Price Issue Flag"] === "Yes" ? "wrong" : "");
          div.innerHTML = `
            <div class="product-header" onclick="toggleActions(this)">
              <div class="product-name">${p["Product Name"]}</div>
              <div class="product-price">₹${p["Current Price"]}</div>
            </div>
            <div class="product-meta">
              Last verified: ${formatDate(p["Last Verified"])}
            </div>
            <div class="product-actions">
              <button onclick="priceCorrect('${p["SKU"]}')">✔ Correct</button>
              <button class="secondary" onclick="priceWrong('${p["SKU"]}')">✖ Wrong</button>
            </div>
          `;
          
          box.appendChild(div);
        });
    });
}

function priceCorrect(sku) {
  showLoading(true);
  fetch(API + "?action=priceCorrect&sku=" + encodeURIComponent(sku))
    .then(loadProducts);
}

function priceWrong(sku) {
  showLoading(true);
  fetch(API + "?action=priceWrong&sku=" + encodeURIComponent(sku))
    .then(loadProducts);
}

// ---------- PAGE INIT ----------
document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
});

// ---------- NAV ----------
function goAdmin() {
  location.href = "admin.html";
}

// toggle action
function toggleActions(headerEl) {
  const card = headerEl.closest(".card");
  if (!card) return;

  // close others
  document.querySelectorAll(".card.open").forEach(c => {
    if (c !== card) c.classList.remove("open");
  });

  // toggle current
  card.classList.toggle("open");
}
