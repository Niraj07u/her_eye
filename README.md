# ChromASCII

An animated, colour-preserving ASCII video player. The live site is a dependency-free static web app, so it can be hosted on Vercel without a server or build step.

## Project structure

```
├── public/                # Files served by Vercel
│   ├── index.html         # Vercel entry page
│   ├── app.js             # Browser-based ASCII renderer
│   ├── styles.css         # Page styling
│   └── assets/eye.mp4     # Source animation
├── python/                # Original desktop Pygame versions
└── vercel.json            # Static-hosting configuration
```

## Deploy to Vercel

Import this repository and leave the **Root Directory** empty (the repository root). Select **Other** as the framework preset and leave the Build and Output Directory fields empty. Vercel will serve `index.html` automatically.

## Run locally

Serve the `public` directory locally:

```powershell
py -m http.server --directory public 8000
```

Then visit `http://localhost:8000`.

## Desktop version

The original Python/Pygame scripts remain in `python/`. They are desktop applications and are not part of the Vercel deployment:

```powershell
python -m pip install opencv-python pygame
python python/colour_eye.py
```
