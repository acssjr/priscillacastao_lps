import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": import.meta.dirname } },
  test: {
    environment: "jsdom",
    // Not a real number: the area code 00 does not exist.
    env: { NEXT_PUBLIC_WHATSAPP_PHONE: "5500900000000" },
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    css: true,
    exclude: ["e2e/**", "node_modules/**", ".next*/**", ".impeccable/**", ".worktrees/**", ".artifacts/**"],
  },
});
