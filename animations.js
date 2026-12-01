function inView(element, callback, options = {}) {
    if (!('IntersectionObserver' in window)) {
        callback({ target: element, isIntersecting: true });
        return () => {};
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                callback(entry);
                if (options.once !== false) {
                    observer.unobserve(entry.target);
                }
            }
        });
    }, {
        threshold: options.amount || 0.05,
        rootMargin: options.rootMargin || '0px'
    });

    observer.observe(element);
    return () => observer.unobserve(element);
}

function animateElement(element, props, options = {}) {
    if (typeof anime === 'undefined') return;
    const animeProps = {};
    if (props.opacity !== undefined) animeProps.opacity = props.opacity;
    if (props.x !== undefined) animeProps.translateX = props.x;
    if (props.y !== undefined) animeProps.translateY = props.y;
    if (props.scale !== undefined) animeProps.scale = props.scale;

    return anime({
        targets: element,
        ...animeProps,
        duration: (options.duration || 0.8) * 1000,
        delay: (options.delay || 0) * 1000,
        easing: options.easing || 'easeOutExpo'
    });
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let loaderFinished = false;

function finishLoader(loader) {
    if (loaderFinished) return;
    loaderFinished = true;

    if (loader) {
        loader.style.opacity = '0';
        loader.classList.add('hidden');
        setTimeout(() => {
            loader.style.display = 'none';
        }, 300);
    }

    initPageAnimations();
}

document.addEventListener('DOMContentLoaded', () => {
    initLoaderAnimation();
    // Hard safety net: never remain stuck on the loading screen
    setTimeout(() => {
        finishLoader(document.getElementById('loader'));
    }, 2500);
});

window.addEventListener('load', () => {
    setTimeout(() => {
        finishLoader(document.getElementById('loader'));
    }, 600);
});

function initLoaderAnimation() {
    const loader = document.getElementById('loader');
    const loaderPercent = document.getElementById('loaderPercent');
    if (!loader) return;

    if (prefersReducedMotion || typeof anime === 'undefined') {
        if (loaderPercent) loaderPercent.textContent = '100%';
        finishLoader(loader);
        showFinalValues();
        return;
    }

    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += 25 + Math.random() * 20;
        if (progress >= 100) {
            progress = 100;
            clearInterval(progressInterval);
            if (loaderPercent) loaderPercent.textContent = '100%';

            setTimeout(() => {
                anime({
                    targets: loader,
                    opacity: [1, 0],
                    duration: 250,
                    easing: 'easeInOutQuad',
                    complete: () => finishLoader(loader)
                });
            }, 100);
        } else if (loaderPercent) {
            loaderPercent.textContent = Math.floor(progress) + '%';
        }
    }, 60);
}

function initPageAnimations() {
    if (typeof anime === 'undefined' || prefersReducedMotion) {
        showFinalValues();
        return;
    }

    setTimeout(() => {
        try {
            initHeroAnimations();
            initSkillAnimations();
            initTimelineAnimations();
            initProjectAnimations();
            initContactAnimations();
            animateStats();
            initParallax();
        } catch (err) {
            showFinalValues();
        }
    }, 150);
}

function initHeroAnimations() {
    if (typeof anime === 'undefined') return;

    const heroName = document.getElementById('heroName');
    if (heroName) {
        const nameValue = heroName.querySelector('.name-value');
        if (nameValue) {
            const originalText = nameValue.textContent;
            nameValue.textContent = '';
            anime({
                targets: { value: 0 },
                value: originalText.length,
                duration: 1200,
                delay: 300,
                easing: 'easeInOutQuad',
                update: function (anim) {
                    const length = Math.floor(anim.animatables[0].target.value);
                    nameValue.textContent = originalText.substring(0, length);
                },
                complete: () => {
                    const cursor = document.createElement('span');
                    cursor.className = 'name-cursor';
                    cursor.textContent = '|';
                    cursor.style.animation = 'blink 1s infinite';
                    nameValue.appendChild(cursor);
                    setTimeout(() => cursor.remove(), 1800);
                }
            });
        }
    }

    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        anime({
            targets: heroTitle,
            opacity: [0.3, 1],
            translateX: [-20, 0],
            delay: 500,
            duration: 800,
            easing: 'easeOutExpo'
        });
    }

    const heroDescription = document.querySelector('.hero-description');
    if (heroDescription) {
        anime({
            targets: heroDescription,
            opacity: [0.3, 1],
            translateY: [15, 0],
            delay: 700,
            duration: 800,
            easing: 'easeOutExpo'
        });
    }

    const heroButtons = document.querySelectorAll('.hero-buttons .btn');
    if (heroButtons.length > 0) {
        anime({
            targets: heroButtons,
            opacity: [0.5, 1],
            scale: [0.92, 1],
            delay: anime.stagger(100, { start: 900 }),
            duration: 600,
            easing: 'easeOutBack'
        });
    }

    const socialIcons = document.querySelectorAll('.hero-social .social-icon');
    if (socialIcons.length > 0) {
        anime({
            targets: socialIcons,
            opacity: [0.5, 1],
            scale: [0.8, 1],
            delay: anime.stagger(80, { start: 1100 }),
            duration: 600,
            easing: 'easeOutBack'
        });
    }

    const profileImage = document.getElementById('profileImage');
    if (profileImage) {
        anime({
            targets: profileImage,
            opacity: [0.5, 1],
            scale: [0.9, 1],
            delay: 600,
            duration: 900,
            easing: 'easeOutExpo'
        });

        profileImage.addEventListener('mouseenter', () => {
            anime({
                targets: profileImage,
                scale: 1.06,
                duration: 350,
                easing: 'easeOutQuad'
            });
        });

        profileImage.addEventListener('mouseleave', () => {
            anime({
                targets: profileImage,
                scale: 1,
                duration: 350,
                easing: 'easeOutQuad'
            });
        });
    }

    const badges = document.querySelectorAll('.floating-badge');
    badges.forEach((badge, index) => {
        anime({
            targets: badge,
            opacity: [0.5, 1],
            scale: [0.9, 1],
            delay: 900 + (index * 150),
            duration: 600,
            easing: 'easeOutBack'
        });
    });
}

