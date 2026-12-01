const AppState = {
    currentTheme: 'dark',
    currentSection: 'home',
    isMenuOpen: false,
    isLoaded: false
};

function hideLoaderScreen() {
    const loader = document.getElementById('loader');
    const percentEl = document.getElementById('loaderPercent');
    if (percentEl) percentEl.textContent = '100%';
    if (loader) {
        loader.classList.add('hidden');
        setTimeout(() => {
            loader.style.display = 'none';
        }, 500);
    }
}

function initLoaderFallback() {
    const percentEl = document.getElementById('loaderPercent');
    let progress = 0;

    const timer = setInterval(() => {
        progress += 10;
        if (percentEl) {
            percentEl.textContent = `${Math.min(progress, 100)}%`;
        }
        if (progress >= 100) {
            clearInterval(timer);
            hideLoaderScreen();
        }
    }, 120);

    // Safety net: never stay stuck on the loader past 2.5 seconds
    setTimeout(() => {
        clearInterval(timer);
        hideLoaderScreen();
    }, 2500);
}

document.addEventListener('DOMContentLoaded', () => {
    initLoaderFallback();
    initializeApp();
    generateParticles();
});

window.addEventListener('load', () => {
    setTimeout(hideLoaderScreen, 400);
});

function initializeApp() {
    loadPreferences();
    initTheme();
    initNavigation();
    initScrollEffects();
    initFormHandlers();
    initMobileMenu();
    updateThemeUI();
    AppState.isLoaded = true;
}

function loadPreferences() {
    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme) AppState.currentTheme = savedTheme;
}

function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    setTheme(AppState.currentTheme);
}

function toggleTheme() {
    const newTheme = AppState.currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('portfolio-theme', newTheme);
}

function setTheme(theme) {
    AppState.currentTheme = theme;
    document.body.setAttribute('data-theme', theme);
    updateThemeUI();
}

function updateThemeUI() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        if (icon) {
            icon.className = AppState.currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
}

function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                const header = document.querySelector('.main-header');
                const headerHeight = header ? header.offsetHeight : 80;
                const targetPosition = targetSection.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                updateActiveNavLink(link);
                if (AppState.isMenuOpen) {
                    toggleMobileMenu();
                }
            }
        });
    });

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            handleScroll();
            updateHeaderOnScroll();
            ticking = false;
        });
    }, { passive: true });
}

function handleScroll() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 100;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            AppState.currentSection = sectionId;
            updateActiveNavLink(null, sectionId);
        }
    });
}

function updateActiveNavLink(clickedLink, sectionId = null) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (clickedLink && link === clickedLink) {
            link.classList.add('active');
        } else if (sectionId) {
            const linkSection = link.getAttribute('data-section');
            if (linkSection === sectionId) {
                link.classList.add('active');
            }
        }
    });
}

function updateHeaderOnScroll() {
    const header = document.querySelector('.main-header');
    if (!header) return;

    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

function initScrollEffects() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(element => observer.observe(element));

    const sections = document.querySelectorAll('.section');
    sections.forEach(section => observer.observe(section));
}

function initFormHandlers() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }
}

const CONTACT_ENDPOINT = '';
const CONTACT_EMAIL = 'mwaniki.lenymax@gmail.com';

async function handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const status = document.getElementById('formStatus');
    const say = (text, cls) => {
        if (status) {
            status.textContent = text;
            status.className = 'form-status ' + (cls || '');
        }
    };
    const data = Object.fromEntries(new FormData(form));
    if (data._gotcha) return;

    if (!CONTACT_ENDPOINT) {
        const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(data.subject || 'Portfolio enquiry')}&body=${body}`;
        say('Opening your email app to send the message…', 'ok');
        return;
    }
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    say('Sending…');
    try {
        const res = await fetch(CONTACT_ENDPOINT, {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: new FormData(form)
        });
        if (!res.ok) throw new Error('bad status');
        say("Message sent. Thank you, I'll reply soon!", 'ok');
        form.reset();
    } catch (err) {
        say(`Could not send. Please email me at ${CONTACT_EMAIL}.`, 'err');
    } finally {
        if (btn) btn.disabled = false;
    }
}

function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMobileMenu);
    }

    document.addEventListener('click', (e) => {
        const navMenu = document.getElementById('navMenu');
        const toggleBtn = document.getElementById('menuToggle');

        if (AppState.isMenuOpen && navMenu && toggleBtn &&
            !navMenu.contains(e.target) &&
            !toggleBtn.contains(e.target)) {
            toggleMobileMenu();
        }
    });
}

function toggleMobileMenu() {
    AppState.isMenuOpen = !AppState.isMenuOpen;
    const navMenu = document.getElementById('navMenu');
    const menuToggle = document.getElementById('menuToggle');

    if (navMenu) {
        navMenu.classList.toggle('active', AppState.isMenuOpen);
    }

    if (menuToggle) {
        menuToggle.classList.toggle('active', AppState.isMenuOpen);
        menuToggle.setAttribute('aria-expanded', String(AppState.isMenuOpen));
    }
}

function generateParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const codeSymbols = ['{', '}', '[', ']', '(', ')', '<', '>', '/', '*', '=', '+', '-', ';', ':', '&', '|', '%', '$', '#', '@'];
    const particleCount = 20;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = codeSymbols[Math.floor(Math.random() * codeSymbols.length)];
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (10 + Math.random() * 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && AppState.isMenuOpen) toggleMobileMenu();
});
