const path = require('path');
const dotenv = require('dotenv');

// Load .env dari root project
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const config = {
  // Auth Token X (WAJIB)
  authToken: process.env.X_AUTH_TOKEN || '',

  // Proxy (opsional)
  proxyUrl: process.env.PROXY_URL || '',

  // Scraping Config
  maxTweets: parseInt(process.env.MAX_TWEETS, 10) || 100,
  delayMin: parseInt(process.env.REQUEST_DELAY_MIN, 10) || 2000,
  delayMax: parseInt(process.env.REQUEST_DELAY_MAX, 10) || 5000,

  // Output directory
  outputDir: path.resolve(__dirname, '..', 'output'),
};

/**
 * Validasi konfigurasi yang diperlukan
 */
function validateConfig() {
  if (!config.authToken) {
    throw new Error(
      'X_AUTH_TOKEN tidak ditemukan! Pastikan file .env sudah diisi dengan auth_token X Anda.\n' +
      'Lihat .env.example untuk referensi.'
    );
  }

  if (config.delayMin > config.delayMax) {
    throw new Error('REQUEST_DELAY_MIN tidak boleh lebih besar dari REQUEST_DELAY_MAX');
  }

  if (config.maxTweets < 1) {
    throw new Error('MAX_TWEETS harus minimal 1');
  }
}

module.exports = { config, validateConfig };
