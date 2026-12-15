---
"@ai-hero/cookout": minor
---

Every board command is now under `cookout board`, with no aliases for the old names: `cookout serve` is `cookout board start`, and `cookout admin setup-link` and `cookout admin login-link` are `cookout board setup-link` and `cookout board login-link`. Update any script, unit or Dockerfile that runs the old names. New: `cookout board install` runs the board as a user service (systemd with linger, or launchd) from the npm package, with `--port`, `--public-url` and `--track`, refusing with `npm_folder_unwritable` when npm's global folder isn't yours, and printing the Caddy lines for HTTPS; `cookout board uninstall` removes the service and keeps the data.
