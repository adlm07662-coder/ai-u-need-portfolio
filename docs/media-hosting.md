# Portfolio media hosting

The production build generates the portfolio image catalog from
`docs/media-manifest.json`. Each manifest path supplies the asset ID and
category, while its filename extension determines the media type. Video entries
are intentionally excluded from the generated catalog; the public video
showcase uses the approved YouTube embeds instead. Some historical video paths
remain in the manifest as metadata even though their local files are no longer
present. They are not emitted as media URLs or copied into the production site.
The homepage highlights the introduction video and selected approved clips;
the portfolio page presents all six approved YouTube videos. YouTube poster
images load lazily, and the embedded player is created only after a visitor
chooses to play a video.

Set `VITE_PORTFOLIO_MEDIA_BASE_URL` to the public ImageKit URL endpoint in the
production build:

```env
VITE_PORTFOLIO_MEDIA_BASE_URL=https://ik.imagekit.io/aiuneed
```

The site appends `portfolio/` and each encoded category-relative image path to
that endpoint. With this value set for a production build, Vite omits the
portfolio source directory from the Pages output while the build plugin keeps
all other public assets, including the profile photo, brand mark, and CV.
Leave the variable blank to copy local assets and use local image URLs for
development. This setting only changes generated media URLs; it does not
upload or delete files. Since Vite exposes `VITE_` variables in client output,
use only a public URL here, never a secret.

`media-manifest.json` records relative paths, byte sizes, and SHA-256 checksums.
The build uses image paths as catalog data; sizes and checksums are not used to
load media. The generated site also contains static entry files for the
portfolio, contact, and admin routes so direct visits and refreshes resolve
through GitHub Pages.
