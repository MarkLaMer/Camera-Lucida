# Camera Lucida

Camera Lucida is a focused drawing and tracing tool for iPhone. It shows the rear camera and lets you place a reference photo over the live view.

The reference photo can be moved, pinched to zoom, changed to grayscale, and faded with the opacity control. The app has no accounts, social features, editor, or gallery.

## Build the offline app

Install the dependencies once.

```powershell
npm install
```

Create the deployable web app.

```powershell
npm run build:web
```

The completed app will be in the `dist` folder. The build includes the service worker and all files needed to run offline.

## Put it online for free

The app needs an HTTPS address once so iPhone can grant camera access and install it. Cloudflare Pages can host these static files on its free plan.

1. Create or sign in to a free Cloudflare account.
2. Open **Workers & Pages**.
3. Choose **Create application**, then **Get started**, then **Drag and drop your files**.
4. Enter `camera-lucida` as the project name.
5. Drag the entire `dist` folder into the upload area and deploy it.
6. Open the new `pages.dev` address on the iPhone in Safari.

## Install it on the iPhone

1. In Safari, tap the Share button.
2. Tap **Add to Home Screen**.
3. Keep the name **Camera Lucida**, then tap **Add**.
4. Open the new Home Screen icon while online once and allow camera access.
5. Close the app, turn on Airplane Mode, and open it again to confirm the offline copy is ready.

After that check succeeds, Camera Lucida opens from its icon without Expo Go and works without Wi-Fi or cellular service. The reference photo still comes from the iPhone Photos library.

## Development checks

```powershell
npx tsc --noEmit
npm run lint
npm run build:web
```
