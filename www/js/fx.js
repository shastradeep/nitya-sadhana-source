// No sound and no motion from the phone's tilt (v1.10): the app stays still and quiet. Fx.play is kept as a no-op
// so the screens need no changes.
(function (root) {
  'use strict';
  root.Fx = { play() {}, on() { return false; } };
})(typeof window !== 'undefined' ? window : globalThis);
