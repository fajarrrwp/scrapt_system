const { chromium } = require('playwright');
const { config } = require('../config');
const { getRandomUserAgent } = require('../utils/user-agent');
const { getProxyConfig } = require('../utils/proxy');
const { logger } = require('../utils/logger');

/**
 * Membuat instance browser Playwright dengan konfigurasi anti-detection
 * @returns {Promise<{browser: import('playwright').Browser, context: import('playwright').BrowserContext, page: import('playwright').Page}>}
 */
async function createBrowser() {
    logger.info('Memulai browser Chromium...');

    const proxyConfig = getProxyConfig();
    const userAgent = getRandomUserAgent();

    const launchOptions = {
        headless: true,
        args: [
            '--disable-blink-features=AutomationControlled',
            '--disable-dev-shm-usage',
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-infobars',
            '--window-size=1920,1080',
        ],
    };

    if (proxyConfig) {
        launchOptions.proxy = proxyConfig;
        logger.info(`Menggunakan proxy: ${proxyConfig.server}`);
    }

    const browser = await chromium.launch(launchOptions);

    const context = await browser.newContext({
        userAgent,
        viewport: { width: 1920, height: 1080 },
        locale: 'en-US',
        timezoneId: 'Asia/Jakarta',
        // Menyembunyikan tanda-tanda automation
        javaScriptEnabled: true,
    });

    // Inject auth_token cookie
    await context.addCookies([
        {
            name: 'auth_token',
            value: config.authToken,
            domain: '.x.com',
            path: '/',
            httpOnly: true,
            secure: true,
            sameSite: 'None',
        },
    ]);

    // Menyembunyikan webdriver flag
    await context.addInitScript(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => false });
        // Override chrome automation properties
        window.chrome = { runtime: {} };
        Object.defineProperty(navigator, 'plugins', {
            get: () => [1, 2, 3, 4, 5],
        });
        Object.defineProperty(navigator, 'languages', {
            get: () => ['en-US', 'en', 'id'],
        });
    });

    const page = await context.newPage();

    logger.info(`Browser siap dengan User-Agent: ${userAgent.substring(0, 50)}...`);

    return { browser, context, page };
}

/**
 * Menutup browser
 * @param {import('playwright').Browser} browser
 */
async function closeBrowser(browser) {
    if (browser) {
        await browser.close();
        logger.info('Browser ditutup.');
    }
}

module.exports = { createBrowser, closeBrowser };
