#!/usr/bin/env node

const { Command } = require('commander');
const { config, validateConfig } = require('./config');
const { createBrowser, closeBrowser } = require('./scraper/browser');
const { buildSearchURL, executeSearch } = require('./scraper/search');
const { scrollAndCollect } = require('./scraper/pagination');
const { exportToJSON } = require('./export/json-export');
const { exportToCSV } = require('./export/csv-export');
const { logger } = require('./utils/logger');

const program = new Command();

program
    .name('x-scraper')
    .description('X/Twitter Data Scraper - Tool untuk mengekstrak data tweet publik')
    .version('1.0.0');

program
    .option('-k, --keyword <keyword>', 'Kata kunci pencarian')
    .option('-t, --hashtag <hashtag>', 'Tagar pencarian (tanpa #)')
    .option('-m, --max <number>', 'Jumlah maksimal tweet', parseInt)
    .option('-s, --since <date>', 'Tanggal mulai (YYYY-MM-DD)')
    .option('-u, --until <date>', 'Tanggal akhir (YYYY-MM-DD)')
    .option('--min-likes <number>', 'Minimum likes', parseInt)
    .option('--min-retweets <number>', 'Minimum retweets', parseInt)
    .option('-l, --lang <lang>', 'Filter bahasa (misal: id, en)')
    .option('-f, --format <format>', 'Format output: json atau csv', 'json')
    .option('-o, --output <filename>', 'Nama file output (tanpa ekstensi)')
    .action(async (options) => {
        const startTime = Date.now();
        let browser = null;

        try {
            // Validasi config
            validateConfig();

            // Validasi parameter pencarian
            if (!options.keyword && !options.hashtag) {
                logger.error('Error: Minimal satu parameter pencarian (--keyword atau --hashtag) harus disediakan.');
                process.exit(1);
            }

            // Override maxTweets dari CLI jika ada
            const maxTweets = options.max || config.maxTweets;

            logger.info('='.repeat(60));
            logger.info('X/Twitter Data Scraper v1.0');
            logger.info('='.repeat(60));
            logger.info(`Keyword   : ${options.keyword || '-'}`);
            logger.info(`Hashtag   : ${options.hashtag || '-'}`);
            logger.info(`Max Tweet : ${maxTweets}`);
            logger.info(`Since     : ${options.since || '-'}`);
            logger.info(`Until     : ${options.until || '-'}`);
            logger.info(`Min Likes : ${options.minLikes || '-'}`);
            logger.info(`Min RT    : ${options.minRetweets || '-'}`);
            logger.info(`Language  : ${options.lang || '-'}`);
            logger.info(`Format    : ${options.format}`);
            logger.info('='.repeat(60));

            // Bangun search URL
            const searchURL = buildSearchURL({
                keyword: options.keyword,
                hashtag: options.hashtag,
                since: options.since,
                until: options.until,
                minLikes: options.minLikes,
                minRetweets: options.minRetweets,
                lang: options.lang,
            });

            // Buka browser
            const browserInstance = await createBrowser();
            browser = browserInstance.browser;
            const page = browserInstance.page;

            // Navigasi ke halaman pencarian
            const searchSuccess = await executeSearch(page, searchURL);

            if (!searchSuccess) {
                logger.warn('Pencarian tidak menghasilkan tweet. Proses dihentikan.');
                await closeBrowser(browser);
                process.exit(0);
            }

            // Scroll dan kumpulkan tweets
            const tweets = await scrollAndCollect(page, maxTweets);

            if (tweets.length === 0) {
                logger.warn('Tidak ada tweet yang berhasil diekstrak.');
                await closeBrowser(browser);
                process.exit(0);
            }

            // Generate nama file output
            const outputName = options.output || generateOutputName(options);

            // Metadata untuk file output
            const metadata = {
                query: options.keyword || `#${options.hashtag}`,
                options: {
                    keyword: options.keyword,
                    hashtag: options.hashtag,
                    since: options.since,
                    until: options.until,
                    minLikes: options.minLikes,
                    minRetweets: options.minRetweets,
                    lang: options.lang,
                    maxTweets,
                },
            };

            // Export data
            let outputPath;
            if (options.format === 'csv') {
                outputPath = await exportToCSV(tweets, outputName);
            } else {
                outputPath = exportToJSON(tweets, outputName, metadata);
            }

            // Tutup browser
            await closeBrowser(browser);

            // Summary
            const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
            logger.info('='.repeat(60));
            logger.info('SCRAPING SELESAI!');
            logger.info(`Total tweet  : ${tweets.length}`);
            logger.info(`Waktu        : ${elapsed} detik`);
            logger.info(`Output       : ${outputPath}`);
            logger.info('='.repeat(60));

        } catch (error) {
            logger.error(`Fatal error: ${error.message}`);
            if (browser) {
                await closeBrowser(browser);
            }
            process.exit(1);
        }
    });

/**
 * Generate nama file output secara otomatis
 */
function generateOutputName(options) {
    const parts = [];

    if (options.keyword) {
        parts.push(options.keyword.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30));
    }
    if (options.hashtag) {
        parts.push(`hashtag_${options.hashtag.replace(/[^a-zA-Z0-9]/g, '_')}`);
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
    parts.push(timestamp);

    return parts.join('_');
}

program.parse(process.argv);
