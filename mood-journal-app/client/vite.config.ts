import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa"; // 쿠키 기반이므로 PWA 재활성화
// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    loadEnv(mode, ".").VITE_APP_TARGET !== "toss" && VitePWA({
      registerType: "prompt",
      manifest: {
        name: "Mood Journal",
        short_name: "MoodJournal",
        start_url: "/",
        display: "standalone",
        background_color: "#111827",
        theme_color: "#111827",
        icons: [{ src: "/vite.svg", sizes: "192x192", type: "image/svg+xml" }],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,ico}"],
        navigateFallback: "index.html",
        navigateFallbackDenylist: [/^\/api\//],
        skipWaiting: false,
        clientsClaim: false,
        runtimeCaching: [
          {
            urlPattern: ({ request }) =>
              ["script", "style", "image", "font"].includes(
                request.destination
              ),
            handler: "StaleWhileRevalidate",
            options: { cacheName: "static-assets" },
          },
          {
            urlPattern: ({ request }) => request.destination === "document",
            handler: "NetworkFirst",
            options: { cacheName: "html-docs" },
          },
          {
            urlPattern: /^https:\/\/ai-diary-server\.vercel\.app\/api\//,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-cache",
              networkTimeoutSeconds: 10,
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/localhost:5000\/api\//,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-cache-dev",
              networkTimeoutSeconds: 10,
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/choigod1023\.p-e\.kr\/api\//,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-cache-custom",
              networkTimeoutSeconds: 10,
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  server: {
    allowedHosts: [
      "mood-journal-app.vercel.app",
      "choigod1023.p-e.kr",
      "ai-diary-eight-drab.vercel.app",
      "ai-diary-server.vercel.app",
      "localhost:5173",
    ],
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
}));
