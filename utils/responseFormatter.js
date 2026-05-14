// utils/responseFormatter.js

/**
 * Success response structure
 * @param {string} message - Success message
 * @param {*} data - Response data (optional)
 * @returns {Object} Standardized success response
 */
function successResponse(message, data = null) {
  return {
    success: true,
    message,
    data,
    errors: null,
  };
}

/**
 * Error response structure
 * @param {string} message - Error message
 * @param {string} errorCode - Error code for client handling
 * @param {string} details - Additional error details (optional)
 * @returns {Object} Standardized error response
 */
function errorResponse(message, errorCode = "UNKNOWN_ERROR", details = "") {
  return {
    success: false,
    message,
    data: null,
    errors: {
      code: errorCode,
      details,
    },
  };
}

/**
 * Response class for consistent API responses (class-based approach)
 */
class Response {
  static sendResponse(success, data, message, statusCode = 200, errors = null) {
    return {
      success,
      message,
      data,
      errors,
    };
  }

  static success(message, data = null) {
    return successResponse(message, data);
  }

  static error(message, errorCode = "UNKNOWN_ERROR", details = "") {
    return errorResponse(message, errorCode, details);
  }
}

module.exports = {
  successResponse,
  errorResponse,
  Response,
};
