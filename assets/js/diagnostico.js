(() => {
    const bar = document.querySelector('[data-diagnostic]');
    if (!bar) return;

    const key = 'cejera:diagnostico-inicial:2027';
    const duration = 15 * 60 * 1000;
    const intro = bar.querySelector('.diagnostic-intro');
    const offer = bar.querySelector('.diagnostic-offer');
    const clock = bar.querySelector('time');
    const link = bar.querySelector('a');
    const message = 'Olá, Cejera! Quero pedir o diagnóstico inicial gratuito da minha marca. Posso te enviar o perfil do meu negócio?';
    let timer;
    let deadline;

    // Sem armazenamento persistente não há como garantir uma oferta única.
    function stop() {
        clearTimeout(timer);
        bar.hidden = true;
        link.removeAttribute('href');
    }

    function tick() {
        const seconds = Math.ceil((deadline - Date.now()) / 1000);
        if (!(seconds > 0)) return stop();
        const pad = value => String(value).padStart(2, '0');
        clock.textContent = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
        clock.dateTime = 'PT' + seconds + 'S';
        timer = setTimeout(tick, Math.min(1000, deadline - Date.now()));
    }

    function sync(start = false) {
        clearTimeout(timer);
        if (document.hidden) return;
        try {
            // Ler novamente na hora do disparo evita renovar o prazo em outra aba.
            let saved = localStorage.getItem(key);
            if (saved === null && !start) {
                bar.hidden = false;
                timer = setTimeout(() => sync(true), 3000 + Math.random() * 6000);
                return;
            }
            if (saved === null) {
                saved = String(Date.now() + duration);
                localStorage.setItem(key, saved);
            }
            deadline = Number(saved);
        } catch {
            return stop();
        }
        if (!Number.isFinite(deadline) || deadline <= Date.now()) return stop();
        link.href = 'https://wa.me/5535999286246?text=' + encodeURIComponent(message);
        bar.hidden = false;
        intro.hidden = true;
        offer.hidden = false;
        bar.classList.add('is-active');
        tick();
    }

    link.addEventListener('click', event => {
        if (Date.now() >= deadline || bar.hidden) {
            event.preventDefault();
            stop();
        }
    });
    bar.querySelector('button').addEventListener('click', () => {
        stop();
        try { localStorage.setItem(key, '0'); } catch { /* A faixa já foi fechada. */ }
        document.querySelector('#main-header .logo-container a')?.focus({ preventScroll: true });
    });
    window.addEventListener('storage', event => {
        if (event.key === key) sync();
    });
    document.addEventListener('visibilitychange', () => sync());
    window.addEventListener('pagehide', () => clearTimeout(timer));
    window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
    sync();
})();
