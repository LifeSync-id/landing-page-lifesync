/**
 * Melacak kedalaman tag per baris untuk mencari div yang tidak seimbang.
 * Jalankan: node tools/depth.js <file>
 */
const fs = require('fs');
const path = require('path');

const ROOT = fs.realpathSync(path.resolve(__dirname, '..'));
const ROOT_PREFIX = ROOT.endsWith(path.sep) ? ROOT : ROOT + path.sep;

function resolveSafeHtmlPath(rawTarget) {
    if (typeof rawTarget !== 'string' || path.isAbsolute(rawTarget)) {
        throw new Error('Path target harus berupa path relatif di dalam proyek.');
    }
    const candidate = path.join(ROOT_PREFIX, rawTarget);
    const canonical = fs.realpathSync(candidate);
    if (!canonical.startsWith(ROOT_PREFIX)) {
        throw new Error('Akses ditolak: path berada di luar direktori proyek.');
    }
    if (path.extname(canonical).toLowerCase() !== '.html') {
        throw new Error('Akses ditolak: hanya berkas .html yang diperbolehkan.');
    }
    return canonical;
}

const target = process.argv[2] || 'sections/hero.html';
const full = resolveSafeHtmlPath(target);
const html = fs.readFileSync(full, 'utf8');

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr']);
const ALLOWED_TAGS = new Map([
    'a', 'abbr', 'address', 'article', 'aside', 'audio', 'b', 'blockquote',
    'body', 'button', 'canvas', 'caption', 'cite', 'code', 'colgroup',
    'data', 'datalist', 'dd', 'del', 'details', 'dfn', 'dialog', 'div',
    'dl', 'dt', 'em', 'fieldset', 'figcaption', 'figure', 'footer', 'form',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'head', 'header', 'hgroup', 'html',
    'i', 'iframe', 'ins', 'kbd', 'label', 'legend', 'li', 'main', 'map',
    'mark', 'menu', 'meter', 'nav', 'noscript', 'object', 'ol', 'optgroup',
    'option', 'output', 'p', 'picture', 'pre', 'progress', 'q', 'rp', 'rt',
    'ruby', 's', 'samp', 'script', 'search', 'section', 'select', 'slot',
    'small', 'span', 'strong', 'style', 'sub', 'summary', 'sup', 'svg',
    'table', 'tbody', 'td', 'template', 'textarea', 'tfoot', 'th', 'thead',
    'time', 'title', 'tr', 'u', 'ul', 'var', 'video',
    'g', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'defs',
    'lineargradient', 'radialgradient', 'stop', 'clippath', 'mask', 'use',
    'symbol', 'text', 'tspan',
].map((name) => [name, name]));
/**
 * Pindai tag HTML secara linear (tanpa regex) agar tidak ada backtracking.
 *
 * @param {string} html
 * @returns {Array<{index: number, closing: boolean, name: string, selfClose: boolean}>}
 */
function scanTags(html) {
    const tags = [];
    let i = 0;
    while ((i = html.indexOf('<', i)) !== -1) {
        let j = i + 1;
        const first = html.charAt(j);
        if (!isNameChar(first) && first !== '/') {
            i++;
            continue;
        }
        let closing = false;
        if (first === '/') {
            closing = true;
            j++;
        }
        let name = '';
        while (j < html.length && isNameChar(html.charAt(j))) {
            name += html.charAt(j);
            j++;
        }
        let quote = '';
        while (j < html.length) {
            const ch = html.charAt(j);
            if (quote) {
                if (ch === quote) quote = '';
            } else if (ch === '"' || ch === "'") {
                quote = ch;
            } else if (ch === '>') {
                break;
            }
            j++;
        }
        if (name) {
            tags.push({ index: i, closing, name: name.toLowerCase(), selfClose: html.charAt(j - 1) === '/' });
        }
        i = j + 1;
    }
    return tags;
}

function isNameChar(ch) {
    return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch === '-';
}

let depth = 0;
let line = 1;
const stack = [];

function lineOf(idx) {
    return html.slice(0, idx).split('\n').length;
}

for (const t of scanTags(html)) {
    const rawTag = t.name;
    const closing = t.closing;
    const selfClose = t.selfClose;
    if (VOID.has(rawTag) || selfClose) continue;
    const tag = ALLOWED_TAGS.get(rawTag) ?? 'unknown-tag';
    if (!closing) {
        stack.push({ tag, line: lineOf(t.index) });
        depth++;
    } else {
        const top = stack.pop();
        depth--;
        if (!top) {
            console.log(`Line ${lineOf(t.index)}: </${tag}> tanpa pembuka`);
        } else if (top.tag !== tag) {
            console.log(`Line ${lineOf(t.index)}: </${tag}> tapi yang dibuka <${top.tag}> (line ${top.line})`);
        }
    }
    line = lineOf(t.index);
}

console.log(`\nSisa tag tidak ditutup (depth ${stack.length}):`);
for (const s of stack) {
    console.log(`  <${s.tag}> dibuka di line ${s.line}`);
}

/* Trace kedalaman tag per baris */
console.log('\n=== Trace kedalaman (hanya baris dengan perubahan) ===');
const lines = html.split('\n');
let d = 0;
const perLine = new Array(lines.length + 1).fill(0);
const events = [];
for (const t of scanTags(html)) {
    const rawTag = t.name;
    const closing = t.closing;
    const selfClose = t.selfClose;
    if (VOID.has(rawTag) || selfClose) continue;
    const tag = ALLOWED_TAGS.get(rawTag) ?? 'unknown-tag';
    const ln = lineOf(t.index);
    if (closing) {
        d--;
        events.push({ ln, txt: `close </${tag}> -> depth ${d}` });
    } else {
        d++;
        events.push({ ln, txt: `open  <${tag}> -> depth ${d}` });
    }
}
for (const e of events) {
    console.log(`L${String(e.ln).padStart(4)}  ${e.txt}`);
}
