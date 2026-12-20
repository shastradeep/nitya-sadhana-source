// Swiss Ephemeris 2.10.03 (WebAssembly, built from the official C sources — see engine/swe/).
// A tiny in-memory WASI layer serves the bundled ephemeris files; nothing touches the network.
// Use: await SWE.init(loadBytes)  where loadBytes(path) -> Promise<ArrayBuffer>.
(function (root) {
  const C = {
    SUN: 0, MOON: 1, MERCURY: 2, VENUS: 3, MARS: 4, JUPITER: 5, SATURN: 6, MEAN_NODE: 10, TRUE_NODE: 11,
    FLG_SWIEPH: 2, FLG_MOSEPH: 4, FLG_SPEED: 256, FLG_SIDEREAL: 65536,
    SIDM_LAHIRI: 1, SIDM_TRUE_CITRA: 27,
  };
  const FILES = ['sepl_18.se1', 'semo_18.se1'];   // 1800–2399 CE; outside that SE falls back to Moshier
  let ex, mem, files = {}, fds = {}, nextFd = 4;
  const dv = () => new DataView(mem.buffer);
  const u8 = () => new Uint8Array(mem.buffer);
  const str = (p, n) => new TextDecoder().decode(u8().subarray(p, n === undefined ? u8().indexOf(0, p) : p + n));
  const OK = 0, EBADF = 8, ENOENT = 44, ALL = 0xffffffffffffffffn;
  const wasi = {
    environ_sizes_get: (c, s) => { dv().setUint32(c, 0, true); dv().setUint32(s, 0, true); return OK; },
    environ_get: () => OK,
    proc_exit: c => { throw new Error('swe exit ' + c); },
    fd_prestat_get: (fd, b) => { if (fd !== 3) return EBADF; dv().setUint8(b, 0); dv().setUint32(b + 4, 1, true); return OK; },
    fd_prestat_dir_name: (fd, p) => { u8()[p] = 47; return OK; },
    fd_fdstat_get: (fd, b) => {
      const d = dv(); d.setUint8(b, fd === 3 ? 3 : fd < 3 ? 2 : 4); d.setUint16(b + 2, 0, true);
      d.setBigUint64(b + 8, ALL, true); d.setBigUint64(b + 16, ALL, true); return OK;
    },
    fd_fdstat_set_flags: () => OK,
    path_open: (dirfd, df, p, n, of, rb, ri, ff, out) => {
      const name = str(p, n).replace(/^\/+/, '').replace(/^ephe\//, '');
      if (!files[name] || (of & 1)) return ENOENT;          // read-only, only known files
      const fd = nextFd++; fds[fd] = { data: files[name], pos: 0 };
      dv().setUint32(out, fd, true); return OK;
    },
    fd_read: (fd, iov, cnt, out) => {
      const f = fds[fd]; if (!f) return EBADF;
      let total = 0; const d = dv(), m = u8();
      for (let i = 0; i < cnt; i++) {
        const ptr = d.getUint32(iov + i * 8, true), len = d.getUint32(iov + i * 8 + 4, true);
        const chunk = f.data.subarray(f.pos, Math.min(f.pos + len, f.data.length));
        m.set(chunk, ptr); f.pos += chunk.length; total += chunk.length;
        if (chunk.length < len) break;
      }
      d.setUint32(out, total, true); return OK;
    },
    fd_seek: (fd, off, wh, out) => {
      const f = fds[fd]; if (!f) return EBADF;
      off = Number(off);
      f.pos = wh === 0 ? off : wh === 1 ? f.pos + off : f.data.length + off;
      dv().setBigUint64(out, BigInt(f.pos), true); return OK;
    },
    fd_close: fd => { delete fds[fd]; return OK; },
    fd_write: (fd, iov, cnt, out) => {               // stdout/stderr: discard, report bytes written
      let t = 0; const d = dv();
      for (let i = 0; i < cnt; i++) t += d.getUint32(iov + i * 8 + 4, true);
      d.setUint32(out, t, true); return OK;
    },
  };

  let buf;   // scratch memory for results
  const SWE = {
    C, ready: false,
    async init(loadBytes, base = 'swe/') {
      const [wasm, ...eph] = await Promise.all([loadBytes(base + 'swe.wasm'), ...FILES.map(f => loadBytes(base + 'ephe/' + f))]);
      FILES.forEach((f, i) => files[f] = new Uint8Array(eph[i]));
      const { instance } = await WebAssembly.instantiate(wasm, { wasi_snapshot_preview1: wasi });
      ex = instance.exports; mem = ex.memory; ex._initialize();
      buf = ex.kp_malloc(8 * 64);
      const p = ex.kp_malloc(16); u8().set([47, 101, 112, 104, 101, 0], p); ex.kp_set_ephe_path(p);   // "/ephe"
      SWE.ready = true; return SWE;
    },
    version: () => str(ex.kp_version()),
    julday: (y, m, d, h, greg = 1) => ex.kp_julday(y, m, d, h, greg),
    revjul(jd, greg = 1) {
      ex.kp_revjul(jd, greg, buf, buf + 4, buf + 8, buf + 16);
      const d = dv(); return { y: d.getInt32(buf, true), m: d.getInt32(buf + 4, true), d: d.getInt32(buf + 8, true), h: d.getFloat64(buf + 16, true) };
    },
    deltaT: jd => ex.kp_deltat(jd) * 86400,
    setSidMode: m => ex.kp_set_sid_mode(m),
    // returns {lon, lat, dist, speed, flags}; flags tells which ephemeris was actually used
    calc(jd, ipl, fl) {
      const r = ex.kp_calc_ut(jd, ipl, fl, buf);
      if (r < 0) throw new Error('swe_calc: ' + str(ex.kp_err()));
      const d = dv(), g = i => d.getFloat64(buf + 8 * i, true);
      return { lon: g(0), lat: g(1), dist: g(2), speed: g(3), flags: r, warn: (r & C.FLG_SWIEPH) ? '' : str(ex.kp_err()) };
    },
    ayanamsa(jd, fl) {
      if (ex.kp_ayanamsa_ut(jd, fl, buf) < 0) throw new Error('ayanamsa: ' + str(ex.kp_err()));
      return dv().getFloat64(buf, true);
    },
    houses(jd, fl, lat, lon, hsys) {
      const c = buf, a = buf + 8 * 16;
      ex.kp_houses_ex(jd, fl, lat, lon, hsys.charCodeAt(0), c, a);
      const d = dv();
      return { cusps: Array.from({ length: 12 }, (_, i) => d.getFloat64(c + 8 * (i + 1), true)),
               asc: d.getFloat64(a, true), mc: d.getFloat64(a + 8, true) };
    },
  };
  root.SWE = SWE;
  if (typeof module !== 'undefined') module.exports = SWE;
})(typeof window !== 'undefined' ? window : globalThis);
