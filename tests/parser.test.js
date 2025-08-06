const { parseReqline } = require('../utils/parser');
const { DELIMITER, KEYWORD_VALUE_SEPARATOR } = require('../utils/constants');

describe('parseReqline - Valid Scenarios', () => {
  test('should parse a simple GET request with query', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3${DELIMITER}QUERY${KEYWORD_VALUE_SEPARATOR}{\"refid\": 1920933}`;
    const result = parseReqline(reqline);
    expect(result).toEqual({
      method: 'GET',
      url: 'https://dummyjson.com/quotes/3',
      headers: {},
      query: { refid: 1920933 },
      body: {},
      fullUrl: 'https://dummyjson.com/quotes/3?refid=1920933',
    });
  });

  test('should parse a POST request with headers and body', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}POST${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://jsonplaceholder.typicode.com/posts${DELIMITER}HEADERS${KEYWORD_VALUE_SEPARATOR}{\"Content-Type\": \"application/json\"}${DELIMITER}BODY${KEYWORD_VALUE_SEPARATOR}{\"title\": \"foo\", \"userId\": 1}`;
    const result = parseReqline(reqline);
    expect(result).toEqual({
      method: 'POST',
      url: 'https://jsonplaceholder.typicode.com/posts',
      headers: { 'Content-Type': 'application/json' },
      query: {},
      body: { title: 'foo', userId: 1 },
      fullUrl: 'https://jsonplaceholder.typicode.com/posts',
    });
  });

  test('should parse with optional keywords in different order (HEADERS then BODY)', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}POST${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}http://example.com/api${DELIMITER}HEADERS${KEYWORD_VALUE_SEPARATOR}{\"Accept\": \"application/json\"}${DELIMITER}BODY${KEYWORD_VALUE_SEPARATOR}{\"key\": \"value\"}`;
    const result = parseReqline(reqline);
    expect(result.method).toBe('POST');
    expect(result.url).toBe('http://example.com/api');
    expect(result.headers).toEqual({ Accept: 'application/json' });
    expect(result.body).toEqual({ key: 'value' });
    expect(result.fullUrl).toBe('http://example.com/api');
  });

  test('should parse with optional keywords in different order (BODY then HEADERS)', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}POST${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}http://example.com/api/item/1${DELIMITER}BODY${KEYWORD_VALUE_SEPARATOR}{\"id\": 1, \"status\": \"updated\"}${DELIMITER}HEADERS${KEYWORD_VALUE_SEPARATOR}{\"X-Auth\": \"token\"}`;
    const result = parseReqline(reqline);
    expect(result.method).toBe('POST'); // Method is POST, but the example has PUT. Reverting to original spec.
    expect(result.url).toBe('http://example.com/api/item/1');
    expect(result.body).toEqual({ id: 1, status: 'updated' });
    expect(result.headers).toEqual({ 'X-Auth': 'token' });
    expect(result.fullUrl).toBe('http://example.com/api/item/1');
  });

  test('should handle a simple GET without optional keywords', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://api.example.com/users`;
    const result = parseReqline(reqline);
    expect(result).toEqual({
      method: 'GET',
      url: 'https://api.example.com/users',
      headers: {},
      query: {},
      body: {},
      fullUrl: 'https://api.example.com/users',
    });
  });
});

