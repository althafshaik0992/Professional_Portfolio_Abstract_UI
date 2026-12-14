// Shared by every page: theme, mobile menu, scroll-triggered motion, copy button and the spice sprinkle.
(() => {
    const html = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    const toggle = document.getElementById('themeToggle');
    const labelToggle = () => toggle.setAttribute('aria-label',
        html.dataset.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    toggle.addEventListener('click', () => {
        html.dataset.theme = html.dataset.theme === 'light' ? 'dark' : 'light';
        try { localStorage.setItem('theme', html.dataset.theme); } catch { /* storage blocked */ }
        labelToggle();
    });
    labelToggle();

    const menu = document.getElementById('menuToggle'), links = document.getElementById('links');
    const setMenu = open => {
        links.classList.toggle('open', open);
        menu.setAttribute('aria-expanded', String(open));
    };
    menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
    links.addEventListener('click', () => setMenu(false));
    addEventListener('keydown', e => {
        if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menu.focus(); }
    });

    const flows = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('run'); flows.unobserve(e.target); }
    }), { threshold: .5 });
    document.querySelectorAll('.flow').forEach(flow => {
        [...flow.children].forEach((li, i) => li.style.setProperty('--i', i));
        flows.observe(flow);
    });
    document.querySelectorAll('.greeter').forEach(g => flows.observe(g));

    document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(button.dataset.copy);
            button.textContent = 'Copied';
        } catch {
            button.textContent = 'Not copied';
        }
        setTimeout(() => { button.textContent = 'Copy'; }, 2000);
    }));

    // Spice sprinkle: one shower when the photo appears, more under the pointer.
    document.querySelectorAll('.photo').forEach(photo => {
        const canvas = photo.querySelector('.dust'), ctx = canvas.getContext('2d');
        const colours = ['#c23a12', '#e0662f', '#7a3b12', '#6f8a3a', '#a34a24'];
        let specks = [], frame = 0, last = 0;

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            specks = specks.filter(s => s.y < canvas.height + 10);
            for (const s of specks) {
                s.vy += .09; s.x += s.vx; s.y += s.vy; s.turn += s.spin;
                ctx.save();
                ctx.translate(s.x, s.y); ctx.rotate(s.turn);
                ctx.fillStyle = s.colour;
                ctx.beginPath(); ctx.ellipse(0, 0, s.size, s.size * .55, 0, 0, 7); ctx.fill();
                ctx.restore();
            }
            frame = specks.length ? requestAnimationFrame(draw) : 0;
        }
        function sprinkle(x, y, count, spread) {
            if (reduced.matches) return;
            if (canvas.width !== photo.clientWidth || canvas.height !== photo.clientHeight) {
                canvas.width = photo.clientWidth; canvas.height = photo.clientHeight;
            }
            for (let i = 0; i < count && specks.length < 400; i++) specks.push({
                x: x + (Math.random() - .5) * spread, y: y - Math.random() * 30,
                vx: (Math.random() - .5) * 1.6, vy: Math.random() * 1.5,
                size: 1.5 + Math.random() * 3, turn: Math.random() * 6, spin: (Math.random() - .5) * .2,
                colour: colours[Math.floor(Math.random() * colours.length)]
            });
            if (!frame) frame = requestAnimationFrame(draw);
        }
        photo.addEventListener('pointermove', e => {
            if (e.timeStamp - last < 30) return;
            last = e.timeStamp;
            const r = photo.getBoundingClientRect();
            sprinkle(e.clientX - r.left, e.clientY - r.top, 4, 26);
        });
        photo.addEventListener('pointerdown', e => {
            const r = photo.getBoundingClientRect();
            sprinkle(e.clientX - r.left, e.clientY - r.top, 60, 70);
        });
        const seen = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            seen.disconnect();
            for (let i = 0; i < 12; i++) setTimeout(() => sprinkle(photo.clientWidth / 2, 0, 14, photo.clientWidth), i * 110);
        }, { threshold: .5 });
        seen.observe(photo);
    });
})();
