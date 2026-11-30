import path from 'node:path'
import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// geolocation/getUserMedia는 보안 컨텍스트(HTTPS 또는 localhost)에서만 동작한다.
// 기본: HTTP — PC의 http://localhost 는 보안 컨텍스트라 그대로 동작.
// 폰에서 IP로 접속할 땐 `npm run dev:https`(자체서명) 또는 터널(cloudflared) 사용.
const useHttps = process.env.DEV_HTTPS === '1'

export default defineConfig(({ mode }) => {
  // /api 프록시 대상. 배포된 BE에 붙으려면 .env.local 에 API_PROXY_TARGET=https://35.212.204.85.sslip.io
  const apiTarget = loadEnv(mode, process.cwd(), '').API_PROXY_TARGET || 'http://127.0.0.1:8000'
  return {
    plugins: [react(), ...(useHttps ? [basicSsl()] : [])],
    resolve: {
      alias: { '@shared': path.resolve(__dirname, './shared') },
    },
    server: {
      host: true, // 같은 Wi-Fi의 폰에서 접속
      allowedHosts: ['.trycloudflare.com', '.ngrok-free.app'],
      // 목데이터 대신 실제 BE를 쓸 때(VITE_USE_MOCK=false)만 사용. FE·BE 같은 오리진 → CORS 불필요
      proxy: { '/api': { target: apiTarget, changeOrigin: true } },
    },
  }
})
