/* ============================
   NORD HOME — script.js
   ============================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- PROMO BANNER CLOSE ---- */
  const promoClose = document.getElementById('promoClose');
  const promoBanner = document.getElementById('promoBanner');
  if (promoClose && promoBanner) {
    promoClose.addEventListener('click', () => {
      promoBanner.style.maxHeight = promoBanner.offsetHeight + 'px';
      promoBanner.style.overflow = 'hidden';
      promoBanner.style.transition = 'max-height 0.4s ease, opacity 0.3s ease, padding 0.4s ease';
      requestAnimationFrame(() => {
        promoBanner.style.maxHeight = '0';
        promoBanner.style.opacity = '0';
        promoBanner.style.padding = '0';
      });
      setTimeout(() => promoBanner.remove(), 420);
    });
  }

  /* ---- SMOOTH SCROLL FOR NAV LINKS ---- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = navbar.offsetHeight + 16;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
        if (mobileMenu && mobileMenu.classList.contains('open')) {
          mobileMenu.classList.remove('open');
          hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        }
      }
    });
  });

  /* ---- NAVBAR: SCROLL EFFECT ---- */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  /* ---- MOBILE HAMBURGER ---- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
      const spans = hamburger.querySelectorAll('span');
      if (mobileMenu.classList.contains('open')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
  }

  /* ---- CURRENCY FORMAT (Rupiah) ---- */
  function formatRp(amount) {
    return 'Rp ' + parseInt(amount).toLocaleString('id-ID');
  }

  /* ---- CART STATE ---- */
  let cart = [];
  let wishlist = []; // array of {id, name}

  const PRODUCT_EMOJIS = {
    '1': '🪑', '2': '☕', '3': '📚',
    '101': '🛋️', '102': '🛏️', '103': '🍽️',
    '104': '🖥️', '105': '🌿', '106': '🗄️'
  };

  function getCartTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function getCartCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getEmoji(id) {
    return PRODUCT_EMOJIS[id] || '🪑';
  }

  /* ---- CART UI ---- */
  function updateCartUI() {
    const badge = document.getElementById('cartBadge');
    const count = getCartCount();
    if (badge) {
      badge.textContent = count;
      badge.classList.toggle('show', count > 0);
    }
    const cartCount = document.getElementById('cartCount');
    if (cartCount) cartCount.textContent = `(${count})`;
    const cartTotal = document.getElementById('cartTotal');
    if (cartTotal) cartTotal.textContent = formatRp(getCartTotal());
    const cartFooter = document.getElementById('cartFooter');
    if (cartFooter) cartFooter.style.display = cart.length ? 'block' : 'none';
    renderCartItems();
  }

  function renderCartItems() {
    const container = document.getElementById('cartItems');
    if (!container) return;
    if (cart.length === 0) {
      container.innerHTML = `<div class="cart-empty"><span>🛒</span><p>Keranjang masih kosong</p></div>`;
      return;
    }
    container.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item-img"><span style="font-size:28px;">${getEmoji(item.id)}</span></div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatRp(item.price)}</div>
          <div class="cart-item-qty">
            <button class="qty-btn qty-dec" data-id="${item.id}">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn qty-inc" data-id="${item.id}">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove">×</button>
      </div>
    `).join('');

    container.querySelectorAll('.qty-dec').forEach(btn => btn.addEventListener('click', () => changeQty(btn.dataset.id, -1)));
    container.querySelectorAll('.qty-inc').forEach(btn => btn.addEventListener('click', () => changeQty(btn.dataset.id, 1)));
    container.querySelectorAll('.cart-item-remove').forEach(btn => btn.addEventListener('click', () => removeFromCart(btn.dataset.id)));
  }

  function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(id);
    else updateCartUI();
  }

  function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    updateCartUI();
    showToast('Item dihapus dari keranjang');
  }

  /* ---- ADD TO CART ---- */
  document.querySelectorAll('.btn-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const { id, name, price } = btn.dataset;
      const existing = cart.find(i => i.id === id);
      if (existing) existing.qty++;
      else cart.push({ id, name, price: parseInt(price), qty: 1 });
      updateCartUI();
      showToast(`✓ "${name}" ditambahkan ke keranjang`);
      const orig = btn.textContent;
      btn.textContent = '✓ Ditambahkan!';
      btn.style.background = '#2d6a4f';
      setTimeout(() => { btn.textContent = orig; btn.style.background = ''; }, 1400);
    });
  });

  /* ---- BELI SEKARANG ---- */
  document.querySelectorAll('.btn-buy-now').forEach(btn => {
    btn.addEventListener('click', () => {
      const { id, name, price } = btn.dataset;
      const existing = cart.find(i => i.id === id);
      if (existing) existing.qty++;
      else cart.push({ id, name, price: parseInt(price), qty: 1 });
      updateCartUI();
      openCart();
      showToast(`🛒 "${name}" siap di-checkout!`);
    });
  });

  /* ---- CART DRAWER ---- */
  const cartBtn = document.getElementById('cartBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');

  function openCart() {
    if (cartDrawer) cartDrawer.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    if (cartDrawer) cartDrawer.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  /* ---- WISHLIST STATE ---- */
  function updateWishlistBadge() {
    const wBadge = document.getElementById('wishlistBadge');
    if (wBadge) {
      wBadge.textContent = wishlist.length;
      wBadge.classList.toggle('show', wishlist.length > 0);
    }
    const wCount = document.getElementById('wishlistCount');
    if (wCount) wCount.textContent = `(${wishlist.length})`;
    renderWishlistItems();
  }

  function renderWishlistItems() {
    const container = document.getElementById('wishlistItems');
    if (!container) return;
    if (wishlist.length === 0) {
      container.innerHTML = `<div class="cart-empty"><span>♡</span><p>Wishlist masih kosong</p></div>`;
      return;
    }
    container.innerHTML = wishlist.map(item => `
      <div class="cart-item">
        <div class="cart-item-img"><span style="font-size:28px;">${getEmoji(item.id)}</span></div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
        </div>
        <button class="cart-item-remove" data-wid="${item.id}" aria-label="Remove">×</button>
      </div>
    `).join('');
    container.querySelectorAll('[data-wid]').forEach(btn => {
      btn.addEventListener('click', () => removeFromWishlist(btn.dataset.wid));
    });
  }

  function removeFromWishlist(id) {
    wishlist = wishlist.filter(i => i.id !== id);
    // uncheck heart btn on page
    const heartBtn = document.querySelector(`.product-wishlist[data-id="${id}"]`);
    if (heartBtn) {
      heartBtn.classList.remove('active');
      heartBtn.textContent = '♡';
      heartBtn.style.color = '';
    }
    updateWishlistBadge();
    showToast('Dihapus dari wishlist');
  }

  /* ---- WISHLIST DRAWER ---- */
  const wishlistDrawer = document.getElementById('wishlistDrawer');
  const wishlistOverlay = document.getElementById('wishlistOverlay');
  const wishlistClose = document.getElementById('wishlistClose');
  const wishlistBtn = document.getElementById('wishlistBtn');

  function openWishlist() {
    if (wishlistDrawer) { wishlistDrawer.style.right = '0'; wishlistDrawer.classList.add('open'); }
    if (wishlistOverlay) wishlistOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeWishlist() {
    if (wishlistDrawer) { wishlistDrawer.style.right = '-420px'; wishlistDrawer.classList.remove('open'); }
    if (wishlistOverlay) wishlistOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (wishlistBtn) wishlistBtn.addEventListener('click', openWishlist);
  if (wishlistClose) wishlistClose.addEventListener('click', closeWishlist);
  if (wishlistOverlay) wishlistOverlay.addEventListener('click', () => { closeWishlist(); closeCart(); });

  /* ---- PRODUCT WISHLIST BUTTONS ---- */
  document.querySelectorAll('.product-wishlist').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name || btn.closest('.product-card')?.querySelector('h3')?.textContent || 'Produk';
      const isActive = btn.classList.toggle('active');
      btn.textContent = isActive ? '♥' : '♡';
      btn.style.color = isActive ? '#e07a5f' : '';

      if (isActive) {
        wishlist.push({ id, name });
        showToast('♥ Ditambahkan ke wishlist');
      } else {
        wishlist = wishlist.filter(i => i.id !== id);
        showToast('Dihapus dari wishlist');
      }
      updateWishlistBadge();
    });
  });

  /* ---- KEYBOARD ESC ---- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeCart(); closeWishlist(); }
  });

  /* ---- NEWSLETTER ---- */
  const subscribeBtn = document.getElementById('subscribeBtn');
  const emailInput = document.getElementById('emailInput');
  if (subscribeBtn && emailInput) {
    subscribeBtn.addEventListener('click', () => {
      const email = emailInput.value.trim();
      if (!email || !email.includes('@')) {
        showToast('⚠ Masukkan email yang valid');
        emailInput.focus();
        return;
      }
      showToast('🎉 Berhasil berlangganan!');
      emailInput.value = '';
      subscribeBtn.textContent = '✓ Berlangganan!';
      subscribeBtn.style.background = '#2d6a4f';
      subscribeBtn.disabled = true;
      setTimeout(() => { subscribeBtn.textContent = 'Subscribe'; subscribeBtn.style.background = ''; subscribeBtn.disabled = false; }, 3000);
    });
    emailInput.addEventListener('keydown', e => { if (e.key === 'Enter') subscribeBtn.click(); });
  }

  /* ---- COUNTER ANIMATION ---- */
  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target);
        let current = 0;
        const step = Math.max(1, Math.floor(target / 40));
        const interval = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = current;
          if (current >= target) clearInterval(interval);
        }, 40);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  /* ---- SCROLL REVEAL ---- */
  const revealEls = document.querySelectorAll('.category-card, .product-card, .testimonial-card, .story-img, .trust-item');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, 80 * (entry.target.dataset.revealIndex || 0));
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity 0.55s ease, transform 0.55s cubic-bezier(.4,0,.2,1)';
    el.dataset.revealIndex = i % 6;
    revealObserver.observe(el);
  });

  /* ---- SEARCH INPUT ---- */
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && searchInput.value.trim()) {
        showToast(`🔍 Mencari "${searchInput.value.trim()}"...`);
        searchInput.blur();
      }
    });
  }

  /* ---- TOAST ---- */
  let toastTimer;
  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  /* Init */
  updateCartUI();
  updateWishlistBadge();

}); // end DOMContentLoaded
