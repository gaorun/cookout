---
"@ai-hero/cookout": minor
---

`COOKOUT_FRAME_ANCESTORS` lets a self-hosted board be embedded in a frame: set it to a space-separated list of exact origins, such as `https://hub.example.ts.net:5300`, and `cookout serve` sends `frame-ancestors` with them and no `X-Frame-Options`. Unset, nothing may frame the board, as before. A wildcard, bare scheme, path or keyword such as `'self'` stops `serve` with `frame_ancestors_invalid`.
