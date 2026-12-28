const tokenService = require("../services/token.service");
const User = require("../models/User");
const cacheService = require("../services/cache.service");
const CACHE_KEYS = require("../utils/cacheKeys");
const asyncHandler = require("../utils/asyncHandler");
const {
  AuthenticationError,
  AuthorizationError,
  TokenExpiredError,
  InvalidTokenError,
} = require("../utils/errors");

/**
 * Protect routes - Authentication Guard.
 * Throws typed errors that the central error handler renders consistently.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    throw new AuthenticationError("Authorization token is required.");
  }

  try {
    // Verify Access Token (throws jwt errors on failure)
    const decoded = tokenService.verifyAccessToken(token);

    // Get user from Redis cache first to avoid repeating MongoDB Atlas queries
    const authKey = CACHE_KEYS.userAuth(decoded.userId);
    let user = await cacheService.get(authKey);

    if (!user) {
      const dbUser = await User.findById(decoded.userId).lean();
      if (!dbUser) {
        throw new AuthenticationError("The user belonging to this token no longer exists.");
      }
      user = {
        _id: dbUser._id.toString(),
        name: dbUser.name,
        email: dbUser.email,
        phone: dbUser.phone,
        role: dbUser.role,
        isEmailVerified: dbUser.isEmailVerified,
        isPhoneVerified: dbUser.isPhoneVerified,
        lockUntil: dbUser.lockUntil,
        createdAt: dbUser.createdAt,
      };
      await cacheService.set(authKey, user, 300); // 5 minutes TTL
    }

    // Check if account is locked
    const isLocked = user.lockUntil && new Date(user.lockUntil).getTime() > Date.now();
    if (isLocked) {
      throw new AuthorizationError("This account is locked. Please try again later.");
    }

    // Attach user payload to request
    req.user = {
      userId: user._id,
      role: user.role,
      email: user.email,
      phone: user.phone,
      name: user.name,
    };

    // Attach user document if needed
    req.userDocument = user;

    next();
  } catch (error) {
    // Re-throw our own typed errors untouched.
    if (error.isOperational) throw error;
    // Map raw JWT verification failures to typed auth errors.
    if (error.name === "TokenExpiredError") {
      throw new TokenExpiredError("Session expired. Please login again.");
    }
    throw new InvalidTokenError("Invalid authentication token.");
  }
});

/**
 * Role authorization guard.
 * @param {...string} roles
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AuthorizationError(
        `Access denied. This action requires one of the following roles: ${roles.join(", ")}.`
      );
    }
    next();
  };
};

module.exports = {
  protect,
  requireRole,
};
