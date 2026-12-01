import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Step 2: the site is still fully static (cars come from lib/cars.ts), so the
// pre-rendered pages are served straight from static assets. Once cars live in
// the database (step 3) this becomes an R2 cache that the admin can refresh.
// Cache interception stays off: it doesn't work with partial prerendering.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
