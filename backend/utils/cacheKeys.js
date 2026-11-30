const crypto = require("crypto");

/**
 * Deterministic hash of an object / query parameters for predictable cache keys
 */
const hashObject = (obj) => {
  if (!obj || typeof obj !== "object") return "default";
  const sortedKeys = Object.keys(obj).sort();
  const normalized = {};
  for (const k of sortedKeys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") {
      normalized[k] = obj[k];
    }
  }
  return crypto.createHash("md5").update(JSON.stringify(normalized)).digest("hex").slice(0, 16);
};

const CACHE_KEYS = {
  // User Authentication Context in `protect` guard
  userAuth: (userId) => `user:auth:${userId}`,

  // User Profile
  userProfile: (userId) => `user:profile:${userId}`,

  // User Resumes
  userResumes: (userId) => `user:resumes:${userId}`,
  userActiveResume: (userId) => `user:active-resume:${userId}`,

  // User Applications Pipeline
  userApplications: (userId) => `user:applications:${userId}`,

  // Dashboard Analytics
  dashboardAnalytics: (userId) => `dashboard:analytics:${userId}`,

  // User Notifications
  userNotifications: (userId) => `user:notifications:${userId}`,

  // Job Postings & Search
  jobDetail: (jobId) => `jobs:detail:${jobId}`,
  jobSearch: (filters, userId) => `jobs:search:${userId}:${hashObject(filters)}`,
  jobsList: (filters, page, limit) => `jobs:list:${page}:${limit}:${hashObject(filters)}`,
  jobsCurated: (type, page, limit) => `jobs:curated:${type}:${page}:${limit}`,

  // AI Matches & Analysis
  aiMatch: (userId, resumeVersion, jobId) => `match:${userId}:${resumeVersion}:${jobId}`,
  aiAnalysis: (userId, resumeVersion, jobId) => `ai:analysis:${userId}:${resumeVersion}:${jobId}`,

  // Patterns for bulk invalidation
  patterns: {
    allJobs: "jobs:*",
    jobSearches: "jobs:search:*",
    jobLists: "jobs:list:*",
    jobCurated: "jobs:curated:*",
    userMatches: (userId) => `match:${userId}:*`,
    userAnalyses: (userId) => `ai:analysis:${userId}:*`,
  },

  // Helper
  hashObject,
};

module.exports = CACHE_KEYS;
