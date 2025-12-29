
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // 这行代码非常关键：它将 Vercel 提供的服务器端环境变量映射到前端 process.env 对象中
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
  },
  server: {
    port: 5173
  }
});
