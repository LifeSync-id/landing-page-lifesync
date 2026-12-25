/**
 * Smoke test browser (Chrome headless) tanpa dependensi eksternal.
 * Menggunakan Chrome DevTools Protocol (CDP) lewat WebSocket bawaan Node 18+.
 *
 * Menguji: injeksi section, error console, 404, scroll spy, smooth scroll,
 * drawer mobile (toggle / Escape / click-outside), overflow horizontal,
 * screenshot multi-viewport, dan halaman modul.
 *
 * Jalankan: node tools/browser-test.js
 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(ROOT, 'tools', 'screenshots');
const CHROME = process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : '/usr/bin/chromium');
const DEFAULT_URL_BASE = 'http://127.0.0.1:8765';

const results = [];
function log(...args) {
    const line = args.join(' ');
    results.push(line);
    console.log(line);
}

function check(name, ok, detail) {
    log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' -> ' + detail : ''}`);
    if (!ok) process.exitCode = 1;
    return ok;
}

function getFreePort() {
    return new Promise((resolve, reject) => {
        const srv = net.createServer();
        srv.listen(0, '127.0.0.1', () => {
            const p = srv.address().port;
            srv.close(() => resolve(p));
        });
        srv.on('error', reject);
    });
}

function httpGetJson(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', (c) => (data += c));
            res.on('end', () => {
                try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
            });
        }).on('error', reject);
    });
}

function httpGetStatus(url, timeoutMs = 1000) {
    return new Promise((resolve, reject) => {
        const req = http.get(url, (res) => {
            res.resume();
            resolve(res.statusCode);
        });
        req.setTimeout(timeoutMs, () => {
            req.destroy(new Error('timeout'));
        });
        req.on('error', reject);
    });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* CDP client */
class CDP {
    constructor(wsUrl) {
        this.wsUrl = wsUrl;
        this.id = 0;
        this.pending = new Map();
        this.events = [];
    }
    connect() {
        return new Promise((resolve, reject) => {
            this.ws = new WebSocket(this.wsUrl);
            this.ws.addEventListener('open', () => resolve());
            this.ws.addEventListener('error', (e) => reject(new Error('ws error')));
            this.ws.addEventListener('message', (ev) => {
                let msg;
                try { msg = JSON.parse(ev.data); } catch (e) { return; }
                if (msg.id && this.pending.has(msg.id)) {
                    const { resolve: res, reject: rej } = this.pending.get(msg.id);
                    this.pending.delete(msg.id);
                    if (msg.error) rej(new Error(JSON.stringify(msg.error)));
                    else res(msg.result);
                } else if (msg.method) {
                    this.events.push(msg);
                }
            });
        });
    }
    send(method, params = {}) {
        const id = ++this.id;
        return new Promise((resolve, reject) => {
            this.pending.set(id, { resolve, reject });
            this.ws.send(JSON.stringify({ id, method, params }));
            setTimeout(() => {
                if (this.pending.has(id)) {
                    this.pending.delete(id);
                    reject(new Error('timeout: ' + method));
                }
            }, 30000);
        });
    }
    close() { try { this.ws.close(); } catch (e) {} }
}

