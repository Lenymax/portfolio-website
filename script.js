const PortfolioApp = {
    theme: localStorage.getItem('portfolio-theme') || 'dark',
    menuOpen: false
};

document.addEventListener('DOMContentLoaded', () => {
    applyTheme(PortfolioApp.theme);
    initNavigation();
    initRevealObserver();
    initProjectFilters();
    initContactForm();
    spawnQuantSymbols();
});

function applyTheme(theme) {
    PortfolioApp.theme = theme;
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio-theme', theme);
    const icon = document.querySelector('#themeToggle i');
    if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

function initNavigation() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            applyTheme(PortfolioApp.theme === 'dark' ? 'light' : 'dark');
        });
    }

    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            PortfolioApp.menuOpen = !PortfolioApp.menuOpen;
            navMenu.classList.toggle('active', PortfolioApp.menuOpen);
            menuToggle.classList.toggle('active', PortfolioApp.menuOpen);
            menuToggle.setAttribute('aria-expanded', String(PortfolioApp.menuOpen));
        });
    }

    document.querySelectorAll('.nav-link[href^="#"]').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (!target) return;
            const headerOffset = document.getElementById('header')?.offsetHeight || 72;
            window.scrollTo({ top: target.offsetTop - headerOffset, behavior: 'smooth' });

            if (PortfolioApp.menuOpen && navMenu && menuToggle) {
                PortfolioApp.menuOpen = false;
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    });

    const header = document.getElementById('header');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        if (header) header.classList.toggle('scrolled', window.scrollY > 30);

        const pos = window.scrollY + 140;
        sections.forEach(sec => {
            if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
                const id = sec.getAttribute('id');
                navLinks.forEach(l => l.classList.toggle('active', l.dataset.section === id));
            }
        });
    }, { passive: true });
}

function initRevealObserver() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');

            // Animate competency bars when skills section enters viewport
            entry.target.querySelectorAll('.skill-row[data-percent]').forEach(row => {
                const fill = row.querySelector('.bar-fill');
                if (fill) fill.style.width = row.dataset.percent + '%';
            });

            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
}

function initProjectFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.model-card');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;

            cards.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('hidden-card', !match);
            });
        });
    });
}

function spawnQuantSymbols() {
    const container = document.getElementById('quantSymbols');
    if (!container || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const symbols = ['∑', 'σ²', 'μ', '∫', 'λ', 'E[X]', 'VaR', 'R²', 'β', 'χ²', 'PD', 'NPV'];
    for (let i = 0; i < 16; i++) {
        const span = document.createElement('span');
        span.className = 'q-symbol';
        span.textContent = symbols[i % symbols.length];
        span.style.left = `${Math.random() * 96}%`;
        span.style.animationDelay = `${Math.random() * 14}s`;
        span.style.animationDuration = `${14 + Math.random() * 10}s`;
        container.appendChild(span);
    }
}

function initContactForm() {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        if (data._gotcha) return;

        const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
        window.location.href = `mailto:mwaniki.lenymax@gmail.com?subject=${encodeURIComponent(data.subject)}&body=${body}`;

        if (status) {
            status.textContent = 'Opening your email client to send inquiry...';
            status.className = 'form-status ok';
        }
    });
}
