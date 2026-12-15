/**
 * Pemindai tag HTML bersama untuk `tools/depth.js` dan `tools/validate.js`.
 * Sengaja linear (tanpa regex) agar tidak ada backtracking.
 */

function isNameChar(ch) {
    return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch === '-';
}

/**
 * Pindai tag HTML secara linear.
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

module.exports = { scanTags };
