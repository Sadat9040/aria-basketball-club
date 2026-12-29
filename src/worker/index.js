// Keep the legacy source path aligned with the active Cloudflare Worker.
// wrangler.jsonc points to ../../worker.js via the repository root entrypoint.
export { default } from "../../worker.js";
