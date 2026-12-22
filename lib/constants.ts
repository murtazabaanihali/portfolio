export const EMAIL_RATE_LIMITS = {
    HOURLY: {
        limit: 4,
        windowSeconds: 60 * 60, // 1 hour (3600 seconds)
        description: "4 emails per hour",
    },
    DAILY: {
        limit: 10,
        windowSeconds: 24 * 60 * 60, // 1 day (86400 seconds)
        description: "10 emails per day",
    },
} as const;

// Blog Pagination & Cache Constants
export const BLOG_PAGE_SIZE = 11;
export const BLOG_SEARCH_DEBOUNCE_MS = 300; // 300ms debounce for client-side search
