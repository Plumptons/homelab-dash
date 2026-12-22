export type ServiceCategory =
  | "Downloaders"
  | "Indexers"
  | "Media managers"
  | "Media server"
  | "Books"
  | "Workers";

export type ServiceLink = {
  label: string;
  port: number;
  protocol?: "http" | "https";
};

export type Service = {
  id: string;
  name: string;
  summary: string;
  category: ServiceCategory;
  container: string;
  links: ServiceLink[];
  notes?: string;
};

export const CATEGORY_ORDER: ServiceCategory[] = [
  "Downloaders",
  "Indexers",
  "Media managers",
  "Media server",
  "Books",
  "Workers",
];

export const SERVICES: Service[] = [
  {
    id: "sabnzbd",
    name: "SABnzbd",
    summary: "Usenet downloader for NZB jobs from Sonarr, Radarr, and Bindery.",
    category: "Downloaders",
    container: "sabnzbd",
    links: [{ label: "Open", port: 8080 }],
  },
  {
    id: "qbittorrent",
    name: "qBittorrent",
    summary: "Torrent client. Web UI is on 8081; peer traffic uses 6881.",
    category: "Downloaders",
    container: "qbittorrent",
    links: [{ label: "Open", port: 8081 }],
  },
  {
    id: "flaresolverr",
    name: "FlareSolverr",
    summary: "Proxy that solves Cloudflare challenges for indexer requests.",
    category: "Indexers",
    container: "flaresolverr",
    links: [{ label: "Open", port: 8191 }],
  },
  {
    id: "prowlarr",
    name: "Prowlarr",
    summary: "Indexer manager that syncs sources to Sonarr, Radarr, and Bindery.",
    category: "Indexers",
    container: "prowlarr",
    links: [{ label: "Open", port: 9696 }],
  },
  {
    id: "jackett",
    name: "Jackett",
    summary: "Torrent indexer proxy for trackers that Prowlarr does not cover.",
    category: "Indexers",
    container: "jackett",
    links: [{ label: "Open", port: 9117 }],
  },
  {
    id: "sonarr",
    name: "Sonarr",
    summary: "TV library manager. Watches series, grabs episodes, and imports them.",
    category: "Media managers",
    container: "sonarr",
    links: [{ label: "Open", port: 8989 }],
  },
  {
    id: "radarr",
    name: "Radarr",
    summary: "Movie library manager. Watches films, grabs releases, and imports them.",
    category: "Media managers",
    container: "radarr",
    links: [{ label: "Open", port: 7878 }],
  },
  {
    id: "jellyfin",
    name: "Jellyfin",
    summary: "Media server for movies, shows, and books, with NVIDIA transcoding.",
    category: "Media server",
    container: "jellyfin",
    links: [
      { label: "Open", port: 8096 },
      { label: "HTTPS", port: 8920, protocol: "https" },
    ],
  },
  {
    id: "seerr",
    name: "Seerr",
    summary: "Request portal for movies and shows, wired to Jellyfin and the Arrs.",
    category: "Media server",
    container: "seerr",
    links: [{ label: "Open", port: 5055 }],
  },
  {
    id: "storyteller",
    name: "Storyteller",
    summary: "Ebook and audiobook reader, including the web reader and read-aloud.",
    category: "Books",
    container: "storyteller",
    links: [{ label: "Open", port: 8886 }],
  },
  {
    id: "bindery",
    name: "Bindery",
    summary: "Book library manager. Tracks titles, downloads, and imports into /media/books.",
    category: "Books",
    container: "bindery",
    links: [{ label: "Open", port: 8788 }],
  },
  {
    id: "azw3-to-epub",
    name: "AZW3 to EPUB",
    summary:
      "Background worker that converts Kindle files, syncs Bindery, and talks to Storyteller.",
    category: "Workers",
    container: "azw3-to-epub",
    links: [],
    notes: "No web UI. It runs on a timer against the shared media library.",
  },
  {
    id: "configarr",
    name: "Configarr",
    summary: "Applies shared quality profiles and custom formats to the Arr apps.",
    category: "Workers",
    container: "configarr",
    links: [],
    notes: "No web UI. Start it when you want to push config, then it exits.",
  },
];

export function serviceHref(
  host: string,
  link: ServiceLink,
): string {
  const protocol = link.protocol ?? "http";
  return `${protocol}://${host}:${link.port}`;
}

export function matchesQuery(service: Service, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }

  const haystack = [
    service.name,
    service.summary,
    service.category,
    service.container,
    service.notes ?? "",
    ...service.links.map((link) => String(link.port)),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(needle);
}

export function isSafeHost(value: string): boolean {
  const host = value.trim();
  if (!host) {
    return false;
  }

  if (host.startsWith("[") && host.endsWith("]")) {
    return /^\[[0-9a-fA-F:.]+\]$/.test(host);
  }

  return /^[a-zA-Z0-9.-]+$/.test(host);
}
