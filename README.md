# TERECONET Academic Meeting Portal (TAMP v1.0) — Frontend

Light academic bluescale static web frontend for hosting TERECONET Symposiums & Miniconferences on GitHub Pages at **`https://meetings.tereconet.com`**.

## Quick Setup (2 Minutes)
1. Open **`js/config.js`** and replace `'PASTE_YOUR_GAS_WEB_APP_URL_HERE'` on line 10 with the `/exec` Web App URL deployed from **`TAMP-Backend`** (under `tereconet.management@gmail.com`).
2. Upload all files in this folder (`index.html`, `CNAME`, `.nojekyll`, `assets/`, `css/`, `js/`) to the `main` branch of your GitHub repository.
3. Enable **Settings -> Pages** (`Deploy from a branch` -> `main` / `/root`).
4. In your `tereconet.com` DNS Zone Editor, add a `CNAME` record:
   - **Host / Name:** `meetings`
   - **Target:** `<your-github-username>.github.io`
5. Tick **Enforce HTTPS** in GitHub Pages settings once DNS verifies.
