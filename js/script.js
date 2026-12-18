// ---------- Шапка при скролле ----------
const header = document.getElementById('header');
const toTop = document.getElementById('toTop');

const onScroll = () => {
  const scrolled = window.scrollY > 20;
  header.classList.toggle('header--scrolled', scrolled);
  toTop.classList.toggle('is-visible', window.scrollY > 600);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Бургер-меню ----------
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

burger.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');
  burger.classList.toggle('is-open', isOpen);
  burger.setAttribute('aria-expanded', String(isOpen));
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  });
});

// ---------- Наверх ----------
toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ---------- Подстановка услуги из карточек в форму ----------
const serviceSelect = document.getElementById('service');

document.querySelectorAll('[data-service]').forEach(btn => {
  btn.addEventListener('click', () => {
    const value = btn.dataset.service;
    if (serviceSelect) {
      serviceSelect.value = value;
    }
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
  });
});

// ---------- Слайдер отзывов ----------
(function initSlider() {
  const track = document.getElementById('sliderTrack');
  if (!track) return;

  const slides = Array.from(track.children);
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  const dotsWrap = document.getElementById('sliderDots');
  const slider = document.getElementById('reviewsSlider');

  let index = 0;
  let autoplayId = null;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider__dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', `Отзыв ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, di) => d.classList.toggle('is-active', di === index));
  }

  prevBtn.addEventListener('click', () => { goTo(index - 1); restartAutoplay(); });
  nextBtn.addEventListener('click', () => { goTo(index + 1); restartAutoplay(); });

  function startAutoplay() {
    autoplayId = setInterval(() => goTo(index + 1), 6000);
  }
  function stopAutoplay() {
    clearInterval(autoplayId);
  }
  function restartAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  slider.addEventListener('mouseenter', stopAutoplay);
  slider.addEventListener('mouseleave', startAutoplay);
  startAutoplay();
})();

// ---------- Форма записи ----------
(function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const success = document.getElementById('bookingSuccess');
  const resetBtn = document.getElementById('bookingReset');
  if (!form) return;

  const fields = {
    name: form.elements['name'],
    phone: form.elements['phone'],
  };

  const errorEls = {};
  form.querySelectorAll('.field__error').forEach(el => {
    errorEls[el.dataset.errorFor] = el;
  });

  function setError(name, message) {
    const input = fields[name];
    const errorEl = errorEls[name];
    if (!input || !errorEl) return;
    if (message) {
      input.classList.add('is-invalid');
      errorEl.textContent = message;
    } else {
      input.classList.remove('is-invalid');
      errorEl.textContent = '';
    }
  }

  function validate() {
    let ok = true;

    if (!fields.name.value.trim() || fields.name.value.trim().length < 2) {
      setError('name', 'Введите имя (минимум 2 символа)');
      ok = false;
    } else {
      setError('name', '');
    }

    const phoneClean = fields.phone.value.replace(/[^\d+]/g, '');
    if (phoneClean.length < 10) {
      setError('phone', 'Введите корректный номер телефона');
      ok = false;
    } else {
      setError('phone', '');
    }

    return ok;
  }

  Object.values(fields).forEach(input => {
    input.addEventListener('input', () => {
      const name = input.getAttribute('name');
      if (errorEls[name]) setError(name, '');
    });
  });

  function showSuccess() {
    success.classList.add('is-visible');
  }

  function hideSuccess() {
    success.classList.remove('is-visible');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validate()) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправляем...';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form),
      });

      if (!response.ok) throw new Error('Network error');

      form.reset();
      showSuccess();
    } catch (err) {
      const note = form.querySelector('.booking-form__note');
      if (note) {
        note.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.';
        note.style.color = '#B4463C';
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Записаться';
    }
  });

  resetBtn.addEventListener('click', () => {
    hideSuccess();
  });
})();