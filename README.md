
# XR Nexus - 终极现实应用目录 (Bilingual)

XR Nexus 是一个汇集了全球主流 VR/MR/AR 应用的精品导航网站。支持中英双语切换，并集成 Google Gemini AI 为应用提供深度的专家见解。

## ✨ 功能特点

- **双语支持**：一键切换中文/英文界面。
- **智能筛选**：按平台（Meta Quest, VisionOS, SteamVR 等）、应用类型及显示模式进行分类。
- **AI 增强**：利用 Google Gemini API 实时分析应用趋势和社区评价。
- **响应式设计**：完美适配 PC 和移动端。
- **科技感 UI**：基于现代玻璃拟态（Glassmorphism）和霓虹发光视觉风格。

## 🚀 快速启动

### 本地开发

1. **安装依赖**:
   ```bash
   npm install
   ```

2. **配置环境变量**:
   在环境或 Vercel 后台设置 `API_KEY` (Google Gemini API)。

3. **启动预览**:
   ```bash
   npm run dev
   ```

### 生产构建

```bash
npm run build
```

## 🛠️ 技术栈

- **Core**: React 19 + TypeScript
- **Styling**: Tailwind CSS
- **Bundler**: Vite
- **AI**: @google/genai (Gemini 3 Flash)
- **Deployment**: Vercel / GitHub Pages

## 📄 开源协议

MIT License
