// Hero scene: Althaf sends requests through both projects and follows them.
(() => {
    const map = document.getElementById('request-map');
    if (!map) return;
    const caption = document.getElementById('map-caption'), packet = map.querySelector('.packet');
    const buttons = [...document.querySelectorAll('[data-route]')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ready = 'Choose a request to follow it through the backend.';
    // Each route: button, middle node, last node, then one caption per step.
    const projects = {
        orion: {
            start: 'Mac app',
            left: ['Check email', 'Friday', 'Gmail', 'You say “Hey Orion, check my email.”', 'Gemini understands and picks Friday.', 'Friday takes the request.', 'Gmail returns the unread messages.', 'Done. Orion reads them out loud.'],
            middle: ['Check calendar', 'Oracle', 'Calendar', 'You ask what is on today.', 'Gemini understands and picks Oracle.', 'Oracle takes the request.', 'Google Calendar returns the events.', 'Done. Orion tells you the plan.'],
            right: ['Find a file', 'Vision', 'Mac files', 'You say “Find my resume.”', 'Gemini understands and picks Vision.', 'Vision starts the search.', 'The Mac returns the matches.', 'Done. Orion tells you what it found.']
        },
        spice: {
            start: 'Browser',
            left: ['Place an order', 'Orders', 'MySQL', 'The browser sends the cart.', 'Spring Boot checks who is asking.', 'The order service validates the items.', 'MySQL stores the order.', 'Done. The customer sees the order.'],
            middle: ['Take a payment', 'Payments', 'Stripe', 'The customer presses Pay.', 'Spring Boot checks who is asking.', 'The payment service prepares the charge.', 'Stripe handles the card.', 'Done. The payment is confirmed.'],
            right: ['Ship a parcel', 'Shipping', 'FedEx', 'An admin ships the order.', 'Spring Boot checks for the admin role.', 'The shipping service prepares the parcel.', 'FedEx takes over the delivery.', 'Done. The order can be tracked.']
        }
    };
    const tabs = [...document.querySelectorAll('[data-project]')];
    let project = 'orion';
    let run = 0;

    // The person: hands type, point at the packet, or give a thumbs up.
    const head = map.querySelector('.head'), pupils = map.querySelector('.pupils');
    const at = { x: 220, y: 26 };
    let mood = 'rest', frame = 0, before = 0, quietAt = 0;
    const look = { x: 0, y: 0 };
    const arms = [-1, 1].map(side => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.innerHTML = `<path fill="none" stroke="${side < 0 ? '#f3fbf7' : '#e3f2ea'}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
            <g><g class="pointing"><path d="M0 0V-17" stroke="#c98f66" stroke-width="7" stroke-linecap="round"/><circle r="10.5" fill="#c98f66"/></g>
            <g class="thumb" display="none"><path d="M-7 0Q-8-9-4-20" fill="none" stroke="#c98f66" stroke-width="9" stroke-linecap="round"/><rect x="-13" y="-8" width="27" height="23" rx="8" fill="#c98f66"/><path d="M2-2.500H13M2 3.500H13M2 9.500H11" stroke="#8a5636" stroke-width="2" stroke-linecap="round"/></g></g>`;
        map.querySelector('.arms').append(g);
        const rest = { x: 220 + side * 50, y: 431 };
        return { side, rest, sleeve: g.firstElementChild, hand: g.lastElementChild, x: rest.x, y: rest.y, turn: -side * 70 };
    });

    function pose(now) {
        const dt = Math.min((now - before) / 1000, .05), t = now / 1000;
        before = now;
        const ease = (from, to, speed) => reduced ? to : from + (to - from) * (1 - Math.exp(-speed * dt));
        const busy = mood === 'point', pointing = at.x < 200 ? -1 : 1;
        look.x = ease(look.x, busy ? Math.max(-1, Math.min(1, (at.x - 220) / 110)) : 0, 8);
        look.y = ease(look.y, busy ? -1 : mood === 'type' ? 1 : 0, 8);
        head.setAttribute('transform', `rotate(${look.x * 5} 200 276) translate(0 ${look.y * 3})`);
        pupils.setAttribute('transform', `translate(${look.x * 5} ${look.y * 3})`);

        for (const arm of arms) {
            const { side, rest } = arm, shoulder = { x: 220 + side * 53, y: 412 };
            let { x, y } = rest, turn = -side * 70;
            if (mood === 'type') y -= 4 + Math.sin(t * 22 + side * 1.4) * 5;
            if (busy && side === pointing) {
                const dx = at.x - shoulder.x, dy = at.y - shoulder.y, d = Math.hypot(dx, dy);
                x = shoulder.x + dx / d * 84;
                y = shoulder.y + dy / d * 84;
                // Keep the hand clear of the face.
                x = side < 0 ? Math.min(x, 144) : Math.max(x, 296);
                turn = Math.atan2(at.x - x, y - at.y) * 180 / Math.PI;
            }
            if (mood === 'done' && side === 1) { x = 318; y = 350; turn = 0; }
            arm.x = ease(arm.x, x, mood === 'type' ? 30 : 10);
            arm.y = ease(arm.y, y, mood === 'type' ? 30 : 10);
            arm.turn = ease(arm.turn, turn, 10);
            // Two equal arm segments; the elbow always bends outwards.
            const dx = arm.x - shoulder.x, dy = arm.y - shoulder.y, d = Math.hypot(dx, dy) || 1;
            const bend = Math.sqrt(Math.max(0, 46 * 46 - d * d / 4)), way = Math.sign(dy) * -side || 1;
            let ex = shoulder.x + dx / 2 + dy / d * bend * -way, ey = shoulder.y + dy / 2 - dx / d * bend * -way;
            if ((ex - shoulder.x) * side < 0) { ex = shoulder.x + dx - (ex - shoulder.x); ey = shoulder.y + dy - (ey - shoulder.y); }
            ey = Math.min(ey, 430);
            arm.sleeve.setAttribute('d', `M${shoulder.x} ${shoulder.y}L${ex} ${ey}L${arm.x} ${arm.y}`);
            arm.hand.setAttribute('transform', `translate(${arm.x} ${arm.y}) rotate(${arm.turn})`);
        }
        frame = !reduced && (mood !== 'rest' || now < quietAt) ? requestAnimationFrame(pose) : 0;
    }
    function feel(next) {
        mood = next;
        const thumb = next === 'done';
        arms[1].hand.querySelector('.thumb').setAttribute('display', thumb ? 'inline' : 'none');
        arms[1].hand.querySelector('.pointing').setAttribute('display', thumb ? 'none' : 'inline');
        quietAt = performance.now() + 1500;
        if (!frame) { before = performance.now(); frame = requestAnimationFrame(pose); }
    }

    const wait = ms => new Promise(done => setTimeout(done, ms));
    const move = (line, back, id) => new Promise(done => {
        const length = line.getTotalLength(), start = performance.now();
        (function step(now) {
            if (id !== run) return done();
            const t = Math.min(Math.max(now - start, 0) / 480, 1), eased = t * t * (3 - 2 * t);
            const p = line.getPointAtLength(length * (back ? 1 - eased : eased));
            at.x = p.x; at.y = p.y;
            packet.setAttribute('transform', `translate(${p.x} ${p.y})`);
            t < 1 ? requestAnimationFrame(step) : done();
        })(start);
    });
    const clear = () => map.querySelectorAll('.on').forEach(e => e.classList.remove('on'));

    async function send(name) {
        const id = ++run, text = projects[project][name].slice(3);
        const nodes = ['start', 'api', name, `${name}-end`].map(n => map.querySelector(`[data-node="${n}"]`));
        const lines = ['api', name, `${name}-end`].map(n => map.querySelector(`[data-line="${n}"]`));
        clear();
        packet.classList.remove('on');
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.route === name)));
        if (reduced) {
            [...nodes, ...lines].forEach(e => e.classList.add('on'));
            caption.textContent = text.join(' ');
            feel('done');
            return;
        }
        for (let i = 0; i < nodes.length; i++) {
            if (i) {
                lines[i - 1].classList.add('on');
                packet.classList.add('on');
                feel('point');
                await move(lines[i - 1], false, id);
                if (id !== run) return;
            }
            nodes[i].classList.add('on');
            caption.textContent = text[i];
            if (!i) feel('type');
            await wait(850);
            if (id !== run) return;
            packet.classList.add('on');
        }
        for (const line of [...lines].reverse()) {
            await move(line, true, id);
            if (id !== run) return;
        }
        packet.classList.remove('on');
        caption.textContent = text[4];
        feel('done');
        await wait(2400);
        if (id !== run) return;
        feel('rest');
        return true;
    }
    function show(name) {
        project = name;
        const label = (node, text) => { map.querySelector(`[data-node="${node}"] text`).textContent = text; };
        label('start', projects[name].start);
        buttons.forEach(b => {
            const [button, middle, end] = projects[name][b.dataset.route];
            b.textContent = button;
            label(b.dataset.route, middle);
            label(`${b.dataset.route}-end`, end);
        });
        tabs.forEach(t => t.setAttribute('aria-pressed', String(t.dataset.project === name)));
    }
    tabs.forEach(t => t.addEventListener('click', () => {
        caption.setAttribute('aria-live', 'polite');
        show(t.dataset.project);
        send('left');
    }));
    buttons.forEach(b => b.addEventListener('click', () => {
        caption.setAttribute('aria-live', 'polite');
        send(b.dataset.route);
    }));
    caption.textContent = ready;
    feel('rest');
    // On arrival each project runs once, unless the visitor takes over.
    if (!reduced) setTimeout(async () => {
        if (run || !await send('left')) return;
        show('spice');
        send('left');
    }, 1100);
})();
