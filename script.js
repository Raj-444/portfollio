/* ==========================================================================
   PAPER & INK / NIGHT & CHAMPAGNE GLITTER — INTERACTIVE MOTION ENGINE
   Lenis Smooth Scroll + Three.js WebGL Shaders + Editorial Micro-Interactions
   ========================================================================== */

(() => {
    const html = document.documentElement;
    let motionEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isDark = localStorage.getItem('theme') === 'dark';
    let lenis = null;

    if (isDark) html.classList.add('dark');
    if (!motionEnabled) html.classList.add('still');

    /* ----------------------------------------------------------------------
       0. GOOEY ORBITING INK-DROP LOADER (matches vandanar.design) + CYCLING ROLES
    ---------------------------------------------------------------------- */
    (function runInkDropLoader() {
        const box = document.getElementById('loader');
        const num = document.getElementById('ldNum');
        const g = document.getElementById('ldDrops');

        if (!motionEnabled || !box || !num || !g) {
            if (box) box.remove();
            html.classList.remove('loading');
            html.classList.add('loaded');
            return;
        }

        const NS = 'http://www.w3.org/2000/svg';
        const drops = [];
        for (let i = 0; i < 7; i++) {
            const c = document.createElementNS(NS, 'circle');
            g.appendChild(c);
            drops.push({
                el: c,
                a: (i / 7) * Math.PI * 2,
                s: 0.6 + Math.random() * 0.9,
                o: 18 + Math.random() * 22,
                r: 6 + Math.random() * 8,
            });
        }

        const start = performance.now();
        let loaded = document.readyState === 'complete';
        let shown = 0;
        let done = false;
        let flood = 0;
        let gone = false;
        let lastF = start;

        window.addEventListener('load', () => { loaded = true; });
        setTimeout(() => { loaded = true; }, 2200);

        function finish() {
            box.classList.add('flood');
            setTimeout(() => {
                box.classList.add('lift');
                html.classList.remove('loading');
                html.classList.add('loaded');
                setTimeout(() => {
                    gone = true;
                    box.remove();
                }, 950);
            }, 440);
        }

        function frame() {
            const now = performance.now();
            const dt = Math.min(0.1, (now - lastF) / 1000) * 60;
            lastF = now;
            const t = (now - start) / 1000;

            const goal = loaded && t > 0.75 ? 100 : Math.min(88, 100 * (1 - Math.exp(-t * 0.95)));
            shown += (goal - shown) * (1 - Math.pow(1 - (loaded ? 0.16 : 0.065), dt));
            if (goal === 100 && shown > 98.6) shown = 100;
            num.textContent = Math.floor(shown);

            const p = shown / 100;
            if (shown === 100 && !done) {
                done = true;
                finish();
            }
            if (done) flood = Math.min(1, flood + 0.055 * dt);

            drops.forEach((d, k) => {
                const ang = d.a + t * d.s * (k % 2 ? -1 : 1);
                const orbit = d.o * (1 - p * 0.75) + Math.sin(t * 2 + k) * 4;
                d.el.setAttribute('cx', (Math.cos(ang) * orbit).toFixed(2));
                d.el.setAttribute('cy', (Math.sin(ang) * orbit).toFixed(2));
                d.el.setAttribute('r', (d.r * (0.35 + p * 1.6) + flood * flood * 460).toFixed(2));
            });

            if (!gone) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    })();

    const roles = [
        ['FULL-STACK', 'DEVELOPER'],
        ['AI AUTOMATION', 'ENGINEER'],
        ['SAAS MVP', 'ARCHITECT'],
        ['CREATIVE', 'CODER'],
    ];
    let roleIdx = 0;
    const roleTop = document.getElementById('roleTop');
    const roleBottom = document.getElementById('roleBottom');
    const scrambleChars = '*>/:1/]{};+#=<0_';

    function scrambleTo(el, targetText) {
        let frame = 0;
        const total = 42;
        const tick = () => {
            frame++;
            const progress = frame / total;
            el.textContent = [...targetText].map((ch, idx) => {
                if (ch === ' ') return ' ';
                if (idx / targetText.length < progress) return ch;
                return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
            }).join('');
            if (frame < total) requestAnimationFrame(tick);
            else el.textContent = targetText;
        };
        requestAnimationFrame(tick);
    }

    function swapRoleLine(slot, newText, alignClass, delayMs, mode) {
        if (!slot) return;
        const current = slot.querySelector('.role-line.active');

        // Mode 0: Cipher Scramble in-place
        if (mode === 0 && current) {
            setTimeout(() => scrambleTo(current, newText), delayMs);
            return;
        }

        // Mode 2: Soft Gaussian Blur Dissolve
        if (mode === 2 && current) {
            setTimeout(() => {
                current.style.transition = 'filter 0.9s ease, opacity 0.9s ease';
                current.style.filter = 'blur(14px)';
                current.style.opacity = '0';
                setTimeout(() => {
                    current.textContent = newText;
                    current.style.filter = 'blur(0px)';
                    current.style.opacity = '1';
                }, 880);
            }, delayMs);
            return;
        }

        // Mode 1 & 3: Masked Vertical Roll
        const next = document.createElement('h1');
        next.className = `mega-line ${alignClass} role-line enter-from`;
        next.textContent = newText;
        slot.appendChild(next);

        setTimeout(() => {
            void next.offsetHeight;
            if (current) {
                current.classList.remove('active');
                current.classList.add('exit-to');
                setTimeout(() => current.remove(), 1200);
            }
            next.classList.remove('enter-from');
            next.classList.add('active');
        }, delayMs);
    }

    if (roleTop && roleBottom) {
        setInterval(() => {
            if (!motionEnabled || document.hidden) return;
            roleIdx = (roleIdx + 1) % roles.length;
            const [topText, bottomText] = roles[roleIdx];
            const mode = roleIdx % 3;
            swapRoleLine(roleTop, topText, 'mega-left', 0, mode);
            swapRoleLine(roleBottom, bottomText, 'mega-right', 200, mode);
        }, 6000);
    }

    /* ----------------------------------------------------------------------
       1. PER-CHARACTER LINK ROLL (.roll[data-roll])
    ---------------------------------------------------------------------- */
    document.querySelectorAll('[data-roll]').forEach((el) => {
        const text = el.textContent;
        el.textContent = '';
        [...text].forEach((char, i) => {
            const span = document.createElement('span');
            span.className = 'ch';
            span.style.setProperty('--i', i);
            span.textContent = char;
            el.appendChild(span);
        });
    });

    /* ----------------------------------------------------------------------
       2. LENIS SMOOTH INERTIAL SCROLLING
    ---------------------------------------------------------------------- */
    function initLenis() {
        if (typeof Lenis === 'undefined' || !motionEnabled) return;
        lenis = new Lenis({
            duration: 2.0,
            wheelMultiplier: 0.62,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
        });
        function raf(time) {
            if (lenis) lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }
    initLenis();

    // Smooth anchor navigation
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            closeDrawer();
            if (lenis && motionEnabled) {
                lenis.scrollTo(target, { offset: 0 });
            } else {
                target.scrollIntoView({ behavior: motionEnabled ? 'smooth' : 'auto' });
            }
        });
    });

    /* ----------------------------------------------------------------------
       3. CUSTOM DIFFERENCE CURSOR (Morphing Labels + Press) & MAGNETIC PILLS
    ---------------------------------------------------------------------- */
    const cursor = document.getElementById('cursor');
    const cursorLabel = document.getElementById('cursorLabel');
    if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
        let tx = cx, ty = cy;

        window.addEventListener('mousemove', (e) => {
            tx = e.clientX;
            ty = e.clientY;
            cursor.classList.add('visible');
        }, { passive: true });

        window.addEventListener('mouseleave', () => cursor.classList.remove('visible'));
        window.addEventListener('mousedown', () => cursor.classList.add('down'));
        window.addEventListener('mouseup', () => cursor.classList.remove('down'));

        const interactiveSel = 'a, button, .work-tab, .cert-item, .ripple-frame, .portrait-wrap';
        document.addEventListener('mouseover', (e) => {
            const target = e.target.closest(interactiveSel);
            if (!target) return;
            let label = '';
            if (target.matches('.ripple-frame, .portrait-wrap')) label = 'STIR';
            else if (target.matches('.cert-item')) label = 'ZOOM';
            else if (target.id === 'copyEmailBtn') label = 'COPY';
            else if (target.id === 'workLiveBtn') label = 'VIEW ↗';

            if (label && cursorLabel) {
                cursorLabel.textContent = label;
                cursor.classList.add('has-label');
                cursor.classList.remove('hover');
            } else {
                cursor.classList.add('hover');
                cursor.classList.remove('has-label');
            }
        });
        document.addEventListener('mouseout', (e) => {
            if (e.target.closest(interactiveSel)) {
                cursor.classList.remove('hover', 'has-label');
                if (cursorLabel) cursorLabel.textContent = '';
            }
        });

        function tickCursor() {
            const ease = motionEnabled ? 0.16 : 1;
            cx += (tx - cx) * ease;
            cy += (ty - cy) * ease;
            cursor.style.left = `${cx}px`;
            cursor.style.top = `${cy}px`;
            requestAnimationFrame(tickCursor);
        }
        tickCursor();
    }

    // Magnetic lean on .pill buttons
    document.querySelectorAll('.pill').forEach((pill) => {
        pill.addEventListener('mousemove', (e) => {
            if (!motionEnabled) return;
            const r = pill.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
            const dy = (e.clientY - (r.top + r.height / 2)) * 0.14;
            pill.style.transform = `translate(${dx}px, ${dy}px)`;
        });
        pill.addEventListener('mouseleave', () => {
            pill.style.transform = '';
        });
    });

    /* ----------------------------------------------------------------------
       4. FLOATING MENU PILL & DRAWER
    ---------------------------------------------------------------------- */
    const menuPill = document.getElementById('menuPill');
    const menuDrawer = document.getElementById('menuDrawer');

    function updateMenuPillVisibility() {
        if (!menuPill) return;
        if (window.scrollY > 120 || window.innerWidth <= 960) {
            menuPill.classList.add('visible');
        } else if (!menuDrawer.classList.contains('open')) {
            menuPill.classList.remove('visible');
        }
    }
    window.addEventListener('scroll', updateMenuPillVisibility, { passive: true });
    window.addEventListener('resize', updateMenuPillVisibility, { passive: true });
    updateMenuPillVisibility();

    function closeDrawer() {
        if (!menuDrawer) return;
        menuDrawer.classList.remove('open');
        menuDrawer.setAttribute('aria-hidden', 'true');
        if (menuPill) {
            menuPill.setAttribute('aria-expanded', 'false');
            menuPill.querySelector('.mp-text').textContent = 'MENU';
        }
        if (lenis) lenis.start();
    }

    if (menuPill && menuDrawer) {
        menuPill.addEventListener('click', () => {
            const willOpen = !menuDrawer.classList.contains('open');
            menuDrawer.classList.toggle('open', willOpen);
            menuDrawer.setAttribute('aria-hidden', String(!willOpen));
            menuPill.setAttribute('aria-expanded', String(willOpen));
            menuPill.querySelector('.mp-text').textContent = willOpen ? 'CLOSE' : 'MENU';
            if (lenis) willOpen ? lenis.stop() : lenis.start();
        });
    }

    /* ----------------------------------------------------------------------
       5. MOTION KILL-SWITCH & RADIAL THEME SWITCHER
    ---------------------------------------------------------------------- */
    const motionToggles = [
        document.getElementById('motionToggle'),
        document.getElementById('motionToggleDrawer'),
    ].filter(Boolean);

    function syncMotionUI() {
        motionToggles.forEach((btn) => btn.setAttribute('aria-pressed', String(motionEnabled)));
        html.classList.toggle('still', !motionEnabled);
        if (!motionEnabled && lenis) {
            lenis.destroy();
            lenis = null;
        } else if (motionEnabled && !lenis) {
            initLenis();
        }
    }
    motionToggles.forEach((btn) => {
        btn.addEventListener('click', () => {
            motionEnabled = !motionEnabled;
            syncMotionUI();
        });
    });
    syncMotionUI();

    const themeSwitches = [
        document.getElementById('themeSwitchHero'),
        document.getElementById('themeSwitchFooter'),
    ].filter(Boolean);
    const themeRipple = document.getElementById('themeRipple');

    function syncThemeLabels() {
        themeSwitches.forEach((btn) => {
            const lbl = btn.querySelector('.ts-label');
            if (lbl) lbl.textContent = isDark ? 'BACK TO PAPER' : 'NIGHT MODE';
        });
    }
    syncThemeLabels();

    themeSwitches.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            const rect = btn.getBoundingClientRect();
            const rx = `${rect.left + rect.width / 2}px`;
            const ry = `${rect.top + rect.height / 2}px`;
            const nextDark = !isDark;

            if (themeRipple && motionEnabled) {
                themeRipple.style.setProperty('--rx', rx);
                themeRipple.style.setProperty('--ry', ry);
                themeRipple.style.background = nextDark ? '#0F0F11' : '#E9E9E6';
                themeRipple.classList.add('expanding');
                setTimeout(() => {
                    isDark = nextDark;
                    html.classList.toggle('dark', isDark);
                    localStorage.setItem('theme', isDark ? 'dark' : 'light');
                    syncThemeLabels();
                }, 320);
                setTimeout(() => themeRipple.classList.remove('expanding'), 760);
            } else {
                isDark = nextDark;
                html.classList.toggle('dark', isDark);
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
                syncThemeLabels();
            }
        });
    });

    /* ----------------------------------------------------------------------
       6. STICKY WORD-BY-WORD INTRO SCROLL REVEAL
    ---------------------------------------------------------------------- */
    const introWrap = document.getElementById('intro');
    const introEl = document.getElementById('introStatement');
    const introProgress = document.getElementById('introProgress');

    if (introEl && introWrap) {
        const words = introEl.textContent.trim().split(/\s+/);
        introEl.textContent = '';
        const wordSpans = words.map((w) => {
            const span = document.createElement('span');
            span.className = 'w';
            span.textContent = w;
            introEl.appendChild(span);
            return span;
        });

        function updateIntroReveal() {
            const rect = introWrap.getBoundingClientRect();
            const total = introWrap.offsetHeight - window.innerHeight;
            const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, total)));
            const litCount = Math.floor(progress * (wordSpans.length + 1));
            wordSpans.forEach((span, idx) => {
                span.classList.toggle('lit', !motionEnabled || idx < litCount);
            });
            if (introProgress) introProgress.style.width = `${(progress * 100).toFixed(1)}%`;
        }
        window.addEventListener('scroll', updateIntroReveal, { passive: true });
        updateIntroReveal();
    }

    /* ----------------------------------------------------------------------
       7. SELECTED WORK SHOWCASE (Shared PROJECTS_DATA + Continuous Scrub)
    ---------------------------------------------------------------------- */
    const projects = window.PROJECTS_DATA || [];

    let workRippleCtrl = null;
    let activeProjectIdx = -1;
    const workWrap = document.getElementById('work');
    const workInfo = document.getElementById('workInfo');
    const workVisualFrame = document.getElementById('workVisualFrame');
    const workTabs = document.querySelectorAll('.work-tab');

    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const smoothstep = (e0, e1, x) => {
        const t = clamp01((x - e0) / Math.max(0.0001, e1 - e0));
        return t * t * (3 - 2 * t);
    };

    function applyProjectData(idx) {
        if (idx === activeProjectIdx) return;
        const p = projects[idx];
        if (!p) return;
        activeProjectIdx = idx;

        document.getElementById('workCounter').textContent = p.num;
        document.getElementById('workTitle').textContent = p.title;
        document.getElementById('workRole').textContent = p.roleLine || p.role;
        document.getElementById('workDesc').innerHTML = p.desc;
        document.getElementById('workLiveBtn').href = p.live;
        const ovBtn = document.getElementById('workOverviewBtn');
        if (ovBtn) ovBtn.href = `project.html?slug=${p.slug}`;

        const fallbackImg = document.getElementById('workFallbackImg');
        if (fallbackImg) {
            fallbackImg.src = p.img;
            fallbackImg.alt = p.title;
        }
        if (workRippleCtrl) workRippleCtrl.setImage(p.img);

        workTabs.forEach((tab, i) => {
            const active = i === idx;
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-selected', String(active));
            if (active && window.innerWidth <= 960) {
                tab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        });
    }

    // Continuous scroll-scrubbed Selected Work choreography (matches vandanar.design)
    if (workWrap) {
        const infoChildren = workInfo ? [...workInfo.children] : [];

        function onWorkScroll() {
            const rect = workWrap.getBoundingClientRect();
            const total = workWrap.offsetHeight - window.innerHeight;
            if (total <= 0) return;

            const globalP = clamp01(-rect.top / total);
            const scaled = Math.min(projects.length - 0.0001, globalP * projects.length);
            const idx = Math.floor(scaled);
            const t = scaled - idx; // 0.0 -> 1.0 inside current project's segment
            const isLast = idx === projects.length - 1;

            applyProjectData(idx);

            // Bottom hairline progress bars
            workTabs.forEach((tab, i) => {
                const bar = tab.querySelector('.wt-bar');
                if (!bar) return;
                if (i < idx) bar.style.width = '100%';
                else if (i === idx) bar.style.width = `${(t * 100).toFixed(1)}%`;
                else bar.style.width = '0%';
            });

            if (!motionEnabled) {
                if (workRippleCtrl) workRippleCtrl.setDevelop(1.0);
                if (workVisualFrame) workVisualFrame.style.transform = '';
                infoChildren.forEach((el) => {
                    el.style.opacity = '1';
                    el.style.transform = 'none';
                });
                return;
            }

            // 1. Canvas Coalesce (t = 0.0 -> 0.34) & Exit Dissolve (t = 0.82 -> 1.0)
            const imgIn = smoothstep(0.0, 0.34, t);
            const imgOut = isLast ? 0 : smoothstep(0.82, 1.0, t);
            const develop = clamp01(imgIn * (1 - imgOut));

            if (workRippleCtrl) workRippleCtrl.setDevelop(develop);

            // Subtle 3D perspective tilt that flattens as the canvas settles
            if (workVisualFrame) {
                const rotY = (1 - imgIn) * -10 + imgOut * 8;
                const scale = 0.93 + imgIn * 0.07 - imgOut * 0.05;
                workVisualFrame.style.transform = `rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
            }

            // 2. Left-Column Copy enters sequentially AFTER canvas starts settling (t = 0.22 -> 0.44)
            //    and fades out FIRST on exit (t = 0.76 -> 0.88)
            infoChildren.forEach((el, cIdx) => {
                const enterStart = 0.20 + cIdx * 0.045;
                const enterEnd = enterStart + 0.16;
                const cIn = smoothstep(enterStart, enterEnd, t);
                const cOut = isLast ? 0 : smoothstep(0.76 + cIdx * 0.015, 0.88 + cIdx * 0.015, t);
                const alpha = clamp01(cIn * (1 - cOut));
                const ty = (1 - cIn) * 28 - cOut * 20;
                el.style.opacity = alpha.toFixed(3);
                el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
            });
        }

        window.addEventListener('scroll', onWorkScroll, { passive: true });
        window.addEventListener('resize', onWorkScroll, { passive: true });
        applyProjectData(0);
        onWorkScroll();
    }

    workTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const idx = Number(tab.dataset.index);
            if (!workWrap) return;
            const total = workWrap.offsetHeight - window.innerHeight;
            // Scroll directly to the settled reading sweet-spot (t = 0.52) of the clicked project
            const targetY = workWrap.offsetTop + ((idx + 0.52) / projects.length) * total;
            if (lenis && motionEnabled) lenis.scrollTo(targetY);
            else window.scrollTo({ top: targetY, behavior: motionEnabled ? 'smooth' : 'auto' });
        });
    });

    /* ----------------------------------------------------------------------
       8. THREE.JS WEBGL SHADERS (Fluid Ink / Champagne Glitter + Water Ripple)
    ---------------------------------------------------------------------- */
    function initWebGL() {
        if (typeof THREE === 'undefined') return;

        // A. True Ping-Pong Fluid Ink Advection (Light) + 6,000 Champagne-Gold Glitter Particles (Dark)
        function createFluidCanvas(canvasId) {
            const canvas = document.getElementById(canvasId);
            if (!canvas) return;
            const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: 'high-performance' });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

            const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
            const quadGeo = new THREE.PlaneGeometry(2, 2);

            // Ping-pong render targets for persistent fluid ink advection
            const rtOpts = {
                minFilter: THREE.LinearFilter,
                magFilter: THREE.LinearFilter,
                format: THREE.RGBAFormat,
                type: THREE.UnsignedByteType,
            };
            let rtA = new THREE.WebGLRenderTarget(512, 512, rtOpts);
            let rtB = new THREE.WebGLRenderTarget(512, 512, rtOpts);

            const simUniforms = {
                uPrev: { value: null },
                uTime: { value: 0 },
                uRes: { value: new THREE.Vector2(512, 512) },
                uMouse: { value: new THREE.Vector2(0.5, 0.5) },
                uVel: { value: new THREE.Vector2(0.0, 0.0) },
                uActive: { value: 0.0 },
            };

            const simMat = new THREE.ShaderMaterial({
                uniforms: simUniforms,
                vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
                fragmentShader: `
                    precision highp float;
                    varying vec2 vUv;
                    uniform sampler2D uPrev;
                    uniform float uTime;
                    uniform vec2 uRes;
                    uniform vec2 uMouse;
                    uniform vec2 uVel;
                    uniform float uActive;

                    vec2 hash2(vec2 p) {
                        p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
                        return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
                    }
                    float gnoise(vec2 p) {
                        vec2 i = floor(p);
                        vec2 f = fract(p);
                        vec2 u = f * f * (3.0 - 2.0 * f);
                        return mix(
                            mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
                                dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
                            mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
                                dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
                            u.y
                        );
                    }
                    vec2 curl(vec2 p) {
                        float e = 0.02;
                        float n1 = gnoise(vec2(p.x, p.y + e));
                        float n2 = gnoise(vec2(p.x, p.y - e));
                        float n3 = gnoise(vec2(p.x + e, p.y));
                        float n4 = gnoise(vec2(p.x - e, p.y));
                        return vec2((n1 - n2) / (2.0 * e), -(n3 - n4) / (2.0 * e));
                    }

                    void main() {
                        vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
                        vec2 p = vUv * aspect;

                        // Ambient curl-noise fluid advection
                        vec2 flow = curl(p * 2.1 + vec2(uTime * 0.07, -uTime * 0.05)) * 0.0022;
                        flow += curl(p * 4.5 - vec2(uTime * 0.09, uTime * 0.06)) * 0.001;

                        // Pointer vortex & push
                        vec2 d = (vUv - uMouse) * aspect;
                        float dist = length(d);
                        float influence = exp(-dist * 7.5);
                        vec2 vortex = vec2(-d.y, d.x) * influence * 0.025 * uActive;
                        vec2 push = uVel * influence * 0.45;

                        vec2 advectedUv = vUv - (flow + vortex + push) / aspect;
                        float prev = texture2D(uPrev, clamp(advectedUv, 0.001, 0.999)).r;

                        // Gentle diffusion & decay so ink stretches into smoky tendrils
                        vec2 px = 1.0 / uRes;
                        float blur = (
                            texture2D(uPrev, advectedUv + vec2(px.x, 0.0)).r +
                            texture2D(uPrev, advectedUv - vec2(px.x, 0.0)).r +
                            texture2D(uPrev, advectedUv + vec2(0.0, px.y)).r +
                            texture2D(uPrev, advectedUv - vec2(0.0, px.y)).r
                        ) * 0.25;
                        float density = mix(prev, blur, 0.14) * 0.992;

                        // Ambient drifting ink emitters (2 soft tendrils)
                        vec2 e1 = vec2(0.5 + sin(uTime * 0.23) * 0.28, 0.5 + cos(uTime * 0.19) * 0.22);
                        vec2 e2 = vec2(0.5 + cos(uTime * 0.17) * 0.26, 0.5 + sin(uTime * 0.27) * 0.24);
                        float ambient = exp(-length((vUv - e1) * aspect) * 5.2) * 0.018
                                      + exp(-length((vUv - e2) * aspect) * 5.8) * 0.016;

                        // Pointer ink drop when moving
                        float speed = clamp(length(uVel) * 18.0, 0.0, 1.0);
                        float drop = exp(-dist * 11.0) * (0.04 + speed * 0.18) * uActive;

                        density = clamp(density + ambient + drop, 0.0, 1.0);
                        gl_FragColor = vec4(density, density, density, 1.0);
                    }
                `,
            });
            const simScene = new THREE.Scene();
            simScene.add(new THREE.Mesh(quadGeo, simMat));

            // Display pass: renders Paper & Ink (light) or Obsidian base (dark)
            const dispUniforms = {
                uInk: { value: null },
                uDark: { value: isDark ? 1.0 : 0.0 },
                uTime: { value: 0 },
            };
            const dispMat = new THREE.ShaderMaterial({
                uniforms: dispUniforms,
                vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
                fragmentShader: `
                    precision highp float;
                    varying vec2 vUv;
                    uniform sampler2D uInk;
                    uniform float uDark;
                    uniform float uTime;

                    void main() {
                        float d = texture2D(uInk, vUv).r;
                        // Soft translucent smoky sumi-e ink on warm archival paper (#E9E9E6)
                        vec3 paper = vec3(0.914, 0.914, 0.902);
                        vec3 ink = vec3(0.067, 0.067, 0.067);
                        float tendrils = smoothstep(0.04, 0.78, d);
                        vec3 lightCol = mix(paper, ink, tendrils * 0.88);

                        // Deep obsidian (#0F0F11) with very subtle warm champagne mist
                        vec3 night = vec3(0.059, 0.059, 0.067);
                        vec3 warmMist = vec3(0.22, 0.18, 0.12);
                        vec3 darkCol = mix(night, warmMist, smoothstep(0.15, 0.95, d) * 0.22);

                        gl_FragColor = vec4(mix(lightCol, darkCol, uDark), 1.0);
                    }
                `,
            });
            const dispScene = new THREE.Scene();
            dispScene.add(new THREE.Mesh(quadGeo, dispMat));

            // Champagne-Gold Glitter Particle Field (visible in Dark Mode)
            const pCount = 5500;
            const pPos = new Float32Array(pCount * 3);
            const pSeed = new Float32Array(pCount * 3);
            for (let i = 0; i < pCount; i++) {
                pPos[i * 3] = (Math.random() - 0.5) * 2.0;
                pPos[i * 3 + 1] = (Math.random() - 0.5) * 2.0;
                pPos[i * 3 + 2] = 0;
                pSeed[i * 3] = Math.random();       // twinkle phase
                pSeed[i * 3 + 1] = Math.random();   // size
                pSeed[i * 3 + 2] = Math.random();   // gold shade
            }
            const pGeo = new THREE.BufferGeometry();
            pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
            pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 3));

            const pUniforms = {
                uTime: { value: 0 },
                uDark: { value: isDark ? 1.0 : 0.0 },
                uMouse: { value: new THREE.Vector2(0.5, 0.5) },
                uInk: { value: null },
            };
            const pMat = new THREE.ShaderMaterial({
                uniforms: pUniforms,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                vertexShader: `
                    attribute vec3 aSeed;
                    uniform float uTime;
                    uniform vec2 uMouse;
                    varying float vTwinkle;
                    varying float vShade;
                    varying vec2 vUv;

                    void main() {
                        vec2 pos = position.xy;
                        float t = uTime * 0.18 + aSeed.x * 6.2831;
                        // Organic swirling ribbon drift
                        pos.x += sin(pos.y * 2.4 + t) * 0.08 + cos(t * 0.7) * 0.03;
                        pos.y += cos(pos.x * 2.4 - t) * 0.08 + sin(t * 0.6) * 0.03;

                        // Pointer swirl repulsion
                        vec2 m = uMouse * 2.0 - 1.0;
                        vec2 diff = pos - m;
                        float dist = length(diff);
                        float swirl = exp(-dist * 3.8) * 0.16;
                        pos += vec2(-diff.y, diff.x) * swirl;

                        vUv = pos * 0.5 + 0.5;
                        vTwinkle = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (1.8 + aSeed.y * 3.5) + aSeed.x * 40.0), 3.0);
                        vShade = aSeed.z;

                        gl_Position = vec4(pos, 0.0, 1.0);
                        gl_PointSize = (1.1 + aSeed.y * 2.4);
                    }
                `,
                fragmentShader: `
                    precision mediump float;
                    uniform float uDark;
                    uniform sampler2D uInk;
                    varying float vTwinkle;
                    varying float vShade;
                    varying vec2 vUv;

                    void main() {
                        if (uDark < 0.01) discard;
                        float r = length(gl_PointCoord - 0.5);
                        if (r > 0.5) discard;
                        float soft = smoothstep(0.5, 0.05, r);
                        float ribbon = 0.25 + texture2D(uInk, clamp(vUv, 0.0, 1.0)).r * 1.4;

                        // Champagne-gold palette (#F3E5C8, #D8C29D, #8A7350)
                        vec3 c1 = vec3(0.953, 0.898, 0.784);
                        vec3 c2 = vec3(0.847, 0.761, 0.616);
                        vec3 c3 = vec3(0.541, 0.451, 0.314);
                        vec3 gold = mix(c3, mix(c2, c1, vShade), vTwinkle);

                        gl_FragColor = vec4(gold, soft * vTwinkle * ribbon * uDark * 0.85);
                    }
                `,
            });
            const pScene = new THREE.Scene();
            pScene.add(new THREE.Points(pGeo, pMat));

            function resize() {
                const w = canvas.clientWidth || window.innerWidth;
                const h = canvas.clientHeight || window.innerHeight;
                renderer.setSize(w, h, false);
                simUniforms.uRes.value.set(512, Math.max(256, Math.round(512 * (h / Math.max(w, 1)))));
            }
            resize();
            window.addEventListener('resize', resize, { passive: true });

            const targetMouse = new THREE.Vector2(0.5, 0.5);
            const prevMouse = new THREE.Vector2(0.5, 0.5);
            let mouseActive = 0;

            canvas.parentElement.addEventListener('mousemove', (e) => {
                const r = canvas.getBoundingClientRect();
                targetMouse.x = (e.clientX - r.left) / r.width;
                targetMouse.y = 1.0 - (e.clientY - r.top) / r.height;
                mouseActive = 1.0;
            }, { passive: true });
            canvas.parentElement.addEventListener('mousedown', (e) => {
                const r = canvas.getBoundingClientRect();
                targetMouse.x = (e.clientX - r.left) / r.width;
                targetMouse.y = 1.0 - (e.clientY - r.top) / r.height;
                simUniforms.uMouse.value.copy(targetMouse);
                mouseActive = 3.2; // drop extra ink burst on click!
                setTimeout(() => { if (mouseActive > 1.0) mouseActive = 1.0; }, 180);
            }, { passive: true });
            canvas.parentElement.addEventListener('mouseleave', () => { mouseActive = 0; });

            let visible = true;
            const io = new IntersectionObserver((entries) => {
                visible = entries[0].isIntersecting;
            });
            io.observe(canvas);

            const clock = new THREE.Clock();
            function animate() {
                requestAnimationFrame(animate);
                if (!visible) return;
                const dt = Math.min(clock.getDelta(), 0.05);
                if (motionEnabled) {
                    simUniforms.uTime.value += dt;
                    dispUniforms.uTime.value += dt;
                    pUniforms.uTime.value += dt;
                }

                simUniforms.uMouse.value.lerp(targetMouse, 0.15);
                simUniforms.uVel.value.subVectors(simUniforms.uMouse.value, prevMouse);
                prevMouse.copy(simUniforms.uMouse.value);
                simUniforms.uActive.value += (mouseActive - simUniforms.uActive.value) * 0.08;

                const darkTarget = isDark ? 1.0 : 0.0;
                dispUniforms.uDark.value += (darkTarget - dispUniforms.uDark.value) * 0.08;
                pUniforms.uDark.value = dispUniforms.uDark.value;
                pUniforms.uMouse.value.copy(simUniforms.uMouse.value);

                // 1. Advect fluid ink ping-pong
                simUniforms.uPrev.value = rtA.texture;
                renderer.setRenderTarget(rtB);
                renderer.render(simScene, orthoCam);
                renderer.setRenderTarget(null);

                // Swap
                const tmp = rtA;
                rtA = rtB;
                rtB = tmp;

                // 2. Render Paper & Ink / Obsidian display
                dispUniforms.uInk.value = rtA.texture;
                renderer.autoClear = true;
                renderer.render(dispScene, orthoCam);

                // 3. Overlay Champagne Glitter Particles in Dark Mode
                if (pUniforms.uDark.value > 0.01) {
                    pUniforms.uInk.value = rtA.texture;
                    renderer.autoClear = false;
                    renderer.render(pScene, orthoCam);
                    renderer.autoClear = true;
                }
            }
            animate();
        }

        createFluidCanvas('heroCanvas');
        createFluidCanvas('footerCanvas');

        // B. Interactive Water-Ripple + Ink/Glitter Dissolve Image Shader
        function createRippleImageCanvas(canvasId, initialSrc, grayscale = false, scrollControlled = false) {
            const canvas = document.getElementById(canvasId);
            if (!canvas) return null;
            const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
            if (canvas.nextElementSibling) canvas.nextElementSibling.style.opacity = '0';

            const scene = new THREE.Scene();
            const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
            const loader = new THREE.TextureLoader();

            const uniforms = {
                uTex: { value: loader.load(initialSrc) },
                uMouse: { value: new THREE.Vector2(0.5, 0.5) },
                uStrength: { value: 0.0 },
                uTime: { value: 0.0 },
                uGray: { value: grayscale ? 1.0 : 0.0 },
                uDevelop: { value: scrollControlled ? 0.0 : 0.0 },
                uDark: { value: isDark ? 1.0 : 0.0 },
            };

            const frag = `
                precision mediump float;
                uniform sampler2D uTex;
                uniform vec2 uMouse;
                uniform float uStrength;
                uniform float uTime;
                uniform float uGray;
                uniform float uDevelop;
                uniform float uDark;
                varying vec2 vUv;

                float hash(vec2 p) {
                    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
                }
                float noise(vec2 p) {
                    vec2 i = floor(p);
                    vec2 f = fract(p);
                    f = f * f * (3.0 - 2.0 * f);
                    return mix(
                        mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
                        f.y
                    );
                }

                void main() {
                    vec2 diff = vUv - uMouse;
                    float dist = length(diff);
                    float wave = sin(dist * 28.0 - uTime * 5.0) * exp(-dist * 5.5) * uStrength * 0.028;
                    vec2 uv = clamp(vUv + normalize(diff + 0.0001) * wave, 0.001, 0.999);
                    vec4 col = texture2D(uTex, uv);
                    if (uGray > 0.5) {
                        float g = dot(col.rgb, vec3(0.299, 0.587, 0.114));
                        col.rgb = mix(vec3(g), col.rgb, uStrength * 0.35);
                    }

                    // Coalesce / dissolve out of ink wisps (light) or champagne glitter (dark)
                    float n = noise(vUv * 5.0) * 0.55 + noise(vUv * 12.0) * 0.3 + noise(vUv * 45.0) * 0.15;
                    float radial = length(vUv - 0.5) * 1.1;
                    float threshold = uDevelop * 1.72 - radial * 0.62;
                    float alpha = smoothstep(n - 0.16, n + 0.10, threshold);

                    // Shimmering edge band while coalescing / dissolving
                    float edgeBand = smoothstep(0.0, 0.45, alpha) * (1.0 - smoothstep(0.55, 1.0, alpha));
                    float sparkle = pow(noise(vUv * 85.0 + uTime * 0.5), 6.0) * 2.5;
                    vec3 inkEdge = vec3(0.1, 0.1, 0.1);
                    vec3 goldEdge = vec3(0.92, 0.82, 0.60) * (0.6 + sparkle);
                    vec3 edgeCol = mix(inkEdge, goldEdge, uDark);

                    vec3 finalRgb = mix(col.rgb, edgeCol, edgeBand * (1.0 - uDevelop * 0.85) * 0.8);
                    gl_FragColor = vec4(finalRgb, col.a * alpha);
                }
            `;

            const mat = new THREE.ShaderMaterial({
                uniforms,
                transparent: true,
                vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
                fragmentShader: frag,
            });
            scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

            function resize() {
                const w = canvas.clientWidth || 600;
                const h = canvas.clientHeight || 400;
                renderer.setSize(w, h, false);
            }
            resize();
            window.addEventListener('resize', resize, { passive: true });

            let targetStrength = 0;
            let targetDevelop = 0;
            if (!scrollControlled) {
                const devIO = new IntersectionObserver((entries) => {
                    if (entries[0].isIntersecting) targetDevelop = 1.0;
                }, { threshold: 0.2 });
                devIO.observe(canvas);
            }

            canvas.addEventListener('mousemove', (e) => {
                if (!motionEnabled) return;
                const r = canvas.getBoundingClientRect();
                uniforms.uMouse.value.set(
                    (e.clientX - r.left) / r.width,
                    1.0 - (e.clientY - r.top) / r.height
                );
                targetStrength = 1.0;
            }, { passive: true });
            canvas.addEventListener('mouseleave', () => { targetStrength = 0; });

            const clock = new THREE.Clock();
            function animate() {
                requestAnimationFrame(animate);
                if (motionEnabled) uniforms.uTime.value += clock.getDelta();
                uniforms.uStrength.value += (targetStrength - uniforms.uStrength.value) * 0.06;
                uniforms.uDark.value += ((isDark ? 1.0 : 0.0) - uniforms.uDark.value) * 0.08;
                const lerpRate = scrollControlled ? 0.042 : 0.028;
                uniforms.uDevelop.value += ((motionEnabled ? targetDevelop : 1.0) - uniforms.uDevelop.value) * lerpRate;
                renderer.render(scene, camera);
            }
            animate();

            return {
                setImage(newSrc) {
                    uniforms.uTex.value = loader.load(newSrc);
                },
                setDevelop(val) {
                    targetDevelop = val;
                },
            };
        }

        workRippleCtrl = createRippleImageCanvas('workRippleCanvas', 'projects/elanceloura.png', false, true);
        createRippleImageCanvas('portraitCanvas', 'IMG_0434.PNG', true, false);
        // Trigger initial scrub sync once WebGL controller is ready
        window.dispatchEvent(new Event('scroll'));
    }

    window.addEventListener('load', initWebGL);

    /* ----------------------------------------------------------------------
       9. COPY EMAIL, MODALS (Inquiry, Cert Lightbox, Success) & WEB3FORMS
    ---------------------------------------------------------------------- */
    const copyBtn = document.getElementById('copyEmailBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            const val = copyBtn.dataset.copy;
            try {
                await navigator.clipboard.writeText(val);
                const spans = copyBtn.querySelectorAll('.pl-roll span');
                spans.forEach((s) => (s.textContent = 'COPIED ✓'));
                setTimeout(() => spans.forEach((s) => (s.textContent = 'COPY')), 2000);
            } catch (_) {
                window.location.href = `mailto:${val}`;
            }
        });
    }

    function openModal(id) {
        const m = document.getElementById(id);
        if (!m) return;
        m.classList.add('active');
        m.setAttribute('aria-hidden', 'false');
        if (lenis) lenis.stop();
    }

    function closeModal(id) {
        const m = document.getElementById(id);
        if (!m) return;
        m.classList.remove('active');
        m.setAttribute('aria-hidden', 'true');
        if (lenis) lenis.start();
    }

    document.querySelectorAll('[data-close]').forEach((el) => {
        el.addEventListener('click', () => closeModal(el.dataset.close));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            ['projectModal', 'inquiryModal', 'certModal', 'successModal'].forEach(closeModal);
            closeDrawer();
        }
    });

    // Clicking Project Title or Visual navigates to full Case Study page (project.html?slug=...)
    function goToCaseStudy() {
        const p = projects[Math.max(0, activeProjectIdx)];
        if (p) window.location.href = `project.html?slug=${p.slug}`;
    }

    const workTitleEl = document.getElementById('workTitle');
    if (workTitleEl) workTitleEl.addEventListener('click', goToCaseStudy);
    if (workVisualFrame) workVisualFrame.addEventListener('click', goToCaseStudy);

    const openInquiryBtn = document.getElementById('openInquiryBtn');
    if (openInquiryBtn) openInquiryBtn.addEventListener('click', () => openModal('inquiryModal'));

    // Certificate Lightbox
    document.querySelectorAll('.cert-item').forEach((item) => {
        item.addEventListener('click', () => {
            document.getElementById('certModalImg').src = item.dataset.img;
            document.getElementById('certModalTitle').textContent = item.dataset.title;
            openModal('certModal');
        });
    });

    // Web3Forms Async Submit
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = contactForm.querySelector('.submit-btn');
            const spans = submitBtn.querySelectorAll('.pl-roll span');
            submitBtn.disabled = true;
            spans.forEach((s) => (s.textContent = 'SENDING...'));

            try {
                const res = await fetch(contactForm.action, {
                    method: 'POST',
                    body: new FormData(contactForm),
                    headers: { Accept: 'application/json' },
                });
                if (res.ok) {
                    closeModal('inquiryModal');
                    openModal('successModal');
                    contactForm.reset();
                    if (typeof confetti === 'function' && motionEnabled) {
                        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
                    }
                } else {
                    alert('Something went wrong. Please try again.');
                }
            } catch (_) {
                alert('Network error. Please try emailing directly.');
            } finally {
                submitBtn.disabled = false;
                spans.forEach((s) => (s.textContent = 'SUBMIT INQUIRY'));
            }
        });
    }
})();
