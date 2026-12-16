'use strict';

(function () {
  // تحديث السنة في الفوتر
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // إظهار الأقسام عند التمرير (Scroll Reveal) وحل مشكلة الشاشة السوداء
  const reveals = document.querySelectorAll('.reveal');
  const showElement = (el) => {
    el.classList.add('visible', 'is-visible', 'show', 'active');
    el.style.opacity = '1';
    el.style.transform = 'none';
  };

  if ('IntersectionObserver' in window && reveals.length) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          showElement(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });

    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach(showElement);
  }
})();