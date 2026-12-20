# তৃতীয় পক্ষের উপাদান

- **Swiss Ephemeris 2.10.03** — © Astrodienst AG, Switzerland। AGPL-3.0 শর্তে ব্যবহৃত (`engine/swe/LICENSE.txt`)। উৎস: https://github.com/aloistr/swisseph । WebAssembly বিল্ডের স্ক্রিপ্ট এই রিপোতে যোগ হবে (`tools/build_swe_wasm.sh` — বাকি)।
- **GeoNames** স্থান-তালিকা (`data/places.tsv`) — CC BY 4.0, https://www.geonames.org । অ্যাপের "পরিচিতি" পাতায় কৃতজ্ঞতা দেখাতে হবে।
- **গ্রন্থের মূল পাঠ** (`data/sources.json`) — বরাহমিহিরের বৃহৎসংহিতা ও বৃহজ্জাতক, জীবনাথের ভাবপ্রকাশ (শক ১৭৯৬), মন্ত্রেশ্বরের ফলদীপিকা, আর রামদীনের সংগ্রহগ্রন্থ বৃহদ্দৈবজ্ঞরঞ্জন (বি. সং. ১৯৫৪ = ১৮৯৭ খ্রি.; গোচরপ্রকরণে শ্রীপতি, বৃহস্পতি, জ্যোতির্নিবন্ধ প্রভৃতির উদ্ধৃতি)। বৃহদ্দৈবজ্ঞরঞ্জনের মূল নেওয়া হয়েছে মোতীলাল বনারসীদাসের ১৯৮৪ সংস্করণ থেকে; সেই সংস্করণের ‘শ্রীধরী’ হিন্দি ব্যাখ্যা (ড. মুরলীধর চতুর্বেদী) আর তার বঙ্গানুবাদ রিপো বা অ্যাপে নেই। শুধু প্রাচীন মূল পাঠ নেওয়া হয়েছে; আধুনিক সংস্করণের টীকা, অনুবাদ বা ভূমিকা নেওয়া হয়নি।

## Sounds (v1.3)
All sound effects (bell, conch, bead, chime) are synthesised at run time with the Web Audio API in `www/js/fx.js`; no recorded audio is included.

## Muhūrta and matching (v1.3)
`engine/muhurta.js`, `engine/dina.js`, `engine/gochara.js` and `engine/kuta.js` come from the project's earlier private app (same authorship), under this repository's licence.

## Stotras (v1.7)
`www/stotra/` holds the purāṇic and tantric sahasranāma and aṣṭottara-śatanāma stotras of the user's "Sahasranāmastotrasaṅgraha" (Devanagari, Bengali and IAST, as supplied). Only the ancient texts; no modern translation or commentary.
