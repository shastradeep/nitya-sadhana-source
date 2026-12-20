#!/bin/sh
# Rebuilds engine/swe/swe.wasm from source, as the AGPL asks: Swiss Ephemeris 2.10.03 + kp_glue.c, compiled with wasi-sdk.
# Needs: wasi-sdk (https://github.com/WebAssembly/wasi-sdk/releases, version 20 or later) and git.
# Usage: WASI_SDK=/opt/wasi-sdk sh tools/swe_wasm/build.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../.." && pwd)
WASI_SDK=${WASI_SDK:-/opt/wasi-sdk}
WORK=$(mktemp -d)
git clone --depth 1 --branch v2.10.03 https://github.com/aloistr/swisseph "$WORK/swisseph"
SRC="$WORK/swisseph"
"$WASI_SDK/bin/clang" --target=wasm32-wasi --sysroot="$WASI_SDK/share/wasi-sysroot" -O2 \
  -mexec-model=reactor -Wl,--no-entry -Wl,--export-dynamic -Wl,--export=memory \
  -I"$SRC" -o "$ROOT/engine/swe/swe.wasm" \
  "$HERE/kp_glue.c" \
  "$SRC/swedate.c" "$SRC/swehouse.c" "$SRC/swejpl.c" "$SRC/swemmoon.c" "$SRC/swemplan.c" \
  "$SRC/sweph.c" "$SRC/swephlib.c" "$SRC/swecl.c" "$SRC/swehel.c" -lm
# The ephemeris data files the app bundles (engine/swe/ephe/sepl_18.se1 and semo_18.se1, 1800–2399 CE, Astrodienst's
# DE431-based files of 2014) are data, kept in this repository as they are; the build does not touch them.
rm -rf "$WORK"
echo "built $ROOT/engine/swe/swe.wasm"
