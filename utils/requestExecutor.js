const axios = require('axios');
const logger = require('../config/logger');

async function executeHttpRequest(parsedRequest) {
  const requestStartTimestamp = Date.now();
  let response;

  try {
    const axiosConfig = {
      method: parsedRequest.method.toLowerCase(),
      url: parsedRequest.fullUrl,
      headers: parsedRequest.headers,
      data: parsedRequest.body,
      validateStatus: () => true,
    };

    logger.debug('Executing external HTTP request.', {
      method: axiosConfig.method,
      url: axiosConfig.url,
      requestHeaders: axiosConfig.headers,
      requestBodyPreview: JSON.stringify(axiosConfig.data).substring(0, 200),
    });

    response = await axios(axiosConfig);

    const requestStopTimestamp = Date.now();
    const duration = requestStopTimestamp - requestStartTimestamp;

    logger.debug('External HTTP request completed.', {
      status: response.status,
      durationMs: duration,
      responseSize: JSON.stringify(response.data || '').length,
      responseHeaders: response.headers,
    });

    return {
      responseData: {
        status: response.status,
        data: response.data,
      },
      duration: duration,
      requestStartTimestamp: requestStartTimestamp,
      requestStopTimestamp: requestStopTimestamp,
    };
  } catch (error) {
    const requestStopTimestamp = Date.now();
    const duration = requestStopTimestamp - requestStartTimestamp;

    logger.error('Failed to execute external HTTP request.', {
      errorMessage: error.message,
      requestUrl: parsedRequest.fullUrl,
      requestMethod: parsedRequest.method,
      durationMs: duration,
      axiosErrorResponseStatus: error.response?.status,
      axiosErrorResponseData: error.response?.data,
      errorStack: error.stack,
    });

    throw new Error(
      `Failed to execute external HTTP request: ${error.message}`,
    );
  }
}

module.exports = { executeHttpRequest };
