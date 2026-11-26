# Canvas AI Studio — Mobile PWA preparation

This patch adds a web-app manifest, basic service-worker shell caching, registration, app icon and mobile viewport metadata. It does **not** convert Electron-native AI engines to Android or guarantee a production deployment.

## Phone-only deployment route (recommended)
1. Upload/extract this repository to a GitHub repository from a mobile browser (GitHub's web UI can upload files, but large ZIP/submodule workflows are cumbersome).
2. Connect the repository to a Node-compatible host such as Vercel. Choose Next.js defaults.
3. Configure required environment variables only after reviewing the project README and API routes. Never place secrets in client-side code or commit them.
4. Check the host build logs. The source includes workspace packages/submodules; if missing, initialize or upload their contents. A successful deployment cannot be presumed until the build completes.
5. Visit the deployed HTTPS URL in Android Chrome. Use menu → Add to Home screen / Install app.

## Limitations
- Electron/local inference, Wan2GP, downloaded binaries, desktop IPC, and local GPU features are not supported merely by this PWA patch.
- AI features that call API providers may work on web hosting if the server endpoints, environment and provider policies are configured correctly.
- The service worker caches a limited non-document shell and falls back to cached content; it is not full offline generation.
- Do not expose a LAN server or secrets publicly without authentication and appropriate security review.
