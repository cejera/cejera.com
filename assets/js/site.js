(function () {
    const menuButton = document.querySelector('[data-menu-toggle]');
    const navigation = document.querySelector('[data-navigation]');

    if (menuButton && navigation) {
        const closeMenu = () => {
            menuButton.setAttribute('aria-expanded', 'false');
            navigation.setAttribute('data-visible', 'false');
        };

        menuButton.addEventListener('click', () => {
            const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
            menuButton.setAttribute('aria-expanded', String(!isOpen));
            navigation.setAttribute('data-visible', String(!isOpen));
        });

        navigation.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeMenu();
                menuButton.focus();
            }
        });
    }

    const header = document.querySelector('[data-site-header]');
    if (header) {
        const updateHeader = () => {
            header.classList.toggle('is-scrolled', window.scrollY > 40);
        };
        updateHeader();
        window.addEventListener('scroll', updateHeader, { passive: true });
    }

    document.querySelectorAll('[data-current-year]').forEach((node) => {
        const publishedYear = Number(node.textContent) || 0;
        node.textContent = String(Math.max(publishedYear, new Date().getFullYear()));
    });

    const footerNavigationIcons = new Map([
        ['/', 'home'],
        ['/projetos/', 'archive'],
        ['/moda/', 'shirt'],
        ['/design/', 'paintbrush'],
        ['/musica/', 'music'],
        ['/sobre/', 'info'],
        ['/contato/', 'mail'],
        ['/clubinho/', 'lock']
    ]);

    document.querySelectorAll('footer .footer-links a[href]').forEach((link) => {
        if (link.querySelector('svg')) return;
        const iconName = footerNavigationIcons.get(new URL(link.href, window.location.origin).pathname);
        if (!iconName) return;

        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        icon.classList.add('cejera-icon', 'footer-nav-icon');
        icon.setAttribute('viewBox', '0 0 24 24');
        icon.setAttribute('aria-hidden', 'true');
        icon.setAttribute('focusable', 'false');
        use.setAttribute('href', `/assets/icons/cejera-system-v2.svg#${iconName}`);
        icon.append(use);
        link.prepend(icon);
    });

    const studioMap = document.querySelector('#studio-map[data-map-query]');
    const googleMapsKey = document.querySelector('meta[name="google-maps-api-key"]')?.content.trim();
    if (studioMap && googleMapsKey) {
        const query = encodeURIComponent(studioMap.dataset.mapQuery);
        studioMap.src = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(googleMapsKey)}&q=${query}`;
    }

    document.querySelectorAll('.btn, .club-link, .button-technical, .button-paper').forEach((button) => {
        button.addEventListener('pointerdown', () => {
            button.classList.remove('is-pressing');
            window.requestAnimationFrame(() => {
                button.classList.add('is-pressing');
                window.setTimeout(() => button.classList.remove('is-pressing'), 190);
            });
        });
    });

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reducedMotion = motion.matches;

    // O conteúdo nasce visível. A entrada só começa quando o elemento cruza a tela.
    if (!reducedMotion && 'IntersectionObserver' in window && Element.prototype.animate) {
        const items = document.querySelectorAll(`
            [data-reveal], .section-head, .area, .club-note, .editorial > h2, .editions > a,
            .consult-photo, .split > :first-child, .example .split > div:last-child,
            .questions > details, .deliver > h2, .intro-text, .steps > li, .work,
            .consultant > *, .closer .container, .resources h2, .tool-list > a,
            .tee, .studio-invite__grid > *, .collection-header, .supernova-destaque,
            .produto-card, .adesivo-card, .historia-title, .historia-item, .contact-btn,
            .fade-in-up, .text-section, .link-card, .timeline-item, .link-item,
            .clubinho-manifest, .politica-section, .termos-section, .footer-content > div
        `);
        const running = new Map();
        function enter(item, delay, height) {
            const media = item.matches('.area, .work, .tee, .consult-photo, .produto-card, [data-reveal]');
            const depth = media ? 92 : 42;
            const lift = media ? 36 : 23;
            const tilt = height > 600 ? 0 : (media ? 5 : 3);
            const effect = item.animate([
                { opacity: 0, transform: `perspective(1050px) translate3d(0,${lift}px,-${depth}px) rotateX(${tilt}deg)` },
                { opacity: 1, transform: 'perspective(1050px) translate3d(0,0,0) rotateX(0deg)' }
            ], {
                duration: media ? 740 : 560,
                delay, easing: 'cubic-bezier(.18,.76,.22,1)', fill: 'backwards'
            });
            const layers = [effect];
            // A foto e o recorte chegam em planos separados, sem mover o trilho dos carrosséis.
            const photo = item.querySelector('.area > img, .tee-photo img, .consult-photo > img');
            if (photo) {
                layers.push(photo.animate([
                    { scale: '1.07', translate: '0 7px' },
                    { scale: '1', translate: '0 0' }
                ], { duration: 880, delay, easing: 'cubic-bezier(.17,.7,.25,1)', fill: 'backwards' }));
            }
            running.set(item, layers);
            const last = layers[layers.length - 1];
            last.onfinish = last.oncancel = () => running.delete(item);
        }

        const observer = new IntersectionObserver(entries => {
            let previousTop = -Infinity;
            let delay = 0;
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const item = entry.target;
                observer.unobserve(item);
                const { top, height } = entry.boundingClientRect;
                // Preserva a primeira dobra e os saltos de navegação por âncora ou teclado.
                if (top < window.innerHeight * .58 || item.matches(':focus-within, :target') ||
                    item.querySelector(':target') || motion.matches) continue;
                delay = Math.abs(top - previousTop) < 24 ? Math.min(150, delay + 65) : 0;
                previousTop = top;
                enter(item, delay, height);
            }
        });
        items.forEach(item => observer.observe(item));
        document.addEventListener('focusin', event => {
            for (const [item, layers] of running) {
                if (item.contains(event.target)) layers.forEach(animation => animation.cancel());
            }
        });
        motion.addEventListener?.('change', () => {
            if (motion.matches) {
                for (const layers of running.values()) layers.forEach(animation => animation.cancel());
            }
        });
    }

    // O fundo acompanha a rolagem mais devagar que os recortes em primeiro plano.
    const scene = document.querySelector('.campaign, .consult, .drop-grid, .hero-collage');
    if (scene && !reducedMotion && 'IntersectionObserver' in window) {
        let frame = 0;
        const updateScene = () => {
            frame = 0;
            const bounds = scene.getBoundingClientRect();
            const progress = Math.min(1, Math.max(0, -bounds.top / Math.max(1, bounds.height)));
            scene.style.setProperty('--depth', progress.toFixed(4));
        };
        const schedule = () => {
            if (!frame && !motion.matches) frame = requestAnimationFrame(updateScene);
        };
        const visibility = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                schedule();
                window.addEventListener('scroll', schedule, { passive: true });
                window.addEventListener('resize', schedule);
            } else {
                window.removeEventListener('scroll', schedule);
                window.removeEventListener('resize', schedule);
            }
        });
        visibility.observe(scene);
    }

    const floatStage = document.querySelector('[data-float-stage]');
    if (floatStage && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
        let frameId = 0;
        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;

        const renderLayers = () => {
            floatStage.style.setProperty('--pointer-x', currentX.toFixed(3));
            floatStage.style.setProperty('--pointer-y', currentY.toFixed(3));
        };

        const animateLayers = () => {
            currentX += (targetX - currentX) * 0.08;
            currentY += (targetY - currentY) * 0.08;
            renderLayers();

            if (Math.abs(targetX - currentX) < 0.001 && Math.abs(targetY - currentY) < 0.001) {
                currentX = targetX;
                currentY = targetY;
                renderLayers();
                frameId = 0;
                return;
            }

            frameId = window.requestAnimationFrame(animateLayers);
        };

        const startAnimation = () => {
            if (!frameId) frameId = window.requestAnimationFrame(animateLayers);
        };

        floatStage.addEventListener('pointermove', (event) => {
            const rect = floatStage.getBoundingClientRect();
            targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
            startAnimation();
        });

        floatStage.addEventListener('pointerleave', () => {
            targetX = 0;
            targetY = 0;
            startAnimation();
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && frameId) {
                window.cancelAnimationFrame(frameId);
                frameId = 0;
            } else if (!document.hidden && (targetX !== currentX || targetY !== currentY)) {
                startAnimation();
            }
        });
    }

    document.querySelectorAll('[data-waitlist-trigger]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const selector = trigger.getAttribute('data-waitlist-target') || '[data-waitlist-target]';
            const target = document.querySelector(selector);
            if (!target) return;

            target.scrollIntoView({
                behavior: reducedMotion ? 'auto' : 'smooth',
                block: 'center'
            });
            target.classList.remove('is-waitlist-highlight');
            void target.offsetWidth;
            target.classList.add('is-waitlist-highlight');

            window.setTimeout(() => {
                target.querySelector('input[type="email"]')?.focus({ preventScroll: true });
            }, reducedMotion ? 0 : 620);
            window.setTimeout(() => target.classList.remove('is-waitlist-highlight'), 2600);
        });
    });

    const exitIntent = document.querySelector('[data-exit-intent]');
    if (exitIntent && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const closeButtons = exitIntent.querySelectorAll('[data-exit-close]');
        const focusTarget = exitIntent.querySelector('[data-exit-close]');
        let isShown = false;

        try {
            isShown = window.sessionStorage.getItem('cejera-exit-intent-seen') === '1';
        } catch (_) {
            isShown = false;
        }

        const closeExitIntent = () => {
            exitIntent.hidden = true;
        };

        const showExitIntent = (event) => {
            if (isShown || event.clientY > 0) return;
            isShown = true;
            exitIntent.hidden = false;
            try {
                window.sessionStorage.setItem('cejera-exit-intent-seen', '1');
            } catch (_) {
                // O aviso continua funcionando mesmo quando o storage está indisponível.
            }
            window.requestAnimationFrame(() => focusTarget?.focus());
        };

        document.documentElement.addEventListener('mouseleave', showExitIntent);
        closeButtons.forEach((button) => button.addEventListener('click', closeExitIntent));
        exitIntent.addEventListener('click', (event) => {
            if (event.target === exitIntent) closeExitIntent();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !exitIntent.hidden) closeExitIntent();
        });
    }
})();
