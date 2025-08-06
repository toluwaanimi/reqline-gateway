const { parseReqline } = require('../utils/parser');
const { executeHttpRequest } = require('../utils/requestExecutor');
const logger = require('../config/logger');
const { z } = require('zod');

const reqlineSchema = z.object({
  reqline: z.string().trim().min(1, 'Reqline statement cannot be empty.'),
});

exports.processReqline = async (req, res, next) => {
  const payload = req.body;

  logger.debug('Received API request payload for reqline processing.', {
    payload,
  });

  try {
    const validatedPayload = reqlineSchema.parse(payload);
    const reqline = validatedPayload.reqline;

    logger.debug('Reqline statement payload validated successfully.', {
      reqlineInput: reqline,
    });

    logger.debug('Attempting to parse reqline statement.');
    const parsedRequest = parseReqline(reqline);
    logger.info('Reqline statement parsed successfully.', {
      parsedRequestDetails: parsedRequest,
    });

    logger.debug('Attempting to execute external HTTP request.');
    const {
      responseData,
      duration,
      requestStartTimestamp,
      requestStopTimestamp,
    } = await executeHttpRequest(parsedRequest);
    logger.info('External HTTP request executed successfully.', {
      externalHttpStatus: responseData.status,
      durationMs: duration,
      externalApiUrl: parsedRequest.fullUrl,
    });

    const successResponse = {
      request: {
        query: parsedRequest.query,
        body: parsedRequest.body,
        headers: parsedRequest.headers,
        full_url: parsedRequest.fullUrl,
      },
      response: {
        http_status: responseData.status,
        duration: duration,
        request_start_timestamp: requestStartTimestamp,
        request_stop_timestamp: requestStopTimestamp,
        response_data: responseData.data,
      },
    };

    logger.debug('Sending success response to client.');
    return res.status(200).json(successResponse);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessage = error.errors
        .map(err => `${err.path.join('.')}: ${err.message}`)
        .join(', ');
      logger.warn('Request payload validation failed (ZodError).', {
        validationErrors: error.errors,
      });
      return res.status(400).json({
        error: true,
        message: `Invalid request payload: ${errorMessage}`,
      });
    }

    logger.error(
      'Error during reqline processing, propagating to error handler.',
      {
        errorMessage: error.message,
        payloadInput: payload,
        errorStack: error.stack,
      },
    );
    next(error);
  }
};
