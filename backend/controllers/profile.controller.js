const Profile = require("../models/Profile");
const cacheService = require("../services/cache.service");
const CACHE_KEYS = require("../utils/cacheKeys");
const { sendSuccess } = require("../utils/response");
const asyncHandler = require("../utils/asyncHandler");
const logger = require("../config/logger");

const PROFILE_CACHE_TTL = 900; // 15 minutes

class ProfileController {
  /**
   * Get User Profile (Onboarding settings)
   */
  getProfile = asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const cacheKey = CACHE_KEYS.userProfile(userId);

    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return sendSuccess(res, "Profile retrieved successfully", cached);
    }

    const profile = await Profile.findOne({ userId }).lean();

    // A missing profile is a valid onboarding state (not a 404); the frontend
    // relies on this 200 + { profile: null } to route new users to onboarding.
    if (!profile) {
      return sendSuccess(res, "Profile not found", { profile: null, isCompleted: false });
    }

    const responsePayload = {
      profile,
      isCompleted: profile.isCompleted,
    };

    await cacheService.set(cacheKey, responsePayload, PROFILE_CACHE_TTL);

    return sendSuccess(res, "Profile retrieved successfully", responsePayload);
  });

  /**
   * Create or Update User Profile (Onboarding wizard submission)
   */
  saveProfile = asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const profileData = req.body;

    // Upsert profile in MongoDB Atlas
    const profile = await Profile.findOneAndUpdate(
      { userId },
      {
        ...profileData,
        userId,
        isCompleted: true,
      },
      { new: true, upsert: true, runValidators: true }
    );

    // Invalidate profile cache and user-specific match caches
    await cacheService.del(CACHE_KEYS.userProfile(userId));
    await cacheService.delPattern(CACHE_KEYS.patterns.userMatches(userId));
    await cacheService.delPattern(CACHE_KEYS.patterns.userAnalyses(userId));
    await cacheService.delPattern(`jobs:search:${userId}:*`);

    logger.info(`Profile Controller: Onboarding profile saved for user ${userId}. Invalidation triggered.`);

    return sendSuccess(res, "Profile onboarding completed successfully", { profile });
  });
}

module.exports = new ProfileController();
