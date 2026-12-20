// Sūryasiddhānta positions of the Sun and the Moon — for the Guptapress (adṛk) pañjikā option.
// Bengal's two schools: Guptapress and the other old-style almanacs compute from the Sūryasiddhānta; the Viśuddhasiddhānta
// pañjikā computes from modern observation (dṛk), as this app does by default. Only the Sun and the Moon are needed for
// tithi, nakṣatra, yoga, karaṇa, month and saṃkrānti, so only they are given here.
//
// Constants, Sūryasiddhānta 1.29–34 and 2.38 (Burgess's translation):
//   a mahāyuga of 4 320 000 years has 1 577 917 828 civil days; the Sun turns 4 320 000 times, the Moon 57 753 336 times,
//   the Moon's apogee (mandocca) 488 203 times, the Sun's apogee 387 times in a kalpa (1000 mahāyugas).
//   At the start of the Kali age (midnight at Laṅkā/Ujjayinī, 17/18 February 3102 BCE, Julian) the mean Sun and Moon
//   stand at 0° (Meṣa), the Moon's apogee at 90°; 1 955 880 000 years have passed since the motions began.
//   Epicycles of the equation of the centre: Sun 14° at the even quadrants, 13°40′ at the odd; Moon 32° and 31°40′.
// No bīja correction is applied. Times are Universal Time Julian days; the day count is taken from mean midnight at
// Ujjayinī (75°46′ E), the prime meridian of the siddhānta.
(function (root) {
  'use strict';
  const D2R = Math.PI / 180, norm = x => ((x % 360) + 360) % 360;
  const CIVIL = 1577917828, YUGA = 4320000;
  const REV = { su: 4320000, mo: 57753336, moApo: 488203 };
  const KALI_JD = 588465.5;                 // 18 February 3102 BCE (Julian), 0h — taken as Ujjayinī mean midnight
  const UJJAIN = 75.7684 / 360;             // longitude of Ujjayinī as a fraction of a day
  const SU_APO = norm(387 / 1000 / YUGA * (1955880000 + 5127) * 360);   // ≈ 77.2°, moves 0.00003° a year — kept fixed

  const ahargana = jd => jd + UJJAIN - KALI_JD;           // days (with fraction) since the start of Kali
  const meanLon = (rev, days) => norm((rev / CIVIL) * days * 360);
  // equation of the centre with the epicycle shrinking from the even to the odd quadrant (2.38)
  function manda(mean, apo, pEven, pOdd) {
    const k = (mean - apo) * D2R, s = Math.sin(k);
    const p = pEven - (pEven - pOdd) * Math.abs(s);
    return norm(mean - Math.asin((p / 360) * s) / D2R);
  }
  function sun(jd) { const a = ahargana(jd); return manda(meanLon(REV.su, a), SU_APO, 14, 13 + 40 / 60); }
  function moon(jd) {
    const a = ahargana(jd);
    return manda(meanLon(REV.mo, a), norm(90 + meanLon(REV.moApo, a)), 32, 31 + 40 / 60);
  }
  const Surya = { sun, moon, ahargana, meanLon, SU_APO };
  root.Surya = Surya;
  if (typeof module !== 'undefined') module.exports = Surya;
})(typeof window !== 'undefined' ? window : globalThis);
