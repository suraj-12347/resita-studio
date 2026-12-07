import ApiError from "../utils/ApiError.js";

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.auth) {
      return next(
        new ApiError(401, "Authentication required")
      );
    }

    if (!allowedRoles.includes(req.auth.role)) {
      return next(
        new ApiError(403, "You do not have permission to access this resource")
      );
    }

    next();
  };
};

export default authorize;