#!/bin/sh
# Assemble the WebView assets: www/ + engine/ + rules/ + data/ → build/www (the Android build copies this folder).
set -e
cd "$(dirname "$0")/.."
rm -rf build/www && mkdir -p build/www
cp -r www/* build/www/
mkdir -p build/www/engine build/www/rules build/www/data
cp engine/*.js build/www/engine/ && cp -r engine/swe build/www/engine/
cp rules/remedies.json rules/i18n.json rules/ayurveda.json build/www/rules/ && cp data/places.tsv build/www/data/ && python3 -c "import json,sys;json.dump(json.load(open(sys.argv[1])),open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))" data/sources.json build/www/data/sources.json
du -sh build/www
# Gradle reads assets from build/assets/www
rm -rf build/assets && mkdir -p build/assets && cp -r build/www build/assets/www
