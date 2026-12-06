# Portfolio media hosting

Portfolio media is served from `public/assets/portfolio` by default. To prepare
for an external host later, set `VITE_PORTFOLIO_MEDIA_BASE_URL` to the URL prefix
whose paths correspond to the media's category and filename, for example:

```env
VITE_PORTFOLIO_MEDIA_BASE_URL=https://media.example.com/portfolio
```

The site then appends each encoded relative path, such as
`motion-graphics/clip.mp4`, to that prefix. Leave the variable blank to keep
using local assets. This setting only changes generated media URLs; it does not
upload files, choose or activate a hosting provider, or enable billing. Since
Vite exposes `VITE_` variables in client output, use only a public URL here,
never a secret.

`media-manifest.json` records the relative path, exact byte size, and SHA-256
checksum for each original media file currently in `public/assets/portfolio`.
