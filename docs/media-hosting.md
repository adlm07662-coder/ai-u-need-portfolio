# Portfolio media hosting

The production build generates the portfolio catalog from
`docs/media-manifest.json`; it does not need the original media files in the
GitHub Actions checkout. Each manifest path supplies the local asset ID and
category, while its filename extension determines the media type. Keep the
manifest synchronized with the original files when adding, removing, or
renaming media.

Set `VITE_PORTFOLIO_MEDIA_BASE_URL` to the public ImageKit URL endpoint in the
production build:

```env
VITE_PORTFOLIO_MEDIA_BASE_URL=https://ik.imagekit.io/aiuneed
```

The site appends `portfolio/` and each encoded category-relative path, such as
`portfolio/motion-graphics/clip.mp4`, to that endpoint. Leave the variable blank
to generate local asset URLs for development. This setting only changes
generated media URLs; it does not upload files. Since Vite exposes `VITE_`
variables in client output, use only a public URL here, never a secret.

`media-manifest.json` records the relative path, exact byte size, and SHA-256
checksum for each original media file. The build uses its paths as catalog data;
the sizes and checksums document the original files and are not used to load
media.
