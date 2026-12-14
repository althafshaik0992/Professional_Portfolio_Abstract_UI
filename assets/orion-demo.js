// Interactive replay of Orion Core's dashboard. The replies are samples, nothing is live.
(() => {
    const demo = document.getElementById('orion-demo');
    if (!demo) return;

    // name, job, colour, request, reply, icon (24 x 24 strokes)
    const agents = [
        ['Jarvis', 'Opens apps', '#6db8ff', 'Open WhatsApp.', 'Opening WhatsApp.', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
        ['Friday', 'Email', '#ff9d7a', 'Check my email.', 'You have three unread emails. Sam Rivera says the garden contract is ready and asks you to sign it by Friday.', 'M3 6h18v13H3zM3 7l9 7 9-7'],
        ['Oracle', 'Calendar', '#b79bff', 'What is on my calendar today?', 'Two things today: the team call at ten, and the dentist at half past three.', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2'],
        ['Zeus', 'Mac health', '#8ee8f0', 'How is my Mac doing?', 'Your Mac is fine. The battery is at 82 percent and there is plenty of disk space.', 'M13 2 5 14h6l-1 8 8-12h-6z'],
        ['Stark', 'Code help', '#ff8a7a', 'Stark, what is a Java record?', 'A compact class for immutable data. Java writes the constructor, accessors, equals and hashCode for you.', 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16'],
        ['Steve', 'Tasks', '#67e3a6', 'Remind me to call Sam at 5 PM.', 'Done. I will remind you to call Sam at 5 PM.', 'M3 6l2 2 3-4M3 13l2 2 3-4M3 20l2 2 3-4M12 6h9M12 13h9M12 20h9'],
        ['Harold', 'Web search', '#6fd3ff', 'What is the weather in Boston?', 'It is 41 degrees and cloudy in Boston.', 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21M4 10.5h13M10.5 4c-4 4-4 9 0 13 4-4 4-9 0-13'],
        ['Vision', 'Finds files', '#9fe08a', 'Find my resume.', 'I found one match in your Documents folder. Shall I open it?', 'M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
        ['Banner', 'Math', '#5ee6c8', 'What is 17 percent of 240?', '17 percent of 240 is 40.8.', 'M19 5 5 19M7.5 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM16.5 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'],
        ['Ultron', 'Briefing', '#ff8fc4', 'Give me my daily briefing.', 'Two meetings today, three unread emails and one open task.', 'M3 18h18M6 18a6 6 0 0 1 12 0M12 4v4M4 9l3 3M20 9l-3 3'],
        ['Specter', 'Security', '#9fb0ff', 'Check the security of my Mac.', 'The firewall and disk encryption are both on. Nothing needs your attention.', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4'],
        ['Jerome', 'Music', '#dd8bff', 'Play some music.', 'Playing your music now.', 'M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4'],
        ['Hulk', 'Workouts', '#93e07a', 'I ran 5 kilometers in 30 minutes.', 'Logged. That is a pace of six minutes per kilometer.', 'M7 12h10M7 6v12M17 6v12M3 9v6M21 9v6'],
        ['Orion', 'Team lead', '#b39bff', 'Remember that I live in Boston.', 'Got it. I will remember that you live in Boston.', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM7 15l4-4 3 2 3-5']
    ];
    const glyph = d => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    const ticks = Array.from({ length: 60 }, (_, i) => {
        const length = 8 + Math.abs(Math.sin(i * 1.7)) * 16;
        return `<g transform="rotate(${i * 6})"><line class="tick" y1="-68" y2="${-68 - length}" style="--d:-${(i * 37 % 50) / 50}s"/></g>`;
    }).join('');

    demo.innerHTML = `
        <div class="demo-stage">
            <div class="orb"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle class="ring" r="58"/>${ticks}</svg><div id="orb-icon"></div></div>
            <div id="orion-live"><p class="said"></p><p class="who"></p><p class="job"></p><p class="reply"></p></div>
        </div>
        <div class="agents" role="group" aria-label="Choose an agent">${agents.map(([name, job, colour, , , icon], i) =>
            `<button type="button" data-i="${i}" aria-pressed="false" style="--a:${colour}">${glyph(icon)}<span>${name}</span><small>${job}</small></button>`).join('')}</div>
        <div class="demo-foot"><p>Demo with sample replies</p><button type="button" id="orion-play"></button></div>`;

    const find = s => demo.querySelector(s);
    const said = find('.said'), who = find('.who'), job = find('.job'), reply = find('.reply');
    const live = find('#orion-live'), icon = find('#orb-icon'), playButton = find('#orion-play');
    const buttons = [...demo.querySelectorAll('.agents button')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = 0, auto = !reduced, visible = false, timer = 0;

    // Every step goes through one timer, so a new agent always cancels the old one.
    const later = (step, ms) => { clearTimeout(timer); timer = setTimeout(step, ms); };

    function show(i, animate) {
        clearTimeout(timer);
        current = i;
        const [name, work, colour, request, answer, path] = agents[i];
        demo.style.setProperty('--c', colour);
        demo.classList.remove('speaking');
        buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
        who.textContent = name;
        job.textContent = work;
        icon.innerHTML = glyph(path);
        reply.replaceChildren(...answer.split(' ').flatMap(word => {
            const span = document.createElement('span');
            span.textContent = word;
            return [span, ' ']; 
        }));
        const words = [...reply.children];
        if (!animate) {
            said.textContent = `You: ${request}`;
            words.forEach(w => w.classList.add('on'));
            return;
        }
        let typed = 0, spoken = 0;
        said.textContent = 'You: ';
        const type = () => {
            said.textContent = `You: ${request.slice(0, ++typed)}`;
            if (typed < request.length) return later(type, 32);
            later(() => { demo.classList.add('speaking'); speak(); }, 450);
        };
        const speak = () => {
            words[spoken++].classList.add('on');
            if (spoken < words.length) return later(speak, 150);
            later(() => {
                demo.classList.remove('speaking');
                if (auto) later(() => show((current + 1) % agents.length, true), 2200);
            }, 350);
        };
        later(type, 350);
    }
    function setAuto(on) {
        auto = on;
        playButton.textContent = on ? 'Pause' : 'Play all agents';
        live.setAttribute('aria-live', on ? 'off' : 'polite');
    }

    playButton.addEventListener('click', () => {
        setAuto(!auto);
        show(current, auto);
    });
    buttons.forEach((b, i) => b.addEventListener('click', () => { setAuto(false); show(i, !reduced); }));

    setAuto(auto);
    show(current, false);
    new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting === visible) return;
        visible = entry.isIntersecting;
        if (auto) show(current, visible);
    }, { threshold: .25 }).observe(demo);
})();
