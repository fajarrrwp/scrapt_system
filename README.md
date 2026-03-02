# X/Twitter Data Scraper

Tool untuk mengekstrak data tweet publik dari X/Twitter menggunakan Playwright.

## Fitur

- 🔍 Pencarian berdasarkan **keyword** atau **hashtag**
- 📅 Filter berdasarkan tanggal (`since` / `until`)
- ❤️ Filter minimum likes & retweets
- 🌐 Filter bahasa
- 📊 Export data ke **JSON** atau **CSV**
- 🔄 Auto-scroll dengan deduplikasi tweet
- 🛡️ Anti-detection (user-agent rotation, random delay)
- 🌍 Dukungan proxy (HTTP/SOCKS5)

## Instalasi

```bash
npm install
npx playwright install chromium
```

## Konfigurasi

Salin file `.env.example` ke `.env` dan isi Auth Token X Anda:

```bash
cp .env.example .env
```

```env
X_AUTH_TOKEN=your_auth_token_here
```

## Cara Mendapatkan Auth Token

1. Login ke X/Twitter di browser
2. Buka **Developer Tools** (F12)
3. Klik tab **Application** → **Cookies** → `https://x.com`
4. Cari cookie bernama `auth_token`
5. Salin nilainya ke file `.env`

## Penggunaan

```bash
# Scrape berdasarkan keyword
npm start -- --keyword "artificial intelligence" --max 50

# Scrape berdasarkan hashtag
npm start -- --hashtag PilgubJatim --max 100 --format csv

# Dengan filter tanggal dan bahasa
npm start -- -k "machine learning" -s 2026-01-01 -u 2026-02-01 -l en

# Dengan filter minimum interaksi
npm start -- -k "teknologi" --min-likes 100 --min-retweets 50
```

### Opsi CLI

| Opsi | Alias | Deskripsi |
|------|-------|-----------|
| `--keyword <keyword>` | `-k` | Kata kunci pencarian |
| `--hashtag <hashtag>` | `-t` | Tagar pencarian (tanpa #) |
| `--max <number>` | `-m` | Jumlah maksimal tweet |
| `--since <date>` | `-s` | Tanggal mulai (YYYY-MM-DD) |
| `--until <date>` | `-u` | Tanggal akhir (YYYY-MM-DD) |
| `--min-likes <number>` | | Minimum likes |
| `--min-retweets <number>` | | Minimum retweets |
| `--lang <lang>` | `-l` | Filter bahasa (id, en, dll) |
| `--format <format>` | `-f` | Format output: json / csv |
| `--output <filename>` | `-o` | Nama file output |

## Struktur Proyek

```
├── src/
│   ├── index.js            # Entry point & CLI
│   ├── config.js            # Konfigurasi & validasi
│   ├── scraper/
│   │   ├── browser.js       # Setup Playwright browser
│   │   ├── search.js        # Build URL & execute search
│   │   ├── extractor.js     # Extract data dari DOM
│   │   └── pagination.js    # Scroll & collect tweets
│   ├── export/
│   │   ├── json-export.js   # Export ke JSON
│   │   └── csv-export.js    # Export ke CSV
│   └── utils/
│       ├── logger.js        # Winston logger
│       ├── delay.js         # Random delay
│       ├── proxy.js         # Proxy config
│       └── user-agent.js    # User-agent rotation
├── .env.example             # Template konfigurasi
├── .gitignore
└── package.json
```

## Output

Hasil scraping disimpan di folder `output/` dalam format JSON atau CSV.

## Lisensi

ISC
