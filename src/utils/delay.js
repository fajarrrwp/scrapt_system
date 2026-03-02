/**
 * Random delay utility untuk anti-detection
 * Meniru perilaku manusia dengan jeda waktu acak
 */

/**
 * Menunggu selama durasi acak antara min dan max (ms)
 * @param {number} min - Minimum delay dalam milidetik
 * @param {number} max - Maximum delay dalam milidetik
 * @returns {Promise<number>} Durasi delay aktual
 */
async function randomDelay(min = 2000, max = 5000) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    await new Promise((resolve) => setTimeout(resolve, delay));
    return delay;
}

/**
 * Delay tetap (fixed)
 * @param {number} ms - Durasi delay dalam milidetik
 */
async function fixedDelay(ms) {
    await new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { randomDelay, fixedDelay };
