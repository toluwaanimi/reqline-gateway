const {
  ALL_KEYWORDS,
  REQUIRED_KEYWORDS,
  HTTP_METHODS,
  DELIMITER,
  KEYWORD_VALUE_SEPARATOR,
} = require('./constants');

function isValidJson(str) {
  if (typeof str !== 'string' || str.trim() === '') {
    return false;
  }
  try {
    const parsed = JSON.parse(str);
    return typeof parsed === 'object' && parsed !== null;
  } catch (e) {
    return false;
  }
}

function parseReqline(reqlineStatement) {
  const parsedRequest = {
    method: '',
    url: '',
    headers: {},
    query: {},
    body: {},
    fullUrl: '',
  };

  if (typeof reqlineStatement !== 'string' || reqlineStatement.trim() === '') {
    throw new Error(
      'Invalid reqline statement structure. Statement cannot be empty.',
    );
  }

  if (reqlineStatement.includes('|') && !reqlineStatement.includes(DELIMITER)) {
    throw new Error('Invalid spacing around pipe delimiter');
  }

  if (
    reqlineStatement.startsWith(DELIMITER) ||
    reqlineStatement.endsWith(DELIMITER)
  ) {
    throw new Error('Invalid spacing around pipe delimiter');
  }

  if (reqlineStatement.includes(DELIMITER + DELIMITER)) {
    throw new Error('Invalid spacing around pipe delimiter');
  }

  const rawParts = reqlineStatement.split(DELIMITER);

  if (rawParts.some(p => p.trim() === '')) {
    throw new Error('Invalid spacing around pipe delimiter');
  }

  const encounteredKeywordsMap = new Map();

  for (let i = 0; i < rawParts.length; i++) {
    const part = rawParts[i];

    if (
      part.startsWith(KEYWORD_VALUE_SEPARATOR) ||
      part.endsWith(KEYWORD_VALUE_SEPARATOR)
    ) {
      throw new Error('Invalid spacing around pipe delimiter');
    }

    const firstSpaceIndex = part.indexOf(KEYWORD_VALUE_SEPARATOR);

    if (firstSpaceIndex === -1) {
      const potentialKeyword = part.toUpperCase();
      if (ALL_KEYWORDS.some(kw => potentialKeyword.startsWith(kw))) {
        if (ALL_KEYWORDS.includes(potentialKeyword)) {
          throw new Error('Missing space after keyword');
        }

        const matchingKeyword = ALL_KEYWORDS.find(kw =>
          potentialKeyword.startsWith(kw),
        );
        const remainingPart = potentialKeyword.substring(
          matchingKeyword.length,
        );

        if (
          remainingPart.includes('_') ||
          remainingPart.includes('-') ||
          remainingPart.includes(' ')
        ) {
          throw new Error(`Unrecognized or invalid part in statement: ${part}`);
        }
        throw new Error('Missing space after keyword');
      }
      throw new Error(`Unrecognized or invalid part in statement: ${part}`);
    }

    const keyword = part.substring(0, firstSpaceIndex);
    const value = part.substring(firstSpaceIndex + 1);

    if (value.startsWith(KEYWORD_VALUE_SEPARATOR)) {
      throw new Error('Multiple spaces found where single space expected');
    }

    if (keyword !== keyword.toUpperCase()) {
      throw new Error('Keywords must be uppercase');
    }

    if (!ALL_KEYWORDS.includes(keyword)) {
      throw new Error(`Unrecognized keyword: ${keyword}`);
    }

    if (encounteredKeywordsMap.has(keyword)) {
      throw new Error(`Duplicate ${keyword} keyword found`);
    }
    encounteredKeywordsMap.set(keyword, i);

    switch (keyword) {
      case 'HTTP':
        if (value !== value.toUpperCase()) {
          throw new Error('HTTP method must be uppercase');
        }
        if (!HTTP_METHODS.includes(value)) {
          throw new Error(
            'Invalid HTTP method. Only GET and POST are supported',
          );
        }
        parsedRequest.method = value;
        break;

      case 'URL':
        parsedRequest.url = value;
        break;

      case 'HEADERS':
        if (!isValidJson(value)) {
          throw new Error('Invalid JSON format in HEADERS section');
        }
        parsedRequest.headers = JSON.parse(value);
        break;

      case 'QUERY':
        if (!isValidJson(value)) {
          throw new Error('Invalid JSON format in QUERY section');
        }
        parsedRequest.query = JSON.parse(value);
        break;

      case 'BODY':
        if (!isValidJson(value)) {
          throw new Error('Invalid JSON format in BODY section');
        }
        parsedRequest.body = JSON.parse(value);
        break;
    }
  }

  for (const requiredKeyword of REQUIRED_KEYWORDS) {
    if (!encounteredKeywordsMap.has(requiredKeyword)) {
      throw new Error(`Missing required ${requiredKeyword} keyword`);
    }
  }

  if (encounteredKeywordsMap.get('HTTP') !== 0) {
    throw new Error('HTTP keyword must be the first element');
  }
  if (encounteredKeywordsMap.get('URL') !== 1) {
    throw new Error('URL keyword must be the second element');
  }

  parsedRequest.fullUrl = parsedRequest.url;
  const queryString = Object.keys(parsedRequest.query)
    .map(key => {
      return `${encodeURIComponent(key)}=${encodeURIComponent(parsedRequest.query[key])}`;
    })
    .join('&');

  if (queryString) {
    parsedRequest.fullUrl += `?${queryString}`;
  }

  return parsedRequest;
}

module.exports = { parseReqline };
