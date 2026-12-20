/* Thin C layer between Swiss Ephemeris and engine/swe.js (the "kp_" exports the JavaScript calls).
 * Part of Nitya Sadhana, AGPL-3.0-or-later. Swiss Ephemeris itself: (C) Astrodienst AG, AGPL — see engine/swe/LICENSE.txt.
 * Built by build.sh into engine/swe/swe.wasm (WASI reactor, no JavaScript glue). */
#include <stdlib.h>
#include "swephexp.h"

static char serr[AS_MAXCH];

#define EXPORT(name) __attribute__((export_name(#name)))

EXPORT(kp_malloc) void *kp_malloc(size_t n) { return malloc(n); }
EXPORT(kp_free) void kp_free(void *p) { free(p); }
EXPORT(kp_err) const char *kp_err(void) { return serr; }
EXPORT(kp_version) const char *kp_version(void) { static char v[AS_MAXCH]; return swe_version(v); }
EXPORT(kp_set_ephe_path) void kp_set_ephe_path(char *path) { swe_set_ephe_path(path); }
EXPORT(kp_set_sid_mode) void kp_set_sid_mode(int mode) { swe_set_sid_mode(mode, 0, 0); }
EXPORT(kp_julday) double kp_julday(int y, int m, int d, double h, int greg) { return swe_julday(y, m, d, h, greg); }
EXPORT(kp_revjul) void kp_revjul(double jd, int greg, int *y, int *m, int *d, double *h) { swe_revjul(jd, greg, y, m, d, h); }
EXPORT(kp_deltat) double kp_deltat(double jd) { return swe_deltat(jd); }
/* xx[0..5]: longitude, latitude, distance, and their speeds; returns the flags used, or < 0 with serr set */
EXPORT(kp_calc_ut) int kp_calc_ut(double jd, int ipl, int fl, double *xx) { serr[0] = 0; return swe_calc_ut(jd, ipl, fl, xx, serr); }
EXPORT(kp_ayanamsa_ut) int kp_ayanamsa_ut(double jd, int fl, double *daya) { serr[0] = 0; return swe_get_ayanamsa_ex_ut(jd, fl, daya, serr); }
/* cusps[1..12] (cusps[0] unused), ascmc[0] = ascendant, ascmc[1] = MC */
EXPORT(kp_houses_ex) int kp_houses_ex(double jd, int fl, double lat, double lon, int hsys, double *cusps, double *ascmc) {
  return swe_houses_ex(jd, fl, lat, lon, hsys, cusps, ascmc);
}
