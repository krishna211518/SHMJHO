(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SAMJHOCalendarChecker = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  function check(claim) {
    const text = String(claim || '');
    const m = text.match(/\b(\d{4})-(\d{2})-(\d{2})\s+(?:is|falls? on)\s+(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b/i);
    if (!m) return null;
    const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    const validDate = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
    if (!validDate) return {
      supported: true, valid: false,
      note: 'INVALID CALENDAR DATE: ' + m[1] + '-' + m[2] + '-' + m[3] + ' is not a valid Gregorian calendar date.'
    };
    const expected = weekdays[date.getUTCDay()];
    const supplied = m[4][0].toUpperCase() + m[4].slice(1).toLowerCase();
    const valid = expected === supplied;
    return {
      supported: true, valid,
      note: valid
        ? 'WEEKDAY MATCH: ' + m[1] + '-' + m[2] + ' is ' + expected + ' in the Gregorian calendar.'
        : 'WEEKDAY MISMATCH: ' + m[1] + '-' + m[2] + '-' + m[3] + ' is ' + expected + ', not ' + supplied + '.'
    };
  }
  return { check };
});
