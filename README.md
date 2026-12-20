# perkelelabs.com

Official website for **Perkele Labs** (`github.com/perkelelabs`).

Zero-framework, static HTML/CSS/JS site showcasing all 29 public Perkele Labs open-source projects (`pytty`, `lapmode`, `fling`, `agent-status`, `ledge`, `urlsesam`, `senselscope`, `agentleman`, `dosirak`, `linktuner`, `podium`, `petlauncher`, `harava`, `bestlinkd`, `gnome-freeze-watch`, `firefox-watchdoge`, `blinkpad`, `rektangel`, `leike`, `win-app-switcher`, `tiivis`, `gnome-focus-please`, `pingo`, `speed`, `open`, `sudo-finger`, `podman-dockerer`, `klaude-suomi`, and `smarterdns`) with progressive GitHub API sync for future public repositories.

## Local Preview

```bash
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080`.

## Deploying to GitHub Pages

1. Push this repository to `github.com/perkelelabs/perkelelabs.com` (or `github.com/perkelelabs/perkelelabs.github.io`).
2. In repository **Settings -> Pages**, set **Source** to **GitHub Actions** (the workflow in `.github/workflows/pages.yml` deploys automatically on push to `main`).
3. Configure DNS records for `perkelelabs.com` pointing to GitHub Pages:
   - `A` records for `@`:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - `AAAA` records for `@`:
     - `2606:50c0:8000::153`
     - `2606:50c0:8001::153`
     - `2606:50c0:8002::153`
     - `2606:50c0:8003::153`
   - `CNAME` record for `www`: `perkelelabs.github.io`
4. Enable **Enforce HTTPS** in GitHub Pages settings once DNS propagates.

## License

MIT
