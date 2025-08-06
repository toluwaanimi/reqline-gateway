const { executeHttpRequest } = require('../utils/requestExecutor');
const axios = require('axios');
const logger = require('../config/logger');

jest.mock('axios');
jest.mock('../config/logger');

describe('executeHttpRequest', () => {
  beforeEach(() => {
    axios.mockClear();
    logger.error.mockClear();
    logger.debug.mockClear();
    logger.info.mockClear();
    logger.warn.mockClear();
  });

  test('should successfully execute a GET request and return correct format', async () => {
    const mockParsedRequest = {
      method: 'GET',
      url: 'https://dummyjson.com/products/1',
      headers: { Accept: 'application/json' },
      query: {},
      body: {},
      fullUrl: 'https://dummyjson.com/products/1',
    };
    const mockAxiosResponse = {
      status: 200,
      data: { id: 1, title: 'iPhone 9' },
    };

    axios.mockResolvedValueOnce(mockAxiosResponse);

    const result = await executeHttpRequest(mockParsedRequest);

    expect(axios).toHaveBeenCalledWith({
      method: 'get',
      url: 'https://dummyjson.com/products/1',
      headers: { Accept: 'application/json' },
      data: {},
      validateStatus: expect.any(Function),
    });

    expect(result).toHaveProperty('responseData');
    expect(result.responseData).toEqual({
      status: 200,
      data: { id: 1, title: 'iPhone 9' },
    });
    expect(result).toHaveProperty('duration');
    expect(typeof result.duration).toBe('number');
    expect(result.duration).toBeGreaterThanOrEqual(0);
    expect(result).toHaveProperty('requestStartTimestamp');
    expect(result).toHaveProperty('requestStopTimestamp');
    expect(result.requestStopTimestamp).toBeGreaterThanOrEqual(
      result.requestStartTimestamp,
    );

    expect(logger.debug).toHaveBeenCalledWith(
      'Executing external HTTP request.',
      expect.any(Object),
    );
    expect(logger.debug).toHaveBeenCalledWith(
      'External HTTP request completed.',
      expect.any(Object),
    );
    expect(logger.error).not.toHaveBeenCalled();
  });

  test('should successfully execute a POST request with body', async () => {
    const mockParsedRequest = {
      method: 'POST',
      url: 'https://jsonplaceholder.typicode.com/posts',
      headers: { 'Content-Type': 'application/json' },
      query: {},
      body: { title: 'test', body: 'body', userId: 1 },
      fullUrl: 'https://jsonplaceholder.typicode.com/posts',
    };
    const mockAxiosResponse = {
      status: 201,
      data: { id: 101, title: 'test' },
    };

    axios.mockResolvedValueOnce(mockAxiosResponse);

    const result = await executeHttpRequest(mockParsedRequest);

    expect(axios).toHaveBeenCalledWith({
      method: 'post',
      url: 'https://jsonplaceholder.typicode.com/posts',
      headers: { 'Content-Type': 'application/json' },
      data: { title: 'test', body: 'body', userId: 1 },
      validateStatus: expect.any(Function),
    });
    expect(result.responseData).toEqual({
      status: 201,
      data: { id: 101, title: 'test' },
    });
    expect(logger.error).not.toHaveBeenCalled();
  });

  test('should handle network error and throw a relevant message', async () => {
    const mockParsedRequest = {
      method: 'GET',
      url: 'http://nonexistent-domain.invalid',
      headers: {},
      query: {},
      body: {},
      fullUrl: 'http://nonexistent-domain.invalid',
    };
    const mockAxiosError = new Error('Network Error');
    mockAxiosError.request = {};

    axios.mockRejectedValueOnce(mockAxiosError);

    await expect(executeHttpRequest(mockParsedRequest)).rejects.toThrow(
      'Failed to execute external HTTP request: Network Error',
    );
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('Failed to execute external HTTP request.'),
      expect.objectContaining({
        errorMessage: 'Network Error',
        requestUrl: 'http://nonexistent-domain.invalid',
      }),
    );
  });

  test('should handle API error (e.g., 404 status from external API)', async () => {
    const mockParsedRequest = {
      method: 'GET',
      url: 'https://dummyjson.com/nonexistent-path',
      headers: {},
      query: {},
      body: {},
      fullUrl: 'https://dummyjson.com/nonexistent-path',
    };
    const mockAxiosResponse = {
      status: 404,
      data: { message: 'Not Found' },
      statusText: 'Not Found',
    };

    axios.mockResolvedValueOnce(mockAxiosResponse);

    const result = await executeHttpRequest(mockParsedRequest);

    expect(result.responseData).toEqual({
      status: 404,
      data: { message: 'Not Found' },
    });
    expect(logger.error).not.toHaveBeenCalled();
  });
});
