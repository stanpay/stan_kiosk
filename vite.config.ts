import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { visitJejuDevApiPlugin } from "./vite.visitjeju-plugin.ts";
import { kakaoMobilityDevApiPlugin } from "./vite.kakao-mobility-plugin.ts";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), visitJejuDevApiPlugin(), kakaoMobilityDevApiPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "./src"),
    },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      // data.go.kr CORS 우회 (개발 서버)
      "/api/data-go-kr": {
        target: "https://apis.data.go.kr",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/data-go-kr/, ""),
      },
      // 제주버스 BIS CORS 우회
      "/api/jeju-bus": {
        target: "http://busopen.jeju.go.kr",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api\/jeju-bus/, ""),
      },
    },
  },
  preview: {
    proxy: {
      "/api/data-go-kr": {
        target: "https://apis.data.go.kr",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/data-go-kr/, ""),
      },
      "/api/jeju-bus": {
        target: "http://busopen.jeju.go.kr",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api\/jeju-bus/, ""),
      },
    },
  },
});
