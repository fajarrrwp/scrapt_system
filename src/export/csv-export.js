const fs = require('fs');
const path = require('path');
const { createObjectCsvWriter } = require('csv-writer');
const { config } = require('../config');
const { logger } = require('../utils/logger');

/**
 * Export tweets ke file CSV
 * @param {Array} tweets - Array of tweet objects
 * @param {string} filename - Nama file tanpa ekstensi
 * @returns {string} Path file yang dibuat
 */
async function exportToCSV(tweets, filename) {
    // Pastikan folder output ada
    if (!fs.existsSync(config.outputDir)) {
        fs.mkdirSync(config.outputDir, { recursive: true });
    }

    const filePath = path.join(config.outputDir, `${filename}.csv`);

    const csvWriter = createObjectCsvWriter({
        path: filePath,
        header: [
            { id: 'id', title: 'Tweet ID' },
            { id: 'url', title: 'URL' },
            { id: 'username', title: 'Username' },
            { id: 'displayName', title: 'Display Name' },
            { id: 'text', title: 'Tweet Text' },
            { id: 'timestamp', title: 'Timestamp' },
            { id: 'likes', title: 'Likes' },
            { id: 'retweets', title: 'Retweets' },
            { id: 'replies', title: 'Replies' },
            { id: 'bookmarks', title: 'Bookmarks' },
            { id: 'views', title: 'Views' },
            { id: 'hasMedia', title: 'Has Media' },
            { id: 'mediaType', title: 'Media Type' },
            { id: 'mediaUrls', title: 'Media URLs' },
        ],
        encoding: 'utf-8',
    });

    // Flatten mediaUrls array menjadi string
    const flatTweets = tweets.map((tweet) => ({
        ...tweet,
        mediaUrls: Array.isArray(tweet.mediaUrls) ? tweet.mediaUrls.join(' | ') : '',
    }));

    await csvWriter.writeRecords(flatTweets);
    logger.info(`Data berhasil diekspor ke CSV: ${filePath}`);
    logger.info(`Total tweet: ${tweets.length}`);

    return filePath;
}

module.exports = { exportToCSV };
