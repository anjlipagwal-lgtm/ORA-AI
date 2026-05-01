/* ===========================
   ORA — Luxury Watch Brand
   Main JavaScript
   =========================== */

document.addEventListener('DOMContentLoaded', () => {

  // ─── Loading Screen ───
  const loadingScreen = document.querySelector('.loading-screen');
  if (loadingScreen) {
    setTimeout(() => loadingScreen.classList.add('hidden'), 2200);
  }

  // ─── Sticky Navbar ───
  const navbar = document.querySelector('.navbar');
  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);
  handleScroll();

  // ─── Mobile Menu ───
  const hamburger = document.querySelector('.nav-hamburger');
  const navLinks = document.querySelector('.nav-links');
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });
  // Close on link click
  navLinks?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // ─── Scroll Reveal ───
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealElements.forEach(el => revealObserver.observe(el));

  // ─── Back to Top ───
  const backToTop = document.querySelector('.back-to-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      backToTop?.classList.add('visible');
    } else {
      backToTop?.classList.remove('visible');
    }
  });
  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ═══════════════════════
  //  CART SYSTEM (localStorage)
  // ═══════════════════════

  function getCart() {
    return JSON.parse(localStorage.getItem('ora_cart') || '[]');
  }

  function saveCart(cart) {
    localStorage.setItem('ora_cart', JSON.stringify(cart));
    updateCartUI();
  }

  function addToCart(product) {
    const cart = getCart();
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      existing.qty += (product.qty || 1);
    } else {
      cart.push({ ...product, qty: product.qty || 1 });
    }
    saveCart(cart);
    openCart();
  }

  function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
  }

  function updateCartItemQty(productId, delta) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        return removeFromCart(productId);
      }
    }
    saveCart(cart);
  }

  function getCartTotal() {
    return getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
  }

  // Update all cart count badges
  function updateCartUI() {
    document.querySelectorAll('.cart-count').forEach(el => {
      const count = getCartCount();
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
    renderCartSidebar();
  }

  // Cart Sidebar
  const cartOverlay = document.querySelector('.cart-overlay');
  const cartSidebar = document.querySelector('.cart-sidebar');

  function openCart() {
    cartOverlay?.classList.add('open');
    cartSidebar?.classList.add('open');
  }

  function closeCart() {
    cartOverlay?.classList.remove('open');
    cartSidebar?.classList.remove('open');
  }

  // Open cart on icon click
  document.querySelectorAll('.nav-cart').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openCart();
    });
  });

  // Close cart
  cartOverlay?.addEventListener('click', closeCart);
  document.querySelector('.cart-close')?.addEventListener('click', closeCart);

  function renderCartSidebar() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotalEl = document.querySelector('.cart-total-amount');
    if (!cartItemsContainer) return;

    const cart = getCart();
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <div class="icon">🛒</div>
          <p>Your cart is empty</p>
        </div>`;
    } else {
      cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}">
          <div class="cart-item-details">
            <h4>${item.name}</h4>
            <div class="cart-item-price">$${item.price.toLocaleString()}</div>
            <div class="cart-item-qty">
              <button onclick="window.ORA.updateQty('${item.id}', -1)">−</button>
              <span>${item.qty}</span>
              <button onclick="window.ORA.updateQty('${item.id}', 1)">+</button>
            </div>
          </div>
          <button class="cart-item-remove" onclick="window.ORA.removeItem('${item.id}')">✕</button>
        </div>
      `).join('');
    }
    if (cartTotalEl) {
      cartTotalEl.textContent = '$' + getCartTotal().toLocaleString();
    }
  }

  // Expose cart functions globally
  window.ORA = {
    addToCart,
    removeItem: removeFromCart,
    updateQty: updateCartItemQty
  };

  // Init cart UI on load
  updateCartUI();

  // ─── Add to Cart Buttons ───
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('[data-product]');
      if (!card) return;
      const product = {
        id: card.dataset.product,
        name: card.dataset.name,
        price: parseFloat(card.dataset.price),
        image: card.dataset.image
      };
      addToCart(product);
    });
  });

  // ═══════════════════════
  //  TESTIMONIAL SLIDER
  // ═══════════════════════
  const track = document.querySelector('.testimonials-track');
  const dots = document.querySelectorAll('.testimonial-dot');
  let currentSlide = 0;
  let slideInterval;

  function goToSlide(index) {
    const slides = document.querySelectorAll('.testimonial-slide');
    if (!slides.length) return;
    currentSlide = index % slides.length;
    if (track) track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));
  }

  function nextSlide() {
    const slides = document.querySelectorAll('.testimonial-slide');
    goToSlide((currentSlide + 1) % slides.length);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      resetSlideInterval();
    });
  });

  function resetSlideInterval() {
    clearInterval(slideInterval);
    slideInterval = setInterval(nextSlide, 5000);
  }

  if (track) {
    resetSlideInterval();
  }

  // ═══════════════════════
  //  COLLECTION FILTER
  // ═══════════════════════
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card[data-category]');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      productCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = '';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => { card.style.display = 'none'; }, 350);
        }
      });
    });
  });

  // ═══════════════════════
  //  PRODUCT IMAGE GALLERY
  // ═══════════════════════
  const mainImg = document.querySelector('.product-main-img');
  const thumbs = document.querySelectorAll('.product-thumb');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      if (mainImg) {
        mainImg.style.opacity = '0';
        setTimeout(() => {
          mainImg.src = thumb.src;
          mainImg.style.opacity = '1';
        }, 200);
      }
    });
  });

  // ─── Quantity Selector ───
  const qtyInput = document.querySelector('.quantity-selector input');
  document.querySelector('.qty-minus')?.addEventListener('click', () => {
    if (qtyInput && parseInt(qtyInput.value) > 1) {
      qtyInput.value = parseInt(qtyInput.value) - 1;
    }
  });
  document.querySelector('.qty-plus')?.addEventListener('click', () => {
    if (qtyInput) {
      qtyInput.value = parseInt(qtyInput.value) + 1;
    }
  });

  // Product page Add to Cart
  document.querySelector('.product-add-to-cart')?.addEventListener('click', () => {
    const container = document.querySelector('.product-info');
    if (!container) return;
    const qty = parseInt(qtyInput?.value || '1');
    addToCart({
      id: container.dataset.product,
      name: container.dataset.name,
      price: parseFloat(container.dataset.price),
      image: container.dataset.image,
      qty
    });
  });

  // ═══════════════════════
  //  ANIMATED COUNTERS
  // ═══════════════════════
  const counters = document.querySelectorAll('.counter-number');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target);
        const suffix = entry.target.dataset.suffix || '';
        animateCounter(entry.target, target, suffix);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => counterObserver.observe(counter));

  function animateCounter(el, target, suffix) {
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current).toLocaleString() + suffix;
    }, 25);
  }

  // ═══════════════════════
  //  CONTACT FORM VALIDATION
  // ═══════════════════════
  const contactForm = document.getElementById('contactForm');
  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    const name = contactForm.querySelector('#name');
    const email = contactForm.querySelector('#email');
    const message = contactForm.querySelector('#message');

    // Reset errors
    contactForm.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));

    if (!name.value.trim()) {
      name.closest('.form-group').classList.add('error');
      isValid = false;
    }
    if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.closest('.form-group').classList.add('error');
      isValid = false;
    }
    if (!message.value.trim()) {
      message.closest('.form-group').classList.add('error');
      isValid = false;
    }

    if (isValid) {
      const successMsg = document.querySelector('.form-success');
      if (successMsg) {
        successMsg.classList.add('show');
        contactForm.reset();
        setTimeout(() => successMsg.classList.remove('show'), 4000);
      }
    }
  });

  // ─── Dark Mode Toggle ───
  const darkToggle = document.querySelector('.dark-mode-toggle');
  const savedMode = localStorage.getItem('ora_mode');
  if (savedMode === 'light') {
    document.body.classList.add('light-mode');
  }
  darkToggle?.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    localStorage.setItem('ora_mode', document.body.classList.contains('light-mode') ? 'light' : 'dark');
  });

  // ─── Active nav link highlighting ───
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // --- CLIENT CODE FOR CHATBASE ---
  // You will need to define how to fetch the token from your backend server
  window.identifyChatbaseUser = async function () {
    try {
      const token = await getUserToken(); // Get the token from your server
      window.chatbase('identify', { token }); // identify the user with Chatbase
    } catch (error) {
      console.error('Chatbase identity error:', error);
    }
  };

});
