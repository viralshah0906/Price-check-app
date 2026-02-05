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

/* ---------- AUTH ---------- */
function openLogin() {
  document.getElementById("loginModal").style.display = "flex";
}

function closeLogin() {
  document.getElementById("loginModal").style.display = "none";
}

function login() {
  const pass = document.getElementById("adminPass").value;
  showLoading(true);

  fetch(API + "?action=adminLogin&password=" + encodeURIComponent(pass))
    .then(r => r.json())
    .then(res => {
      showLoading(false);
      if (res.success) {
        localStorage.setItem("adminPass", pass);
        closeLogin();
        initAdmin();
      } else {
        alert("Wrong password");
      }
    });
}

function logout() {
  localStorage.removeItem("adminPass");
  location.reload();
  logout2();
}

function isLoggedIn() {
  return !!localStorage.getItem("adminPass");
}

/* ---------- ADMIN INIT ---------- */
function initAdmin() {
  document.getElementById("adminBtn").textContent = "Logout";
  document.getElementById("adminBtn").onclick = logout;
  document.getElementById("adminPanel").style.display = "block";
  loadAdminProducts();
}

/* ---------- ADMIN DATA ---------- */
function loadAdminProducts() {
  showLoading(true);
  fetch(API + "?action=getProducts")
    .then(r => r.json())
    .then(data => {
      showLoading(false);
      const box = document.getElementById("adminProducts");
      box.innerHTML = "";

      data
        .filter(p => p["Price Issue Flag"] === "Yes")
        .forEach(p => {
          const div = document.createElement("div");
          div.className = "card wrong";
          div.innerHTML = `
            <div class="product-header" onclick="toggleActions(this)">
              <div class="product-name">${p["Product Name"]}</div>
              <div class="product-price">₹${p["Current Price"]}</div>
            </div>

            <div class="product-meta">
              Last verified: ${formatDate(p["Last Verified"])}
            </div>

            <div class="product-actions">
              <input type="number" id="price-${p["SKU"]}" value="${p["Current Price"]}">
              <button onclick="updatePrice('${p["SKU"]}')">Verify</button>
              <button class="secondary" onclick="deleteProduct('${p["SKU"]}')">Delete</button>
            </div>
          `;

          box.appendChild(div);
        });

      if (!box.innerHTML) {
        box.innerHTML = "<i>No reported issues 🎉</i>";
      }
    });
}

/* ---------- ADMIN ACTIONS ---------- */
function updatePrice(sku) {
  const price = document.getElementById("price-" + sku).value;
  const pass = localStorage.getItem("adminPass");

  showLoading(true);
  fetch(
    API +
      `?action=updatePrice&sku=${encodeURIComponent(sku)}&price=${encodeURIComponent(
        price
      )}&password=${encodeURIComponent(pass)}`
  ).then(() => {
    showLoading(false);
    loadAdminProducts();
  });
}

function addProduct() {
  const sku = document.getElementById("newSku").value;
  const name = document.getElementById("newName").value;
  const price = document.getElementById("newPrice").value;
  const pass = localStorage.getItem("adminPass");

  if (!sku || !name || !price) {
    alert("Fill all fields");
    return;
  }

  showLoading(true);
  fetch(
    API +
      `?action=addProduct&sku=${encodeURIComponent(sku)}&name=${encodeURIComponent(
        name
      )}&price=${encodeURIComponent(price)}&password=${encodeURIComponent(pass)}`
  )
    .then(r => r.json())
    .then(() => {
      document.getElementById("newSku").value = "";
      document.getElementById("newName").value = "";
      document.getElementById("newPrice").value = "";
      showLoading(false);
      loadAdminProducts();
    });
}

function deleteProduct(sku) {
  if (!confirm("Delete product?")) return;

  const pass = localStorage.getItem("adminPass");

  showLoading(true);
  fetch(
    API +
      `?action=deleteProduct&sku=${encodeURIComponent(sku)}&password=${encodeURIComponent(
        pass
      )}`
  ).then(() => {
    showLoading(false);
    loadAdminProducts();
  });
}

/* ---------- INIT ---------- */
if (isLoggedIn()) {
  initAdmin();
}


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
            <div class="product-header">
              <div class="product-name">${p["Product Name"]}</div>
              <div class="product-price">₹${p["Current Price"]}</div>
            </div>
            <div class="product-meta">
              Last verified: ${formatDate(p["Last Verified"])}
            </div>
          `;
          
          box.appendChild(div);
        });
    });
}
// ---------- PAGE INIT ----------
document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
});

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

// ---------- NAV ----------
function logout2() {
  location.href = "index.html";
}