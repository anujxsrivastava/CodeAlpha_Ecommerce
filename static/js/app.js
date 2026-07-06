// Minimal UX enhancements for homepage.
// NOTE: cart/checkout/order logic remains server-side.

(function () {
  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  }

  // When user clicks "Add to Cart" we optimistically disable button for that card.
  // Stock decrement still happens on checkout/payment_confirm server-side.
  document.addEventListener('click', function (e) {
    const btn = e.target && e.target.closest && e.target.closest('button[type="submit"]');
    if (!btn) return;
    const card = btn.closest('.product-card');
    if (!card) return;

    // Only for add-to-cart buttons (they use .btn.primary inside the cart form)
    if (!btn.classList.contains('primary')) return;

    const stock = parseInt(card.getAttribute('data-stock') || '0', 10);
    if (stock <= 0) {
      btn.disabled = true;
      return;
    }

    // Disable to prevent double submit
    btn.disabled = true;
    btn.textContent = 'Adding...';
  });

  // Hero banner auto-sliding carousel
  (function initHeroCarousel() {
    const root = document.getElementById('heroCarousel');
    if (!root) return;

    const slides = Array.from(root.querySelectorAll('.hero-slide'));
    const dots = Array.from(root.querySelectorAll('.hero-dots .dot'));
    const prevBtn = root.querySelector('.hero-control.prev');
    const nextBtn = root.querySelector('.hero-control.next');

    if (!slides.length) return;

    let index = 0;
    let timer = null;
    const intervalMs = parseInt(root.getAttribute('data-interval') || '4500', 10);

    function setActive(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;

      slides.forEach((s, i) => {
        const isActive = i === index;
        s.classList.toggle('active', isActive);
        s.setAttribute('aria-hidden', String(!isActive));
      });

      dots.forEach((d, i) => {
        const isActive = i === index;
        d.classList.toggle('active', isActive);
        d.setAttribute('aria-selected', String(isActive));
      });
    }

    function start() {
      stop();
      timer = window.setInterval(() => setActive(index + 1), intervalMs);
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    prevBtn && prevBtn.addEventListener('click', () => {
      setActive(index - 1);
      start();
    });

    nextBtn && nextBtn.addEventListener('click', () => {
      setActive(index + 1);
      start();
    });

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const di = parseInt(dot.getAttribute('data-dot-index') || '0', 10);
        setActive(di);
        start();
      });
    });

    // Pause auto-slide while user interacts
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', start);

    // Initialize
    setActive(index);
    start();
  })();

  (function initProductGallery() {
    const frame = document.querySelector('[data-product-gallery]');
    if (!frame) return;

    const mainImage = frame.querySelector('.product-img');
    const thumbs = Array.from(document.querySelectorAll('.product-thumb[data-gallery-src]'));
    if (!mainImage || !thumbs.length) return;

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const nextSrc = thumb.getAttribute('data-gallery-src');
        if (!nextSrc) return;

        mainImage.src = nextSrc;
        thumbs.forEach((item) => {
          const isActive = item === thumb;
          item.classList.toggle('active', isActive);
          item.setAttribute('aria-pressed', String(isActive));
        });
      });
    });

    frame.addEventListener('mousemove', (event) => {
      const bounds = frame.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 100;
      const y = ((event.clientY - bounds.top) / bounds.height) * 100;
      mainImage.style.transformOrigin = `${x}% ${y}%`;
      frame.classList.add('zooming');
    });

    frame.addEventListener('mouseleave', () => {
      frame.classList.remove('zooming');
      mainImage.style.transformOrigin = 'center';
    });
  })();
})();



