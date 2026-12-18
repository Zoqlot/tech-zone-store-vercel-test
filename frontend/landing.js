// landing.js — loaded ONLY on index.html
// Theme toggle, navbar state and smooth scrolling now live in common.js.
(function () {
    'use strict';

    const navLinks = document.querySelectorAll('#navList a');
    const sections = document.querySelectorAll('header[id], section[id], footer[id]');
    const faqItems = document.querySelectorAll('.faq-item');

    // Highlight the active nav link while scrolling
    window.addEventListener('scroll', () => {
        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            if (window.scrollY >= sectionTop) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    });

    // FAQ Accordion Toggle
    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        questionBtn.addEventListener('click', () => {
            const isOpen = item.classList.contains('active');
            faqItems.forEach(i => i.classList.remove('active'));
            if (!isOpen) {
                item.classList.add('active');
            }
        });
    });

    // Testimonials Slider
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.querySelectorAll('.slider-dots .dot');
    const prevBtn = document.getElementById('prevReview');
    const nextBtn = document.getElementById('nextReview');
    let currentSlide = 0;

    function showSlide(index) {
        if (!slides.length) return;
        currentSlide = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => slide.classList.toggle('active', i === currentSlide));
        dots.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));
    }

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => showSlide(currentSlide - 1));
        nextBtn.addEventListener('click', () => showSlide(currentSlide + 1));
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const slideIndex = Number(dot.getAttribute('data-slide'));
            showSlide(slideIndex);
        });
    });

    // Showrooms Interactive Carousel
    const showrooms = [
        {
            name: 'Alexandria – Smouha',
            img: 'pics/why_choose_us.jpg',
            progress: '10%'
        },
        {
            name: 'Cairo – New Cairo Tech Hub',
            img: 'pics/cat_gaming_pc.jpg',
            progress: '48%'
        },
        {
            name: 'Giza – Sheikh Zayed Studio',
            img: 'pics/cat_laptops.jpg',
            progress: '85%'
        }
    ];

    let currentShowroom = 0;
    const showroomTitle = document.getElementById('showroomTitle');
    const showroomMainImg = document.getElementById('showroomMainImg');
    const sideLeftImg = document.getElementById('sideLeftImg');
    const sideRightImg = document.getElementById('sideRightImg');
    const lineIndicator = document.getElementById('lineIndicator');
    const prevShowroomBtn = document.getElementById('prevShowroom');
    const nextShowroomBtn = document.getElementById('nextShowroom');

    // FIX: the original had a typo in this name ("updateS    howroom")
    function updateShowroom(index) {
        if (!showroomMainImg) return;
        currentShowroom = (index + showrooms.length) % showrooms.length;
        const prevIdx = (currentShowroom - 1 + showrooms.length) % showrooms.length;
        const nextIdx = (currentShowroom + 1) % showrooms.length;

        showroomTitle.textContent = showrooms[currentShowroom].name;
        showroomMainImg.src = showrooms[currentShowroom].img;
        sideLeftImg.src = showrooms[prevIdx].img;
        sideRightImg.src = showrooms[nextIdx].img;
        lineIndicator.style.left = showrooms[currentShowroom].progress;
    }

    if (prevShowroomBtn && nextShowroomBtn) {
        prevShowroomBtn.addEventListener('click', () => updateShowroom(currentShowroom - 1));
        nextShowroomBtn.addEventListener('click', () => updateShowroom(currentShowroom + 1));
    }
    async function loadLandingProducts() {
    const cardTypes = [
        'Graphics card',
        'Processor',
        'Keyboard',
        'Mouse',
        'Headset',
        'Memory',
        'Cooling'
    ];
    const cards = document.querySelectorAll('.product-item');

    try {
        const response = await fetch(window.TechZone.API_BASE + '/products');
        if (!response.ok) return;

        const products = await response.json();
        const priceFormat = new Intl.NumberFormat('en-US');

        cardTypes.forEach((type, index) => {
            const product = products.find((item) => item.type === type);
            const card = cards[index];
            if (!product || !card) return;

            card.querySelector('h3').textContent = product.name;
            card.querySelector('p').textContent =
                product.specs.slice(0, 2).join(', ') + '. ' +
                priceFormat.format(product.price) + ' EGP';
        });
    } catch (error) {
    }
}

loadLandingProducts();
})();
