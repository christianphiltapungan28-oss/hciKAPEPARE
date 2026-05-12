document.addEventListener("DOMContentLoaded", () => {

  // ── EmailJS Setup ──────────────────────────────────────────
  // 🔧 REPLACE these with your actual EmailJS credentials
  const EMAILJS_PUBLIC_KEY  = "YOUR_PUBLC_KEY";   // from EmailJS dashboard
  const EMAILJS_SERVICE_ID  = "YOUR_SERVICE_ID";   // e.g. "service_abc123"
  const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";  // e.g. "template_xyz789"

  emailjs.init(EMAILJS_PUBLIC_KEY);

  const form      = document.getElementById("contact-form");
  const btnText   = document.getElementById("btn-text");
  const submitBtn = document.getElementById("submit-btn");
  const status    = document.getElementById("form-status");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // loading state
    btnText.textContent = "Sending...";
    submitBtn.disabled = true;
    status.textContent = "";
    status.className = "form-status";

    const templateParams = {
      from_name: document.getElementById("name").value,
      message:   document.getElementById("message").value,
    };

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
      .then(() => {
        status.textContent = "✅ Message sent! We'll get back to you soon.";
        status.classList.add("success");
        form.reset();
      })
      .catch((error) => {
        console.error("EmailJS error:", error);
        status.textContent = "❌ Something went wrong. Please try again.";
        status.classList.add("error");
      })
      .finally(() => {
        btnText.textContent = "Send Message";
        submitBtn.disabled = false;
      });
  });


  // ── Active nav link on click & scroll ──────────────────────
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");
    });
  });

  window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === "#" + current) {
        link.classList.add("active");
      }
    });
  });


  // ── Mobile menu open/close ─────────────────────────────────
  const openBtn  = document.getElementById("menu-open-button");
  const closeBtn = document.getElementById("menu-close-button");
  const menu     = document.querySelector(".nav-menu");

  openBtn.addEventListener("click", () => {
    menu.style.left = "0";
    document.body.classList.add("show-mobile-menu");
  });

  closeBtn.addEventListener("click", () => {
    menu.style.left = "-100%";
    document.body.classList.remove("show-mobile-menu");
  });


  // ── Add to Cart ───────────────────────────────────────────
  const cartCountEl   = document.getElementById("cart-count");
  const cartDropdown  = document.getElementById("cart-dropdown");
  const cartItemsList = document.getElementById("cart-items-list");
  const cartTotalEl   = document.getElementById("cart-total");
  const cartIcon      = document.getElementById("cart-icon");
  const checkoutBtn   = document.getElementById("cart-checkout-btn");

  let cart = {}; // { name: { qty, price } }

  function renderCart() {
    const keys = Object.keys(cart);
    cartItemsList.innerHTML = "";

    if (keys.length === 0) {
      cartItemsList.innerHTML = '<li class="cart-empty">No items yet.</li>';
      cartTotalEl.textContent = "₱0.00";
      cartCountEl.textContent = "0";
      return;
    }

    let total = 0;
    let totalQty = 0;

    keys.forEach(name => {
      const { qty, price } = cart[name];
      total += qty * price;
      totalQty += qty;

      const li = document.createElement("li");
      li.classList.add("cart-item-row");
      li.innerHTML = `
        <span class="cart-item-name">${name}</span>
        <span class="cart-item-qty">x${qty}</span>
        <span class="cart-item-price">₱${(qty * price).toFixed(2)}</span>
        <button class="cart-remove-btn" data-name="${name}">✕</button>
      `;
      cartItemsList.appendChild(li);
    });

    cartTotalEl.textContent = `₱${total.toFixed(2)}`;
    cartCountEl.textContent = totalQty;
  }

  document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const name  = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);

      if (cart[name]) {
        cart[name].qty++;
      } else {
        cart[name] = { qty: 1, price };
      }

      renderCart();

      // Bounce animation
      cartCountEl.style.transform = "scale(1.5)";
      setTimeout(() => { cartCountEl.style.transform = "scale(1)"; }, 250);

      // Button feedback
      btn.textContent = "✓";
      btn.classList.add("added");
      setTimeout(() => {
        btn.textContent = "+";
        btn.classList.remove("added");
      }, 800);
    });
  });

  // Toggle dropdown
  cartIcon.addEventListener("click", (e) => {
    e.stopPropagation();
    cartDropdown.classList.toggle("open");
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", () => {
    cartDropdown.classList.remove("open");
  });

  cartDropdown.addEventListener("click", (e) => e.stopPropagation());

  // Remove item
  cartItemsList.addEventListener("click", (e) => {
    if (e.target.classList.contains("cart-remove-btn")) {
      const name = e.target.dataset.name;
      delete cart[name];
      renderCart();
    }
  });

  // Checkout
  const orderModal        = document.getElementById("order-modal-overlay");
  const orderModalTotal   = document.getElementById("order-modal-total");
  const orderModalOkBtn   = document.getElementById("order-modal-ok");

  checkoutBtn.addEventListener("click", () => {
    const keys = Object.keys(cart);
    if (keys.length === 0) return;
    const total = Object.values(cart).reduce((sum, { qty, price }) => sum + qty * price, 0);

    orderModalTotal.textContent = `Total: ₱${total.toFixed(2)}`;
    orderModal.classList.add("open");

    cart = {};
    renderCart();
    cartDropdown.classList.remove("open");
  });

  orderModalOkBtn.addEventListener("click", () => {
    orderModal.classList.remove("open");
  });

  orderModal.addEventListener("click", (e) => {
    if (e.target === orderModal) orderModal.classList.remove("open");
  });


  // ── Scroll reveal (IntersectionObserver) ──────────────────
  const revealEls = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => observer.observe(el));

  // ── Menu carousel buttons ─────────────────────────────────
  const menuGrid    = document.querySelector(".menu-grid");
  const prevBtn     = document.getElementById("carousel-prev");
  const nextBtn     = document.getElementById("carousel-next");
  const scrollAmt   = 260;

  prevBtn.addEventListener("click", () => {
    menuGrid.scrollBy({ left: -scrollAmt, behavior: "smooth" });
  });
  nextBtn.addEventListener("click", () => {
    menuGrid.scrollBy({ left: scrollAmt, behavior: "smooth" });
  });

  // ── Menu drag-to-scroll ───────────────────────────────────
  let isDown = false, startX, scrollLeft;

  menuGrid.addEventListener("mousedown", (e) => {
    isDown = true;
    startX = e.pageX - menuGrid.offsetLeft;
    scrollLeft = menuGrid.scrollLeft;
  });
  menuGrid.addEventListener("mouseleave", () => { isDown = false; });
  menuGrid.addEventListener("mouseup",    () => { isDown = false; });
  menuGrid.addEventListener("mousemove",  (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - menuGrid.offsetLeft;
    menuGrid.scrollLeft = scrollLeft - (x - startX) * 1.5;
  });

  // ── Menu card slide-in animation ──────────────────────────
  const menuCards = document.querySelectorAll(".menu-card");

  menuCards.forEach((card, i) => {
    // Alternate: even = slide from left, odd = slide from right
    card.classList.add(i % 2 === 0 ? "slide-left" : "slide-right");
  });

  const menuObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  }, { threshold: 0.1 });

  menuCards.forEach(card => menuObserver.observe(card));

});