function initSkillAnimations() {
    const skillsSection = document.getElementById('skills');
    if (!skillsSection) return;

    const skillItems = skillsSection.querySelectorAll('.skill-item');
    skillItems.forEach(item => {
        const progressBar = item.querySelector('.skill-progress');
        const percent = parseInt(item.getAttribute('data-percent') || 0);
        if (!progressBar) return;

        inView(item, () => {
            if (typeof anime !== 'undefined') {
                anime({
                    targets: progressBar,
                    width: ['0%', percent + '%'],
                    duration: 1200,
                    easing: 'easeOutExpo',
                    delay: 150
                });
            } else {
                progressBar.style.width = percent + '%';
            }
        }, { amount: 0.2 });
    });
}

function initTimelineAnimations() {
    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach((item, index) => {
        inView(item, () => {
            animateElement(item, { opacity: [0.4, 1], x: [-25, 0] }, { duration: 0.7, delay: index * 0.12 });
        }, { amount: 0.15 });
    });
}

function initProjectAnimations() {
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach((card, index) => {
        inView(card, () => {
            animateElement(card, { opacity: [0.4, 1], y: [25, 0], scale: [0.96, 1] }, { duration: 0.7, delay: index * 0.08 });
        }, { amount: 0.1 });

        card.addEventListener('mouseenter', () => {
            if (typeof anime !== 'undefined') {
                anime({ targets: card, scale: 1.02, duration: 250, easing: 'easeOutQuad' });
            }
        });

        card.addEventListener('mouseleave', () => {
            if (typeof anime !== 'undefined') {
                anime({ targets: card, scale: 1, duration: 250, easing: 'easeOutQuad' });
            }
        });
    });
}

function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-count') || 0);
        inView(stat, () => {
            if (typeof anime !== 'undefined') {
                anime({
                    targets: { value: 0 },
                    value: target,
                    duration: 1400,
                    easing: 'easeOutExpo',
                    update: function (anim) {
                        stat.textContent = Math.floor(anim.animatables[0].target.value);
                    }
                });
            } else {
                stat.textContent = target;
            }
        }, { amount: 0.2 });
    });
}

function initContactAnimations() {
    const contactItems = document.querySelectorAll('.contact-item');
    contactItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            if (typeof anime !== 'undefined') {
                anime({ targets: item, scale: 1.02, duration: 200, easing: 'easeOutQuad' });
            }
        });
        item.addEventListener('mouseleave', () => {
            if (typeof anime !== 'undefined') {
                anime({ targets: item, scale: 1, duration: 200, easing: 'easeOutQuad' });
            }
        });
    });
}

function initParallax() {
    const profileImage = document.getElementById('profileImage');
    if (!profileImage) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                const offset = Math.min(scrolled * 0.25, 80);
                profileImage.style.transform = `translateY(${offset}px)`;

                const gridBg = document.querySelector('.code-grid-bg');
                if (gridBg) {
                    gridBg.style.transform = `translateY(${scrolled * 0.15}px)`;
                }

                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

function initSmoothScroll() {
    const sections = document.querySelectorAll('section[id]');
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
            }
        });
    });

    let currentSection = '';
    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY + 150;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                if (currentSection !== sectionId) {
                    currentSection = sectionId;
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${sectionId}`) {
                            link.classList.add('active');
                        }
                    });
                }
            }
        });
    }, { passive: true });
}

window.Animations = {
    initParallax,
    initSmoothScroll
};

function showFinalValues() {
    document.querySelectorAll('.stat-number[data-count]').forEach(el => {
        el.textContent = el.getAttribute('data-count');
    });
    document.querySelectorAll('.skill-item').forEach(item => {
        const p = item.getAttribute('data-percent') || 0;
        const bar = item.querySelector('.skill-progress');
        if (bar) bar.style.width = p + '%';
    });
}
