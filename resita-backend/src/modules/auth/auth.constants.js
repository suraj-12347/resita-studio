export const AUTH_MESSAGES = Object.freeze({
  REFRESH_SUCCESS: "Access token refreshed successfully",
  LOGOUT_SUCCESS: "Logged out successfully",
  LOGOUT_ALL_SUCCESS: "Logged out from all devices successfully",
  USER_FETCH_SUCCESS: "Authenticated user fetched successfully",
});

export const SESSION_REVOKE_REASONS = Object.freeze({
  LOGOUT: "logout",
  SECURITY: "security",
  OTHER: "other",
});

export const REFRESH_TOKEN_REGEX = /^[a-f0-9]{128}$/i;