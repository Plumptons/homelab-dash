# Homelab Hub

A single index page for the media and book stack. It lists every service from the compose file and links to the ones that have a web UI.

The hub itself listens on **port 80**, so you can open `http://<this-machine>` and jump to SABnzbd, qBittorrent, Prowlarr, Sonarr, Jellyfin, Bindery, and the rest.

## What it shows

| Service | Port | Role |
| --- | --- | --- |
| SABnzbd | 8080 | Usenet downloader |
| qBittorrent | 8081 | Torrent client |
| FlareSolverr | 8191 | Cloudflare challenge proxy |
| Prowlarr | 9696 | Indexer manager |
| Jackett | 9117 | Torrent indexer proxy |
| Sonarr | 8989 | TV manager |
| Radarr | 7878 | Movie manager |
| Jellyfin | 8096 / 8920 | Media server |
| Seerr | 5055 | Request portal |
| Storyteller | 8886 | Ebook and audiobook reader |
| Bindery | 8788 | Book library manager |
| AZW3 to EPUB | — | Conversion and sync worker |
| Configarr | — | Arr config worker |

Links use the hostname or IP of the page you opened. If you browse to `http://192.168.1.20`, Sonarr opens at `http://192.168.1.20:8989`. You can override that host on the page if the hub is reached through a different name.

AZW3 to EPUB and Configarr stay on the list so the stack is complete. They have no web UI.

## Run with Docker

From this folder, on the same machine as the other containers:

```bash
docker compose up -d --build
```

Then open [http://localhost](http://localhost).

To keep the hub in the existing stack compose file, copy the `hub` service from `compose.hub.yml` into that file and rebuild.

Port 80 must be free on the host. If something else already uses it, change the left-hand side of `"80:3000"` to another port.

## Run locally

```bash
npm install
npm run dev
```

The dev server listens on [http://127.0.0.1:3847](http://127.0.0.1:3847).

```bash
npm run build
npm start
```

## Search

Type a name, port, or category. Press `/` to focus the search box.
