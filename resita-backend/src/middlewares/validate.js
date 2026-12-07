import ApiError from "../utils/ApiError.js";

const validate = (schema) => {
  return (req, res, next) => {
    const validationResult = schema.safeParse({
  body: req.body ?? {},
  query: req.query ?? {},
  params: req.params ?? {},
});

    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      return next(
        new ApiError(
          400,
          "Request validation failed",
          errors
        )
      );
    }

    // Use validated and sanitized data
    req.validated = validationResult.data;

    next();
  };
};

export default validate;