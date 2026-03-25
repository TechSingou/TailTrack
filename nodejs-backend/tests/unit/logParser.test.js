// tests/unit/logParser.test.js
const { logParser } = require('../../app/streaming/logParser');

describe('logParser', () => {
  test('parses a well-formed log line', () => {
    const line = '42 [2025-08-05 10:30:00] INFO [auth] - User login successful';
    const result = logParser(line);
    expect(result).toEqual({
      id:        '42',
      timestamp: '2025-08-05 10:30:00',
      level:     'INFO',
      service:   'auth',
      message:   'User login successful',
    });
  });

  test('returns null for a malformed line', () => {
    expect(logParser('not a log line')).toBeNull();
    expect(logParser('')).toBeNull();
  });

  test('parses id = 0', () => {
    const result = logParser('0 [2025-01-01 00:00:00] WARN [payment] - Credit card expired');
    expect(result.id).toBe('0');
    expect(result.level).toBe('WARN');
  });

  test('parses ERROR level', () => {
    const result = logParser('99 [2025-03-10 08:00:00] ERROR [search] - Search error: timeout');
    expect(result.level).toBe('ERROR');
    expect(result.message).toBe('Search error: timeout');
  });
});
