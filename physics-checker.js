(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SAMJHOPhysicsChecker = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Narrow symbolic identity check only; this is not a numerical solver.
  const accepted = new Set([
    'speed=distance/time',
    'velocity=displacement/time',
    'distance=speed*time',
    'displacement=velocity*time',
    'time=distance/speed',
    'time=displacement/velocity',
    'v=d/t',
    'd=v*t',
    't=d/v'
  ]);

  function normalize(formula) {
    return String(formula || '')
      .toLowerCase()
      .replace(/[×·]/g, '*')
      .replace(/[÷]/g, '/')
      .replace(/\s+/g, '')
      .replace(/²/g, '^2');
  }

  function check(claim) {
    const text = String(claim || '');
    const parts = text.split(/[;\n]/).map(x => x.trim()).filter(Boolean);
    const candidate = parts.find(x => /=/.test(x) && /\b(speed|velocity|distance|displacement|time|v|d|t)\b/i.test(x));
    if (!candidate) return null;

    const normalized = normalize(candidate).replace(/[.,!?]+$/, '');
    if (accepted.has(normalized)) {
      return {
        supported: true,
        valid: true,
        note: 'SUPPORTED FORMULA: the symbolic relationship matches a standard speed/velocity, distance/displacement and time identity. This checks formula structure only, not substituted values, units or the full physics claim.'
      };
    }
    if (/\b(speed|velocity|distance|displacement|time)\b/i.test(candidate)) {
      return {
        supported: false,
        note: 'NOT CHECKED — this Physics formula is outside the limited set of supported speed, distance and time identities.'
      };
    }
    return null;
  }

  return { check };
});