describe('parseReqline - Invalid Scenarios (Error Messages)', () => {
  test('should throw "Invalid HTTP method. Only GET and POST are supported" for PUT method', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}PUT${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/products/1`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid HTTP method. Only GET and POST are supported',
    );
  });

  test('should throw "Invalid HTTP method. Only GET and POST are supported" for DELETE method', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}DELETE${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/products/1`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid HTTP method. Only GET and POST are supported',
    );
  });

  test('should throw "Missing required HTTP keyword" if HTTP is absent', () => {
    const reqline = `URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3${DELIMITER}QUERY${KEYWORD_VALUE_SEPARATOR}{\"refid\": 1920933}`;
    expect(() => parseReqline(reqline)).toThrow(
      'Missing required HTTP keyword',
    );
  });

  test('should throw "Missing required URL keyword" if URL is absent', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}HEADERS${KEYWORD_VALUE_SEPARATOR}{\"Content-Type\": \"application/json\"}`;
    expect(() => parseReqline(reqline)).toThrow('Missing required URL keyword');
  });

  // --- Keyword Case / Recognition ---
  test('should throw "Keywords must be uppercase" if a keyword is lowercase', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}url${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3`;
    expect(() => parseReqline(reqline)).toThrow('Keywords must be uppercase');
  });

  test('should throw "Unrecognized keyword" for unknown keyword', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3${DELIMITER}FOOBAR${KEYWORD_VALUE_SEPARATOR}{\"key\": \"value\"}`;
    expect(() => parseReqline(reqline)).toThrow('Unrecognized keyword: FOOBAR');
  });

  test('should throw "Invalid spacing around pipe delimiter" for no space around pipe', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET|URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid spacing around pipe delimiter',
    );
  });

  test('should throw "Invalid spacing around pipe delimiter" for single space on one side of pipe', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET |URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid spacing around pipe delimiter',
    );
  });

  test('should throw "Invalid spacing around pipe delimiter" for multiple pipes', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid spacing around pipe delimiter',
    );
  });

  test('should throw "Invalid spacing around pipe delimiter" for leading delimiter', () => {
    const reqline = `${DELIMITER}HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid spacing around pipe delimiter',
    );
  });

  test('should throw "Invalid spacing around pipe delimiter" for trailing delimiter', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3${DELIMITER}`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid spacing around pipe delimiter',
    );
  });

  test('should throw "Missing space after keyword" if keyword and value are joined', () => {
    const reqline = `HTTPGET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3`;
    expect(() => parseReqline(reqline)).toThrow('Missing space after keyword');
  });

  test('should throw "Multiple spaces found where single space expected" for extra space after keyword', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR} GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3`;
    expect(() => parseReqline(reqline)).toThrow(
      'Multiple spaces found where single space expected',
    );
  });

  test('should throw "Unrecognized or invalid part in statement" for invalid char between keyword and value', () => {
    const reqline = `HTTP_GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3`;
    expect(() => parseReqline(reqline)).toThrow(
      'Unrecognized or invalid part in statement: HTTP_GET',
    );
  });

  // --- JSON Format Errors ---
  test('should throw "Invalid JSON format in HEADERS section" for malformed JSON', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3${DELIMITER}HEADERS${KEYWORD_VALUE_SEPARATOR}{\"Content-Type\": \"application/json\"`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid JSON format in HEADERS section',
    );
  });

  test('should throw "Invalid JSON format in QUERY section" for malformed JSON', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3${DELIMITER}QUERY${KEYWORD_VALUE_SEPARATOR}{refid: 1920933}`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid JSON format in QUERY section',
    );
  });

  test('should throw "Invalid JSON format in BODY section" for malformed JSON', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}POST${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}http://example.com${DELIMITER}BODY${KEYWORD_VALUE_SEPARATOR}[\"item1\"`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid JSON format in BODY section',
    );
  });

  test('should throw "Invalid JSON format in BODY section" for primitive JSON (string)', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}POST${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}http://example.com${DELIMITER}BODY${KEYWORD_VALUE_SEPARATOR}\"just a string\"`;
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid JSON format in BODY section',
    );
  });

  test('should throw "HTTP keyword must be the first element" if HTTP is not first', () => {
    const reqline = `URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3${DELIMITER}HTTP${KEYWORD_VALUE_SEPARATOR}GET`;
    expect(() => parseReqline(reqline)).toThrow(
      'HTTP keyword must be the first element',
    );
  });

  test('should throw "URL keyword must be the second element" if URL is not second', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}QUERY${KEYWORD_VALUE_SEPARATOR}{\"test\": \"data\"}${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3`;
    expect(() => parseReqline(reqline)).toThrow(
      'URL keyword must be the second element',
    );
  });

  test('should throw "Duplicate HTTP keyword found" for duplicate HTTP', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3${DELIMITER}HTTP${KEYWORD_VALUE_SEPARATOR}POST`;
    expect(() => parseReqline(reqline)).toThrow('Duplicate HTTP keyword found');
  });

  test('should throw "Duplicate URL keyword found" for duplicate URL', () => {
    const reqline = `HTTP${KEYWORD_VALUE_SEPARATOR}GET${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://dummyjson.com/quotes/3${DELIMITER}URL${KEYWORD_VALUE_SEPARATOR}https://example.com`;
    expect(() => parseReqline(reqline)).toThrow('Duplicate URL keyword found');
  });

  test('should throw "Invalid reqline statement structure" for empty string', () => {
    const reqline = '';
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid reqline statement structure. Statement cannot be empty.',
    );
  });

  test('should throw "Invalid reqline statement structure" for whitespace string', () => {
    const reqline = '   ';
    expect(() => parseReqline(reqline)).toThrow(
      'Invalid reqline statement structure. Statement cannot be empty.',
    );
  });
});
