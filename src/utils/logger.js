const winston = require('winston');
const path = require('path');

/**
 * Logger menggunakan Winston
 * Output: console (colorized) + file (combined.log)
 */
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.printf(({ timestamp, level, message }) => {
            return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
        })
    ),
    transports: [
        // Console output dengan warna
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.timestamp({ format: 'HH:mm:ss' }),
                winston.format.printf(({ timestamp, level, message }) => {
                    return `[${timestamp}] ${level}: ${message}`;
                })
            ),
        }),
        // File output
        new winston.transports.File({
            filename: path.resolve(__dirname, '..', '..', 'scraper.log'),
            maxsize: 5242880, // 5MB
            maxFiles: 3,
        }),
    ],
});

module.exports = { logger };
