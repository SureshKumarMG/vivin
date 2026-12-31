import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "vivin-store",
		compatibilityDate: "2026-12-31",
		entrypoint: "./workers/app.ts",
		assets: {
			notFoundHandling: "404-page",
		},
	},
});
