// Add data-video="./assets/videos/filename.mp4" to a card when its clip is available.
(() => {
    const gallery = document.querySelector('.project-showcase');
    const cards = Array.from(gallery.querySelectorAll('.project-card'));
    if (!cards.length) return;
    const navigation = gallery.querySelector('.project-navigation');
    const status = navigation.querySelector('.project-status');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0;
    let player;
    let observer;
    let visible = false;
    let manualPause = false;
    let systemPause = false;

    function syncPlayback() {
        if (!player) return;
        if (!visible || document.hidden) {
            if (!player.paused) {
                systemPause = true;
                player.pause();
            }
        } else if (!manualPause && !player.ended && !reducedMotion.matches) {
            player.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
        }
    }

    function show(nextIndex) {
        observer?.disconnect();
        player?.pause();
        player?.remove();
        player = null;
        index = (nextIndex + cards.length) % cards.length;
        visible = manualPause = systemPause = false;
        const card = cards[index];
        cards.forEach(item => { item.hidden = item !== card; });
        const title = card.querySelector('h3').textContent.trim();
        status.querySelector('.project-count').textContent = [index + 1, cards.length].map(n => String(n).padStart(2, '0')).join(' / ');
        status.querySelector('.project-name').textContent = title;
        const cover = card.querySelector('img');
        cover.hidden = false;
        if (!card.dataset.video) return;

        const video = document.createElement('video');
        player = video;
        video.controls = video.muted = video.playsInline = true;
        video.preload = 'none';
        video.poster = cover.src;
        video.src = card.dataset.video;
        video.setAttribute('aria-label', 'Demonstração de ' + title);
        cover.after(video);
        cover.hidden = true;
        video.addEventListener('error', () => {
            if (player !== video) return;
            observer?.disconnect();
            video.remove();
            cover.hidden = false;
            player = null;
        });
        video.addEventListener('pause', () => {
            if (player !== video) return;
            if (!systemPause && !video.ended) manualPause = true;
            systemPause = false;
        });
        video.addEventListener('play', () => { if (player === video) manualPause = false; });
        if ('IntersectionObserver' in window) {
            observer = new IntersectionObserver(([entry]) => {
                if (player !== video) return;
                visible = entry.intersectionRatio >= 0.5;
                syncPlayback();
            }, { threshold: [0, 0.5] });
            observer.observe(video);
        }
    }

    navigation.addEventListener('click', event => {
        const button = event.target.closest('[data-step]');
        if (button) show(index + Number(button.dataset.step));
    });
    let start;
    gallery.addEventListener('touchstart', event => {
        start = event.touches.length === 1 && !event.target.closest('button,a,video')
            ? event.touches[0] : null;
    }, { passive: true });
    gallery.addEventListener('touchcancel', () => { start = null; });
    gallery.addEventListener('touchend', event => {
        if (!start) return;
        const dx = event.changedTouches[0].clientX - start.clientX;
        const dy = event.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener('visibilitychange', syncPlayback);
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) player?.pause();
        else syncPlayback();
    });
    gallery.classList.add('is-ready');
    navigation.hidden = cards.length < 2;
    show(0);
})();
