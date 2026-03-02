const { extractTweets } = require('./extractor');
const { randomDelay } = require('../utils/delay');
const { config } = require('../config');
const { logger } = require('../utils/logger');

/**
 * Scroll halaman dan kumpulkan tweets hingga target tercapai
 * @param {import('playwright').Page} page - Halaman Playwright
 * @param {number} maxTweets - Jumlah maksimal tweet yang dikumpulkan
 * @returns {Promise<Array>} Array semua tweet yang dikumpulkan (deduplicated)
 */
async function scrollAndCollect(page, maxTweets) {
    const allTweets = new Map(); // Map untuk deduplikasi berdasarkan tweet ID
    let noNewTweetsCount = 0;
    const MAX_NO_NEW = 5; // Berhenti setelah 5 scroll tanpa tweet baru
    let scrollCount = 0;

    logger.info(`Target: ${maxTweets} tweet. Memulai pengumpulan...`);

    while (allTweets.size < maxTweets) {
        scrollCount++;

        // Extract tweet dari halaman saat ini
        const tweets = await extractTweets(page);
        let newCount = 0;

        for (const tweet of tweets) {
            if (!allTweets.has(tweet.id)) {
                allTweets.set(tweet.id, tweet);
                newCount++;

                // Cek apakah sudah mencapai target
                if (allTweets.size >= maxTweets) {
                    break;
                }
            }
        }

        logger.info(
            `Scroll #${scrollCount}: +${newCount} tweet baru | Total: ${allTweets.size}/${maxTweets}`
        );

        if (newCount === 0) {
            noNewTweetsCount++;
            if (noNewTweetsCount >= MAX_NO_NEW) {
                logger.warn(
                    `Tidak ada tweet baru setelah ${MAX_NO_NEW} scroll berturut-turut. Berhenti.`
                );
                break;
            }
        } else {
            noNewTweetsCount = 0;
        }

        // Cek apakah sudah mencapai target
        if (allTweets.size >= maxTweets) {
            logger.info('Target tweet tercapai!');
            break;
        }

        // Scroll ke bawah
        await page.evaluate(() => {
            window.scrollBy(0, window.innerHeight * 2);
        });

        // Random delay antar scroll (anti-detection)
        const delayMs = await randomDelay(config.delayMin, config.delayMax);
        logger.info(`Menunggu ${delayMs}ms sebelum scroll berikutnya...`);

        // Tunggu konten baru dimuat
        try {
            await page.waitForTimeout(1000); // Tunggu sebentar untuk konten baru
            await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
                // Timeout acceptable, lanjut saja
            });
        } catch {
            // Lanjut meskipun timeout
        }
    }

    const result = Array.from(allTweets.values()).slice(0, maxTweets);
    logger.info(`Pengumpulan selesai. Total tweet: ${result.length}`);

    return result;
}

module.exports = { scrollAndCollect };
