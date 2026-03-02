const { logger } = require('../utils/logger');

/**
 * Mengekstrak data tweets dari halaman X
 * @param {import('playwright').Page} page - Halaman Playwright
 * @returns {Promise<Array>} Array of tweet objects
 */
async function extractTweets(page) {
    const tweets = await page.evaluate(() => {
        const tweetElements = document.querySelectorAll('article[data-testid="tweet"]');
        const results = [];

        tweetElements.forEach((tweet) => {
            try {
                // === Username & Display Name ===
                const userLinkEl = tweet.querySelector('a[role="link"][href*="/"]');
                let username = '';
                let displayName = '';

                const userNameSpans = tweet.querySelectorAll('div[data-testid="User-Name"] span');
                if (userNameSpans.length > 0) {
                    displayName = userNameSpans[0]?.textContent?.trim() || '';
                }

                // Username biasanya di link yang mengandung /@username
                const allLinks = tweet.querySelectorAll('a[role="link"]');
                for (const link of allLinks) {
                    const href = link.getAttribute('href');
                    if (href && href.match(/^\/[a-zA-Z0-9_]+$/) && !href.includes('/search') && !href.includes('/explore')) {
                        username = href.replace('/', '');
                        break;
                    }
                }

                // === Teks Tweet ===
                const tweetTextEl = tweet.querySelector('div[data-testid="tweetText"]');
                const tweetText = tweetTextEl ? tweetTextEl.textContent?.trim() : '';

                // === Timestamp & URL Tweet ===
                const timeEl = tweet.querySelector('time');
                const timestamp = timeEl ? timeEl.getAttribute('datetime') : '';

                // URL tweet biasanya di link yang mengandung /status/
                let tweetUrl = '';
                let tweetId = '';
                const statusLink = tweet.querySelector('a[href*="/status/"]');
                if (statusLink) {
                    const href = statusLink.getAttribute('href');
                    tweetUrl = `https://x.com${href}`;
                    const match = href.match(/\/status\/(\d+)/);
                    if (match) {
                        tweetId = match[1];
                    }
                }

                // === Metrik Interaksi ===
                const metrics = {};

                // Reply count
                const replyBtn = tweet.querySelector('button[data-testid="reply"]');
                metrics.replies = parseMetricValue(replyBtn?.getAttribute('aria-label'));

                // Retweet count
                const retweetBtn = tweet.querySelector('button[data-testid="retweet"]');
                metrics.retweets = parseMetricValue(retweetBtn?.getAttribute('aria-label'));

                // Like count
                const likeBtn = tweet.querySelector('button[data-testid="like"]') ||
                    tweet.querySelector('button[data-testid="unlike"]');
                metrics.likes = parseMetricValue(likeBtn?.getAttribute('aria-label'));

                // Bookmark count
                const bookmarkBtn = tweet.querySelector('button[data-testid="bookmark"]');
                metrics.bookmarks = parseMetricValue(bookmarkBtn?.getAttribute('aria-label'));

                // Views (biasanya ada di analytics link)
                const viewsEl = tweet.querySelector('a[href*="/analytics"]');
                metrics.views = parseMetricValue(viewsEl?.getAttribute('aria-label'));

                // === Media ===
                const hasImage = tweet.querySelectorAll('div[data-testid="tweetPhoto"]').length > 0;
                const hasVideo = tweet.querySelectorAll('div[data-testid="videoPlayer"]').length > 0;
                const mediaUrls = [];

                // Ambil URL gambar jika ada
                if (hasImage) {
                    const images = tweet.querySelectorAll('div[data-testid="tweetPhoto"] img');
                    images.forEach((img) => {
                        const src = img.getAttribute('src');
                        if (src && !src.includes('emoji')) {
                            mediaUrls.push(src);
                        }
                    });
                }

                // Hanya tambahkan jika tweet punya ID (valid)
                if (tweetId) {
                    results.push({
                        id: tweetId,
                        url: tweetUrl,
                        username,
                        displayName,
                        text: tweetText,
                        timestamp,
                        likes: metrics.likes,
                        retweets: metrics.retweets,
                        replies: metrics.replies,
                        bookmarks: metrics.bookmarks,
                        views: metrics.views,
                        hasMedia: hasImage || hasVideo,
                        mediaType: hasVideo ? 'video' : hasImage ? 'image' : 'none',
                        mediaUrls,
                    });
                }
            } catch (err) {
                // Skip tweet yang gagal di-parse
            }
        });

        /**
         * Parse angka dari aria-label metrik
         * Contoh: "123 Likes" -> 123, "1,234 replies" -> 1234
         */
        function parseMetricValue(ariaLabel) {
            if (!ariaLabel) return 0;
            const match = ariaLabel.match(/[\d,]+/);
            if (match) {
                return parseInt(match[0].replace(/,/g, ''), 10);
            }
            return 0;
        }

        return results;
    });

    logger.info(`Berhasil mengekstrak ${tweets.length} tweet dari halaman.`);
    return tweets;
}

module.exports = { extractTweets };
