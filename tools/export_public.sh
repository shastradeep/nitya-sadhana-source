#!/bin/sh
# Writes the public source release (for the AGPL source link in the app) to a folder: this repository at HEAD,
# without research/ (working notes and source excerpts that are not part of the app).
# Usage: sh tools/export_public.sh <out dir>   — then commit and push that folder to shastradeep/nitya-sadhana-source.
set -e
OUT=${1:?out dir}
cd "$(dirname "$0")/.."
mkdir -p "$OUT"
git archive HEAD | tar -x -C "$OUT"
rm -rf "$OUT/research"
echo "exported $(git rev-parse --short HEAD) to $OUT"