/* Main */
void (async () => {
    if (!fs.existsSync(CHROME)) {
        log('SKIP  Chrome tidak ditemukan di ' + CHROME);
        process.exit(0);
    }
    if (!fs.existsSync(SHOT_DIR)) fs.mkdirSync(SHOT_DIR, { recursive: true });

    let urlBase = process.env.SITE_URL || DEFAULT_URL_BASE;
    let localServer = null;
    if (!process.env.SITE_URL) {
        let serverReady = false;
        try {
            serverReady = (await httpGetStatus(`${urlBase}/index.html`)) === 200;
        } catch (e) {
            serverReady = false;
        }

        if (!serverReady) {
            const serverPort = await getFreePort();
            urlBase = `http://127.0.0.1:${serverPort}`;
            localServer = spawn(
                process.execPath,
                [path.join(__dirname, 'serve.js'), String(serverPort), '127.0.0.1'],
                { stdio: 'ignore' }
            );
            for (let i = 0; i < 40; i++) {
                try {
                    if ((await httpGetStatus(`${urlBase}/index.html`)) === 200) {
                        serverReady = true;
                        break;
                    }
                } catch (e) {
                    await sleep(150);
                }
            }
            if (!serverReady) {
                localServer.kill();
                throw new Error('Server lokal sementara gagal merespons');
            }
        }
    }
    const pageUrl = `${urlBase}/index.html`;

    const port = await getFreePort();
    const userDir = path.join(ROOT, 'tools', '.chrome-profile');
    const chrome = spawn(CHROME, [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--no-first-run',
        '--disable-extensions',
        '--hide-scrollbars',
        `--remote-debugging-port=${port}`,
        `--user-data-dir=${userDir}`,
        'about:blank',
    ], { stdio: 'ignore' });

    let cdp = null;
    try {
        let version = null;
        for (let i = 0; i < 40; i++) {
            try { version = await httpGetJson(`http://127.0.0.1:${port}/json/version`); break; }
            catch (e) { await sleep(250); }
        }
        if (!version) throw new Error('DevTools tidak merespons');

        const targets = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
        const page = targets.find((t) => t.type === 'page');
        cdp = new CDP(page.webSocketDebuggerUrl);
        await cdp.connect();

        await cdp.send('Page.enable');
        await cdp.send('Runtime.enable');
        await cdp.send('Log.enable');
        await cdp.send('Network.enable');
        await cdp.send('Emulation.setDeviceMetricsOverride', {
            width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
        });

        /* Navigasi */
        await cdp.send('Page.navigate', { url: pageUrl });
        await sleep(4500);

        const consoleErrors = cdp.events
            .filter((e) => e.method === 'Runtime.exceptionThrown')
            .map((e) => (e.params.exceptionDetails.exception || {}).description
                || e.params.exceptionDetails.text);
        const logErrors = cdp.events
            .filter((e) => e.method === 'Log.entryAdded' && e.params.entry.level === 'error')
            .map((e) => e.params.entry.text + ' @ ' + (e.params.entry.url || ''));
        const failedRequests = cdp.events
            .filter((e) => e.method === 'Network.loadingFailed')
            .map((e) => e.params.errorText + ' ' + (e.params.type || ''));

        log('--- Console/Network ---');
        log('console errors: ' + (consoleErrors.length ? consoleErrors.join(' | ') : 'none'));
        log('log errors: ' + (logErrors.length ? logErrors.join(' | ') : 'none'));
        log('failed requests: ' + (failedRequests.length ? failedRequests.join(' | ') : 'none'));

        check('Tidak ada exception JS', consoleErrors.length === 0, consoleErrors.join(' | '));
        check('Tidak ada request gagal', failedRequests.length === 0, failedRequests.join(' | '));
        check('Tidak ada console error', logErrors.length === 0, logErrors.join(' | '));

        const evalJs = async (expr) => {
            const r = await cdp.send('Runtime.evaluate', {
                expression: expr, returnByValue: true, awaitPromise: true,
            });
            if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
            return r.result.value;
        };



        /* Struktur DOM */
        const structure = await evalJs(`(() => {
            const ids = ['top','fitur','offline','ai','pricing','kontak'];
            const missing = ids.filter(id => !document.getElementById(id));
            const fitur = document.getElementById('fitur');
            return {
                title: document.title,
                missing,
                sectionCount: document.querySelectorAll('section[id]').length,
                navLinks: document.querySelectorAll('.nav-link').length,
                mobileLinks: document.querySelectorAll('.mobile-link').length,
                revealTotal: document.querySelectorAll('.reveal').length,
                featureCards: fitur ? fitur.querySelectorAll('.grid > div').length : 0,
                heroH1: (document.querySelector('h1') || {}).textContent
                    ? document.querySelector('h1').textContent.replace(/\\s+/g,' ').trim() : null,
                docHeight: document.documentElement.scrollHeight,
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
                downloadLinks: document.querySelectorAll('[data-download]').length,
            };
        })()`);

        log('--- Struktur DOM ---');
        log(JSON.stringify(structure, null, 2));

        check('Semua ID section ada', structure.missing.length === 0, structure.missing.join(','));
        check('Section ter-render', structure.sectionCount === 6, 'jumlah=' + structure.sectionCount);
        check('Nav link desktop ada', structure.navLinks === 5, 'jumlah=' + structure.navLinks);
        check('Nav link mobile ada', structure.mobileLinks === 5, 'jumlah=' + structure.mobileLinks);
        check('Elemen .reveal terdaftar', structure.revealTotal > 0, 'jumlah=' + structure.revealTotal);
        check('6 kartu fitur ter-render', structure.featureCards === 6, 'jumlah=' + structure.featureCards);
        check('H1 ter-render', !!structure.heroH1, structure.heroH1);
        check('CTA download ditandai', structure.downloadLinks >= 2, 'jumlah=' + structure.downloadLinks);
        check('Tidak ada overflow horizontal (desktop)',
            structure.scrollWidth <= structure.innerWidth + 2,
            `scrollWidth=${structure.scrollWidth} innerWidth=${structure.innerWidth}`);


        /* Smooth scroll & scroll spy */
        await evalJs(`document.querySelector('.nav-link[href="#pricing"]').click()`);
        await sleep(1800);
        const afterScroll = await evalJs(`(() => {
            const pricing = document.getElementById('pricing');
            const navbar = document.getElementById('navbar');
            const r = pricing.getBoundingClientRect();
            const active = document.querySelector('.nav-link.is-active');
            return {
                pricingTop: Math.round(r.top),
                navbarH: navbar ? navbar.offsetHeight : 0,
                activeLink: active ? active.textContent.trim() : null,
                isScrolled: navbar.classList.contains('is-scrolled'),
                hash: location.hash,
                revealVisible: document.querySelectorAll('.reveal.is-visible').length,
                revealTotal: document.querySelectorAll('.reveal').length,
            };
        })()`);
        log('--- Setelah klik nav #pricing ---');
        log(JSON.stringify(afterScroll, null, 2));

        check('Scroll menuju section pricing',
            Math.abs(afterScroll.pricingTop - afterScroll.navbarH) < 90,
            `top=${afterScroll.pricingTop} navbar=${afterScroll.navbarH}`);
        check('Scroll spy menandai link aktif', afterScroll.activeLink === 'Harga',
            'active=' + afterScroll.activeLink);
        check('Navbar state is-scrolled', afterScroll.isScrolled === true);
        check('Hash URL diperbarui', afterScroll.hash === '#pricing', 'hash=' + afterScroll.hash);
        check('Reveal aktif saat scroll', afterScroll.revealVisible > 0,
            'visible=' + afterScroll.revealVisible + '/' + afterScroll.revealTotal);

        /* Drawer mobile */
        await cdp.send('Emulation.setDeviceMetricsOverride', {
            width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
        });
        await sleep(900);

        const drawer = await evalJs(`(() => {
            const menu = document.getElementById('nav-mobile-menu');
            const toggle = document.getElementById('nav-toggle');
            const hiddenBefore = menu.classList.contains('hidden');
            toggle.click();
            const hiddenAfter = menu.classList.contains('hidden');
            return {
                hiddenBefore,
                hiddenAfterClick: hiddenAfter,
                ariaExpanded: toggle.getAttribute('aria-expanded'),
                display: getComputedStyle(menu).display,
                menuWidth: Math.round(menu.getBoundingClientRect().width),
            };
        })()`);
        log('--- Drawer mobile ---');
        log(JSON.stringify(drawer, null, 2));
        check('Drawer tertutup saat awal', drawer.hiddenBefore === true);
        check('Drawer terbuka saat toggle diklik', drawer.hiddenAfterClick === false);
        check('aria-expanded = true', drawer.ariaExpanded === 'true');
        check('Drawer terlihat (display bukan none)', drawer.display !== 'none', 'display=' + drawer.display);

        /* Escape menutup drawer */
        const esc = await evalJs(`(() => {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            const menu = document.getElementById('nav-mobile-menu');
            return {
                hidden: menu.classList.contains('hidden'),
                focusOnToggle: document.activeElement === document.getElementById('nav-toggle'),
            };
        })()`);
        check('Escape menutup drawer', esc.hidden === true);
        check('Fokus kembali ke tombol toggle', esc.focusOnToggle === true);

        /* Click outside menutup drawer */
        const outside = await evalJs(`(() => {
            const toggle = document.getElementById('nav-toggle');
            const menu = document.getElementById('nav-mobile-menu');
            toggle.click();
            const opened = !menu.classList.contains('hidden');
            const hero = document.getElementById('top') || document.body;
            hero.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            return { opened, closedAfterOutside: menu.classList.contains('hidden') };
        })()`);
        check('Drawer dapat dibuka kembali', outside.opened === true);
        check('Click di luar menutup drawer', outside.closedAfterOutside === true);

        /* Overflow horizontal (mobile) */
        const mobOverflow = await evalJs(`(() => {
            const wide = [];
            document.querySelectorAll('body *').forEach(el => {
                const r = el.getBoundingClientRect();
                const cs = getComputedStyle(el);
                if (r.width > window.innerWidth + 2 && r.height > 0
                    && cs.position !== 'absolute' && cs.overflowX !== 'auto'
                    && cs.overflowX !== 'scroll' && cs.overflowX !== 'hidden') {
                    wide.push(el.tagName + '.' + String(el.className).slice(0, 50));
                }
            });
            return {
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
                offenders: wide.slice(0, 8),
            };
        })()`);
        log('--- Overflow mobile ---');
        log(JSON.stringify(mobOverflow, null, 2));
        check('Tidak ada overflow horizontal (mobile)',
            mobOverflow.scrollWidth <= mobOverflow.innerWidth + 2,
            `scrollWidth=${mobOverflow.scrollWidth} innerWidth=${mobOverflow.innerWidth} offenders=${mobOverflow.offenders.join(' | ')}`);

        /* Screenshot multi viewport */
        const viewports = [
            { name: 'mobile-390', width: 390, height: 844, mobile: true },
            { name: 'tablet-768', width: 768, height: 1024, mobile: true },
            { name: 'desktop-1440', width: 1440, height: 900, mobile: false },
        ];
        for (const vp of viewports) {
            await cdp.send('Emulation.setDeviceMetricsOverride', {
                width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile,
            });
            await evalJs('window.scrollTo(0,0)');
            await sleep(1400);
            const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
            const file = path.join(SHOT_DIR, `${vp.name}.png`);
            fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
            log('screenshot -> ' + file);
        }

        /* Regression: product claims must describe implemented behavior, not release promises. */
        await cdp.send('Page.navigate', { url: `${urlBase}/index.html` });
        await sleep(1600);
        const claims = await evalJs(`(() => ({
            hero: document.querySelector('[data-i18n="hero.subtitle"]').textContent,
            photo: document.querySelector('[data-i18n="ai.card1Desc"]').textContent,
            premium: document.querySelector('[data-i18n="pricing.subtitle"]').textContent,
            memento: document.querySelector('[data-i18n="fitur.card6Desc"]').textContent
        }))()`);
        check('Klaim ID: offline, AI, foto, billing, dan Memento dibatasi sesuai implementasi',
            /fitur inti/i.test(claims.hero) && /internet/i.test(claims.hero) &&
            /Firebase AI Logic/.test(claims.photo) && /server LifeSync/.test(claims.photo) &&
            /belum aktif/.test(claims.premium) && /tetap di perangkat/.test(claims.memento));
        await evalJs(`document.querySelector('[data-lang-option="en"]').click()`);
        await sleep(500);
        const claimsEn = await evalJs(`(() => ({
            hero: document.querySelector('[data-i18n="hero.subtitle"]').textContent,
            photo: document.querySelector('[data-i18n="ai.card1Desc"]').textContent,
            premium: document.querySelector('[data-i18n="pricing.subtitle"]').textContent,
            memento: document.querySelector('[data-i18n="fitur.card6Desc"]').textContent,
            lang: document.documentElement.lang
        }))()`);
        check('Klaim EN setara dengan ID', claimsEn.lang === 'en' &&
            /core features/i.test(claimsEn.hero) && /internet/i.test(claimsEn.hero) &&
            /Firebase AI Logic/.test(claimsEn.photo) && /servers/.test(claimsEn.photo) &&
            /not active yet/.test(claimsEn.premium) && /stay on the device/.test(claimsEn.memento));
        await evalJs(`document.querySelector('[data-lang-option="id"]').click()`);

        /* Halaman modul & simulator */
        for (const p of ['nutrisi', 'keuangan', 'kalender', 'memento', 'fitur-todo', 'fitur-notes', 'terms-of-service', 'mockup']) {
            await cdp.send('Page.navigate', { url: `${urlBase}/pages/${p}.html` });
            await sleep(1600);
            const info = await evalJs(`(() => ({
                title: document.title,
                textLen: document.body.innerText.trim().length,
                backLink: !!document.querySelector('a[href^="../index.html"]'),
                overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            }))()`);
            check(`Halaman ${p} ter-render`,
                info.textLen > 50 && info.backLink && !info.overflow,
                JSON.stringify(info));
        }

        /* Simulator: Planner represents events, and sample scans have a guest guard. */
        await evalJs(`switchPhoneTab('planner')`);
        await sleep(200);
        const agenda = await evalJs(`(() => ({
            count: document.getElementById('planner-task-list').children.length,
            hasPriority: !!document.getElementById('task-input-priority'),
            hasTaskStatus: !!document.querySelector('.planner-filter-btn'),
            summary: document.getElementById('planner-summary-text').textContent,
        }))()`);
        check('Simulator Planner menampilkan agenda, bukan prioritas/status tugas',
            agenda.count === 4 && !agenda.hasPriority && !agenda.hasTaskStatus && /Agenda/.test(agenda.summary));
        await evalJs(`(() => {
            openAddTaskModal();
            document.getElementById('task-input-title').value = 'Agenda contoh pengujian';
            document.getElementById('task-input-category').value = 'Pribadi';
            handleAddTaskSubmit({preventDefault(){}});
        })()`);
        const added = await evalJs(`document.getElementById('planner-task-list').innerText.includes('Agenda contoh pengujian')`);
        check('Simulator dapat menambah agenda bertag', added);
        await evalJs(`loginAsGuest(); switchPhoneTab('nutrition'); openFoodAiModal()`);
        const guestBlocked = await evalJs(`document.getElementById('modal-food-ai').classList.contains('hidden')`);
        check('Simulator menolak scan AI untuk mode tamu', guestBlocked);
        await evalJs(`resetDemoData(); switchPhoneTab('nutrition'); openFoodAiModal(); applyScannedFood('Gado-gado Lontong Telur',380,16,48,12)`);
        const sampleScan = await evalJs(`document.getElementById('stat-calories').textContent`);
        check('Contoh hasil scan masih memperbarui ringkasan nutrisi', /1[.,]620/.test(sampleScan), sampleScan);
        await evalJs(`resetDemoData()`);

        /* Halaman Terms of Service: TOC, smooth scroll, mobile, dan bahasa */
        await cdp.send('Emulation.setDeviceMetricsOverride', {
            width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
        });
        await cdp.send('Page.navigate', { url: `${urlBase}/pages/terms-of-service.html` });
        await sleep(1800);

        const terms = await evalJs(`(() => {
            const links = [...document.querySelectorAll('.toc-link')];
            const target = document.querySelector(links[links.length - 1].getAttribute('href'));
            return {
                h1: (document.querySelector('h1') || {}).textContent.trim(),
                tocCount: links.length,
                targetsExist: links.every((a) => !!document.querySelector(a.getAttribute('href'))),
                smooth: getComputedStyle(document.documentElement).scrollBehavior,
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
                lastTarget: target ? target.id : null,
            };
        })()`);
        log('--- Terms of Service (mobile) ---');
        log(JSON.stringify(terms, null, 2));
        check('TOC Terms berisi 16 tautan', terms.tocCount === 16, 'jumlah=' + terms.tocCount);
        check('Semua target TOC Terms ada', terms.targetsExist === true);
        check('Smooth scroll aktif di Terms', terms.smooth === 'smooth', terms.smooth);
        check('Tidak ada overflow horizontal (Terms mobile)',
            terms.scrollWidth <= terms.innerWidth + 2,
            `scrollWidth=${terms.scrollWidth} innerWidth=${terms.innerWidth}`);

        await evalJs(`document.querySelector('.toc-link[href="#fitur-ai"]').click()`);
        await sleep(1400);
        const termsScroll = await evalJs(`(() => {
            const target = document.getElementById('fitur-ai');
            return {
                hash: location.hash,
                scrollY: Math.round(window.scrollY),
                targetTop: Math.round(target.getBoundingClientRect().top),
            };
        })()`);
        log('--- TOC Terms setelah klik ---');
        log(JSON.stringify(termsScroll, null, 2));
        check('TOC menggulir ke bagian yang dipilih',
            termsScroll.hash === '#fitur-ai' && termsScroll.scrollY > 0 && termsScroll.targetTop >= 0,
            JSON.stringify(termsScroll));

        await evalJs(`document.querySelector('[data-lang-option="en"]').click()`);
        await sleep(500);
        const termsEn = await evalJs(`(() => ({
            lang: document.documentElement.lang,
            h1: document.querySelector('h1').textContent.trim(),
            tocLabel: document.querySelector('[data-i18n="page.terms.tocLabel"]').textContent.trim(),
            htmlKeysEmpty: [...document.querySelectorAll('[data-i18n]')].filter((el) => !el.textContent.trim()).length,
        }))()`);
        log('--- Terms of Service (English) ---');
        log(JSON.stringify(termsEn, null, 2));
        check('Switcher bahasa Terms bekerja',
            termsEn.lang === 'en' && termsEn.h1 === 'Terms of Service' && termsEn.htmlKeysEmpty === 0,
            JSON.stringify(termsEn));

    } catch (err) {
        log('ERROR: ' + err.message + '\n' + (err.stack || ''));
        process.exitCode = 1;
    } finally {
        if (cdp) cdp.close();
        chrome.kill();
        if (localServer) localServer.kill();
    }

    fs.writeFileSync(path.join(ROOT, 'tools', 'browser-test-result.txt'), results.join('\n'), 'utf8');
    log('\n=== BROWSER TEST SELESAI ===');
})();
