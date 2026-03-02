const fs = require('fs');
const path = require('path');
const { config } = require('../config');
const { logger } = require('../utils/logger');

/**
 * Export tweets ke file JSON
 * @param {Array} tweets - Array of tweet objects
 * @param {string} filename - Nama file tanpa ekstensi
 * @param {object} metadata - Metadata pencarian (query, options, dll)
 * @returns {string} Path file yang dibuat
 */
function exportToJSON(tweets, filename, metadata = {}) {
    // Pastikan folder output ada
    if (!fs.existsSync(config.outputDir)) {
        fs.mkdirSync(config.outputDir, { recursive: true });
    }

    const filePath = path.join(config.outputDir, `${filename}.json`);

    const output = {
        metadata: {
            query: metadata.query || '',
            searchOptions: metadata.options || {},
            totalTweets: tweets.length,
            scrapedAt: new Date().toISOString(),
            exportFormat: 'JSON',
        },
        tweets,
    };

    fs.writeFileSync(filePath, JSON.stringify(output, null, 2), 'utf-8');
    logger.info(`Data berhasil diekspor ke JSON: ${filePath}`);
    logger.info(`Total tweet: ${tweets.length}`);

    return filePath;
}

module.exports = { exportToJSON };
