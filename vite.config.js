import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// IMPORTANT: change `base` based on where the app will be hosted.
//   '/'              → root of a domain or subdomain, e.g. https://probability.math.yoursite.com/
//   '/probability/'  → subdirectory, e.g. https://yoursite.com/probability/
//
// Currently set up for a subdomain deploy (probability.math.yoursite.com).
export default defineConfig({
  plugins: [react()],
  base: "/",
});
