const request = require('supertest');
const app = require('../server');
const axios = require('axios');
const logger = require('../config/logger');

jest.mock('axios');
jest.mock('../config/logger');

describe('POST / (Reqline API Endpoint)', () => {
  let server;

  beforeAll(done => {
    server = app.listen(0, () => {
      const port = server.address().port;
      process.env.PORT = port;
      done();
    });
  });

  afterAll(done => {
    server.close(done);
  });

  beforeEach(() => {
    axios.mockClear();
    logger.error.mockClear();
    logger.debug.mockClear();
    logger.info.mockClear();
    logger.warn.mockClear();
    logger.http.mockClear();
  });

  test('should return 200 and parsed data for a valid GET request with query', async () => {
    const reqline =
      'HTTP GET | URL https://dummyjson.com/quotes/3 | QUERY {"refid": 1920933}';
    const mockExternalApiResponse = {
      status: 200,
      data: {
        id: 3,
        quote: 'Thinking is the capital...',
        author: 'Abdul Kalam',
      },
    };
    axios.mockResolvedValueOnce(mockExternalApiResponse);

    const res = await request(app)
      .post('/')
      .send({ reqline })
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body.request).toEqual({
      query: { refid: 1920933 },
      body: {},
      headers: {},
      full_url: 'https://dummyjson.com/quotes/3?refid=1920933',
    });
    expect(res.body.response.http_status).toBe(200);
    expect(typeof res.body.response.duration).toBe('number');
    expect(res.body.response.duration).toBeGreaterThanOrEqual(0);
    expect(typeof res.body.response.request_start_timestamp).toBe('number');
    expect(typeof res.body.response.request_stop_timestamp).toBe('number');
    expect(res.body.response.request_stop_timestamp).toBeGreaterThanOrEqual(
      res.body.response.request_start_timestamp,
    );
    expect(res.body.response.response_data).toEqual(
      mockExternalApiResponse.data,
    );

    expect(axios).toHaveBeenCalledTimes(1);
    expect(axios).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'get',
        url: 'https://dummyjson.com/quotes/3?refid=1920933',
      }),
    );

    expect(logger.http).toHaveBeenCalledTimes(1);
    expect(logger.debug).toHaveBeenCalledTimes(7); // Corrected expected count
    expect(logger.info).toHaveBeenCalledTimes(2);
    expect(logger.error).not.toHaveBeenCalled();
  });

  test('should return 200 for a valid POST request with body and headers', async () => {
    const reqline =
      'HTTP POST | URL https://jsonplaceholder.typicode.com/posts | HEADERS {"Content-Type": "application/json"} | BODY {"title": "foo", "userId": 1}';
    const mockExternalApiResponse = {
      status: 201,
      data: { id: 101, title: 'foo', userId: 1 },
    };
    axios.mockResolvedValueOnce(mockExternalApiResponse);

    const res = await request(app).post('/').send({ reqline }).expect(200);

    expect(res.body.request.query).toEqual({});
    expect(res.body.request.body).toEqual({ title: 'foo', userId: 1 });
    expect(res.body.request.headers).toEqual({
      'Content-Type': 'application/json',
    });
    expect(res.body.request.full_url).toBe(
      'https://jsonplaceholder.typicode.com/posts',
    );

    expect(res.body.response.http_status).toBe(201);
    expect(res.body.response.response_data).toEqual(
      mockExternalApiResponse.data,
    );
    expect(axios).toHaveBeenCalledTimes(1);
    expect(axios).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'post',
        url: 'https://jsonplaceholder.typicode.com/posts',
      }),
    );
    expect(logger.error).not.toHaveBeenCalled();
  });

  test('should return 400 and specific error message for unsupported HTTP method (e.g., PUT)', async () => {
    const reqline = 'HTTP PUT | URL https://example.com/item/1';
    const res = await request(app).post('/').send({ reqline }).expect(400);

    expect(res.body).toEqual({
      error: true,
      message: 'Invalid HTTP method. Only GET and POST are supported',
    });
    expect(axios).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledWith(
      'Error during reqline processing, propagating to error handler.',
      expect.objectContaining({
        errorMessage: 'Invalid HTTP method. Only GET and POST are supported',
      }),
    );
  });

  test('should return 400 and specific error message for missing HTTP keyword', async () => {
    const reqline = 'URL https://dummyjson.com/quotes/3';
    const res = await request(app).post('/').send({ reqline }).expect(400);

    expect(res.body).toEqual({
      error: true,
      message: 'Missing required HTTP keyword',
    });
    expect(axios).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledWith(
      'Error during reqline processing, propagating to error handler.',
      expect.objectContaining({
        errorMessage: 'Missing required HTTP keyword',
      }),
    );
  });

  test('should return 400 and specific error message for invalid JSON in HEADERS', async () => {
    const reqline =
      'HTTP GET | URL https://example.com | HEADERS {"Content-Type": "application/json"';
    const res = await request(app).post('/').send({ reqline }).expect(400);

    expect(res.body).toEqual({
      error: true,
      message: 'Invalid JSON format in HEADERS section',
    });
    expect(axios).not.toHaveBeenCalled();
  });

  test('should return 400 and specific error message for invalid spacing around pipe', async () => {
    const reqline = 'HTTP GET| URL https://example.com';
    const res = await request(app).post('/').send({ reqline }).expect(400);

    expect(res.body).toEqual({
      error: true,
      message: 'Invalid spacing around pipe delimiter',
    });
    expect(axios).not.toHaveBeenCalled();
  });

  test('should return 400 and Zod error message for empty reqline statement in body', async () => {
    const res = await request(app).post('/').send({ reqline: '' }).expect(400);

    expect(res.body).toEqual({
      error: true,
      message:
        'Invalid request payload: reqline: Reqline statement cannot be empty.',
    });
    expect(axios).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledWith(
      'Request payload validation failed (ZodError).',
      expect.objectContaining({
        validationErrors: expect.arrayContaining([
          expect.objectContaining({
            code: 'too_small',
            path: ['reqline'],
            message: 'Reqline statement cannot be empty.',
          }),
        ]),
      }),
    );
  });

  test('should return 400 and Zod error message for missing reqline property in body', async () => {
    const res = await request(app)
      .post('/')
      .send({ otherProp: 'value' })
      .expect(400);

    expect(res.body.error).toBe(true);
    expect(res.body.message).toContain(
      'Invalid request payload: reqline: Required',
    );
    expect(axios).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledWith(
      'Request payload validation failed (ZodError).',
      expect.objectContaining({
        validationErrors: expect.arrayContaining([
          expect.objectContaining({
            code: 'invalid_type',
            path: ['reqline'],
            message: 'Required',
          }),
        ]),
      }),
    );
  });

  test('should return 400 and Zod error message for reqline not being a string', async () => {
    const res = await request(app).post('/').send({ reqline: 123 }).expect(400);

    expect(res.body.error).toBe(true);
    expect(res.body.message).toContain(
      'Invalid request payload: reqline: Expected string, received number',
    );
    expect(axios).not.toHaveBeenCalled();
  });

  test('should return 400 for reqline with keyword lowercase', async () => {
    const reqline = 'Http GET | URL https://example.com';
    const res = await request(app).post('/').send({ reqline }).expect(400);

    expect(res.body).toEqual({
      error: true,
      message: 'Keywords must be uppercase',
    });
    expect(axios).not.toHaveBeenCalled();
  });

  test('should return 400 for method not uppercase', async () => {
    const reqline = 'HTTP get | URL https://example.com';
    const res = await request(app).post('/').send({ reqline }).expect(400);

    expect(res.body).toEqual({
      error: true,
      message: 'HTTP method must be uppercase',
    });
    expect(axios).not.toHaveBeenCalled();
  });

  test('should return 400 and generic error message if external API call fails (network error)', async () => {
    const reqline = 'HTTP GET | URL http://nonexistent-domain.invalid';
    axios.mockRejectedValueOnce(new Error('Network Error'));

    const res = await request(app).post('/').send({ reqline }).expect(400);

    expect(res.body.error).toBe(true);
    expect(res.body.message).toContain(
      'Failed to execute external HTTP request: Network Error',
    );
    expect(axios).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith(
      'Error during reqline processing, propagating to error handler.',
      expect.objectContaining({
        errorMessage: expect.stringContaining(
          'Failed to execute external HTTP request: Network Error',
        ),
      }),
    );
  });

  test('should return 400 and generic error message if external API call fails (timeout)', async () => {
    const reqline = 'HTTP GET | URL https://timeout.service.com';
    const timeoutError = new Error('timeout of 5000ms exceeded');
    timeoutError.code = 'ECONNABORTED';
    axios.mockRejectedValueOnce(timeoutError);

    const res = await request(app).post('/').send({ reqline }).expect(400);

    expect(res.body.error).toBe(true);
    expect(res.body.message).toContain(
      'Failed to execute external HTTP request: timeout of 5000ms exceeded',
    );
    expect(axios).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalled();
  });
});

describe('404 Not Found Handler', () => {
  let server;

  beforeAll(done => {
    server = app.listen(0, () => {
      done();
    });
  });

  afterAll(done => {
    server.close(done);
  });

  beforeEach(() => {
    logger.warn.mockClear();
    logger.http.mockClear();
  });

  test('should return 404 for an undefined route', async () => {
    const res = await request(app)
      .get('/non-existent-route')
      .expect('Content-Type', /json/)
      .expect(404);

    expect(res.body).toEqual({
      error: true,
      message: 'Endpoint not found: GET /non-existent-route',
    });
    expect(logger.warn).toHaveBeenCalledWith(
      '404 Not Found: GET /non-existent-route',
      expect.any(Object),
    );
    expect(logger.http).toHaveBeenCalledWith(
      'Incoming Request: GET /non-existent-route',
      expect.any(Object),
    );
  });
});
