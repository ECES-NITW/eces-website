declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    ORGANIZER_ORIGIN?: string;
    ORGANIZER_RATE_LIMIT?: RateLimit;
    RECRUITMENT_ORIGIN?: string;
    RECRUITMENT_GOOGLE_CLIENT_ID?: string;
    RECRUITMENT_GOOGLE_CLIENT_SECRET?: string;
    RECRUITMENT_GOOGLE_HOSTED_DOMAIN?: string;
    RECRUITMENT_COOKIE_KEY?: string;
    RECRUITMENT_PREVIEW_TEST_ACCOUNTS?: string;
  }
}
