/** Server-side configuration passed to the API handlers in `src/server/`. Never import in browser code. */
export function getServerEnvironment() {
  return {
    SUPABASE_URL: process.env.SUPABASE_URL || '',
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || '',
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    SMTP_HOST: process.env.SMTP_HOST || '',
    SMTP_PORT: process.env.SMTP_PORT || '',
    SMTP_USER: process.env.SMTP_USER || '',
    SMTP_PASSWORD: process.env.SMTP_PASSWORD || '',
    PUBLIC_SITE_URL: process.env.PUBLIC_SITE_URL || '',
    AUTH_OAUTH_PROVIDERS: process.env.AUTH_OAUTH_PROVIDERS || '',
    TURNSTILE_SITE_KEY: process.env.TURNSTILE_SITE_KEY || '',
  };
}
