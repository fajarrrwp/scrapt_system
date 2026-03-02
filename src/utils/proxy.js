/**
 * Proxy configuration module
 * Mendukung HTTP dan SOCKS5 proxy
 */

const { config } = require('../config');

/**
 * Parse proxy URL dan return config untuk Playwright
 * @returns {object|null} Proxy config object atau null jika tidak ada proxy
 */
function getProxyConfig() {
    const proxyUrl = config.proxyUrl;

    if (!proxyUrl) {
        return null;
    }

    try {
        const url = new URL(proxyUrl);
        const proxyConfig = {
            server: `${url.protocol}//${url.hostname}:${url.port}`,
        };

        if (url.username && url.password) {
            proxyConfig.username = decodeURIComponent(url.username);
            proxyConfig.password = decodeURIComponent(url.password);
        }

        return proxyConfig;
    } catch (error) {
        throw new Error(`Format PROXY_URL tidak valid: ${proxyUrl}. Contoh: http://user:pass@proxy.com:8080`);
    }
}

module.exports = { getProxyConfig };
