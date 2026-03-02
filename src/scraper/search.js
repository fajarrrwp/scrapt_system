const { logger } = require('../utils/logger');

/**
 * Membangun URL pencarian X berdasarkan opsi yang diberikan
 * @param {object} options - Opsi pencarian
 * @param {string} [options.keyword] - Kata kunci pencarian
 * @param {string} [options.hashtag] - Tagar pencarian (tanpa #)
 * @param {string} [options.since] - Tanggal mulai (YYYY-MM-DD)
 * @param {string} [options.until] - Tanggal akhir (YYYY-MM-DD)
 * @param {number} [options.minLikes] - Minimum likes
 * @param {number} [options.minRetweets] - Minimum retweets
 * @param {string} [options.lang] - Kode bahasa (misal: id, en)
 * @returns {string} URL pencarian yang sudah di-encode
 */
function buildSearchURL(options) {
    const queryParts = [];

    // Keyword atau Hashtag
    if (options.keyword) {
        queryParts.push(options.keyword);
    }

    if (options.hashtag) {
        // Hapus # jika user memasukkannya
        const tag = options.hashtag.replace(/^#/, '');
        queryParts.push(`#${tag}`);
    }

    if (!options.keyword && !options.hashtag) {
        throw new Error('Minimal satu parameter pencarian (keyword atau hashtag) harus disediakan.');
    }

    // Filter tanggal
    if (options.since) {
        queryParts.push(`since:${options.since}`);
    }

    if (options.until) {
        queryParts.push(`until:${options.until}`);
    }

    // Filter interaksi
    if (options.minLikes) {
        queryParts.push(`min_faves:${options.minLikes}`);
    }

    if (options.minRetweets) {
        queryParts.push(`min_retweets:${options.minRetweets}`);
    }

    // Filter bahasa
    if (options.lang) {
        queryParts.push(`lang:${options.lang}`);
    }

    const query = queryParts.join(' ');
    const url = `https://x.com/search?q=${encodeURIComponent(query)}&src=typed_query&f=live`;

    logger.info(`URL Pencarian: ${url}`);
    logger.info(`Query: ${query}`);

    return url;
}

/**
 * Menjalankan pencarian di halaman browser
 * @param {import('playwright').Page} page - Halaman Playwright
 * @param {string} url - URL pencarian
 * @returns {Promise<boolean>} true jika pencarian berhasil
 */
async function executeSearch(page, url) {
    logger.info('Membuka halaman pencarian X...');

    try {
        await page.goto(url, {
            waitUntil: 'networkidle',
            timeout: 30000,
        });

        // Tunggu konten tweet dimuat
        // X menggunakan beberapa selektor yang mungkin berubah
        const tweetSelectors = [
            'article[data-testid="tweet"]',
            'div[data-testid="cellInnerDiv"]',
            '[data-testid="tweetText"]',
        ];

        let found = false;
        for (const selector of tweetSelectors) {
            try {
                await page.waitForSelector(selector, { timeout: 10000 });
                found = true;
                logger.info(`Konten tweet ditemukan (selector: ${selector})`);
                break;
            } catch {
                // Coba selector berikutnya
            }
        }

        if (!found) {
            // Cek apakah ada pesan "tidak ada hasil"
            const noResults = await page.$('div[data-testid="empty_state_header_text"]');
            if (noResults) {
                logger.warn('Tidak ada tweet yang ditemukan untuk pencarian ini.');
                return false;
            }

            logger.warn('Konten tweet tidak ditemukan, mungkin halaman belum dimuat sempurna.');
            // Tetap lanjut, mungkin ada tweet yang bisa di-extract
        }

        return true;
    } catch (error) {
        if (error.message.includes('timeout')) {
            logger.error('Timeout saat memuat halaman pencarian. Periksa koneksi internet Anda.');
        } else {
            logger.error(`Error saat membuka halaman: ${error.message}`);
        }
        throw error;
    }
}

module.exports = { buildSearchURL, executeSearch };
