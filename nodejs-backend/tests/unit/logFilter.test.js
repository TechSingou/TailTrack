// tests/unit/logFilter.test.js
const { matchesFilter } = require('../../app/streaming/logFilter');
const dayjs = require('dayjs');

describe('matchesFilter', () => {
  const todayTimestamp = dayjs().format('YYYY-MM-DD HH:mm:ss');
  const oldTimestamp   = '2020-01-15 10:00:00';

  test('"all" filter always returns true', () => {
    expect(matchesFilter(todayTimestamp, 'all')).toBe(true);
    expect(matchesFilter(oldTimestamp,   'all')).toBe(true);
  });

  test('"today" returns true for today\'s timestamps', () => {
    expect(matchesFilter(todayTimestamp, 'today')).toBe(true);
  });

  test('"today" returns false for old timestamps', () => {
    expect(matchesFilter(oldTimestamp, 'today')).toBe(false);
  });

  test('default case returns true (acts as "all")', () => {
    expect(matchesFilter(todayTimestamp, 'unknownfilter')).toBe(true);
  });
});
