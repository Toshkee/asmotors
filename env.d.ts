// Secrets the Worker reads (set on Cloudflare with `npx wrangler secret put`, locally from .dev.vars).
// Declared here because cloudflare-env.d.ts only lists them when a .dev.vars file exists,
// which isn't the case on Cloudflare's build machines.
interface CloudflareEnv {
  ADMIN_PASSWORD: string;
  AUTH_SECRET: string;
}
