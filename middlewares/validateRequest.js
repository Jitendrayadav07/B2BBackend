const validateRequest = (schema, source = "body") => {
  return (req, res, next) => {
    let dataToValidate;

    if (source === "params") {
      dataToValidate = req.params;
    } else if (source === "query") {
      dataToValidate = req.query;
    } else {
      dataToValidate = req.body;
    }

    const { error } = schema.validate(dataToValidate, { abortEarly: false });
    if (error) {
      const errorDetails = error.details.map((detail) => detail.message);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        data: null,
        errors: {
          code: "VALIDATION_ERROR",
          details: errorDetails,
        },
      });
    }

    next();
  };
};

module.exports = validateRequest;
