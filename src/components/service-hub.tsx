"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  BookOpen,
  Clapperboard,
  Download,
  ExternalLink,
  Library,
  Radio,
  Search,
  Server,
  Tv,
  Wrench,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  CATEGORY_ORDER,
  SERVICES,
  isSafeHost,
  matchesQuery,
  serviceHref,
  type Service,
  type ServiceCategory,
} from "@/lib/services";

const HOST_STORAGE_KEY = "homelab-hub-host";

const CATEGORY_ICONS: Record<ServiceCategory, typeof Download> = {
  Downloaders: Download,
  Indexers: Radio,
  "Media managers": Tv,
  "Media server": Clapperboard,
  Books: BookOpen,
  Workers: Wrench,
};

function subscribeToNothing() {
  return () => {};
}

function getBrowserHost() {
  return window.location.hostname;
}

function getServerHost() {
  return "";
}

function readStoredHost(): string | null {
  try {
    return window.localStorage.getItem(HOST_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredHost(host: string) {
  try {
    window.localStorage.setItem(HOST_STORAGE_KEY, host);
  } catch {
    // Ignore private-mode storage failures; the field still works for this visit.
  }
}

function subscribeToStoredHost(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("homelab-hub-host", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("homelab-hub-host", onStoreChange);
  };
}

function getStoredHostSnapshot() {
  const stored = readStoredHost();
  return stored && isSafeHost(stored) ? stored : "";
}

function getServerStoredHost() {
  return "";
}

function notifyStoredHost() {
  window.dispatchEvent(new Event("homelab-hub-host"));
}

export function ServiceHub() {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [hostDraft, setHostDraft] = useState<string | null>(null);
  const [hostError, setHostError] = useState<string | null>(null);
  const browserHost = useSyncExternalStore(
    subscribeToNothing,
    getBrowserHost,
    getServerHost,
  );
  const storedHost = useSyncExternalStore(
    subscribeToStoredHost,
    getStoredHostSnapshot,
    getServerStoredHost,
  );
  const savedHost = storedHost || browserHost;
  const hostFieldValue = hostDraft ?? savedHost;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      searchRef.current?.focus();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeHost = savedHost;

  const visibleServices = useMemo(
    () => SERVICES.filter((service) => matchesQuery(service, query)),
    [query],
  );

  const grouped = useMemo(() => {
    return CATEGORY_ORDER.map((category) => ({
      category,
      services: visibleServices.filter((service) => service.category === category),
    })).filter((group) => group.services.length > 0);
  }, [visibleServices]);

  function applyHost(nextValue: string) {
    setHostDraft(nextValue);
    const trimmed = nextValue.trim();

    if (!trimmed) {
      setHostError("Enter the hostname or IP you use to reach this machine.");
      return;
    }

    if (!isSafeHost(trimmed)) {
      setHostError("Use a hostname or IP only, such as 192.168.1.20 or nas.local.");
      return;
    }

    setHostError(null);
    writeStoredHost(trimmed);
    notifyStoredHost();
  }

  function resetHost() {
    if (!browserHost) {
      return;
    }
    setHostDraft(null);
    setHostError(null);
    writeStoredHost(browserHost);
    notifyStoredHost();
  }

  return (
    <div className="relative isolate min-h-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_oklch(0.45_0.08_75_/_0.28),_transparent_42%),radial-gradient(circle_at_80%_20%,_oklch(0.4_0.08_250_/_0.22),_transparent_36%)]" />

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <header className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-3">
              <Badge variant="secondary" className="w-fit">
                Port 80
              </Badge>
              <div className="space-y-2">
                <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                  Homelab Hub
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                  One page for the downloaders, indexers, media apps, and book
                  tools on this machine. Open a card to jump straight to that
                  service.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Library className="size-4" />
              <span>
                {SERVICES.filter((service) => service.links.length > 0).length}{" "}
                web apps · {SERVICES.length} services
              </span>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
            <label className="relative block">
              <span className="sr-only">Search services</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, port, or role. Press / to focus."
                className="h-11 bg-card/80 pl-9"
                autoComplete="off"
              />
            </label>

            <div className="space-y-1.5">
              <label className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Link host
              </label>
              <div className="flex gap-2">
                <Input
                  value={hostFieldValue}
                  onChange={(event) => applyHost(event.target.value)}
                  placeholder={browserHost || "Detecting host…"}
                  className="h-11 bg-card/80"
                  aria-invalid={Boolean(hostError)}
                  autoComplete="off"
                  spellCheck={false}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-11"
                  onClick={resetHost}
                  disabled={!browserHost || savedHost === browserHost}
                >
                  Reset
                </Button>
              </div>
              {hostError ? (
                <p className="text-xs text-destructive">{hostError}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Links open on this host, using each service&apos;s published
                  port.
                </p>
              )}
            </div>
          </div>
        </header>

        {grouped.length === 0 ? (
          <EmptyState query={query} onClear={() => setQuery("")} />
        ) : (
          <div className="space-y-8">
            {grouped.map((group) => {
              const Icon = CATEGORY_ICONS[group.category];
              return (
                <section key={group.category} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Icon className="size-4 text-primary" />
                    <h2 className="text-sm font-medium tracking-wide uppercase">
                      {group.category}
                    </h2>
                    <span className="text-xs text-muted-foreground">
                      {group.services.length}
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {group.services.map((service) => (
                      <ServiceCard
                        key={service.id}
                        service={service}
                        host={activeHost}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

function ServiceCard({
  service,
  host,
}: {
  service: Service;
  host: string;
}) {
  const primary = service.links[0];
  const extraLinks = service.links.slice(1);
  const linksReady = Boolean(host);

  return (
    <Card className="h-full bg-card/85 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle>{service.name}</CardTitle>
            <CardDescription>{service.summary}</CardDescription>
          </div>
          {primary ? (
            <Badge variant="outline">:{primary.port}</Badge>
          ) : (
            <Badge variant="secondary">No UI</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
        <Server className="size-3.5" />
        <span className="font-mono">{service.container}</span>
      </CardContent>
      <CardFooter className="mt-auto flex flex-wrap gap-2">
        {primary ? (
          <>
            {linksReady ? (
              <Button
                nativeButton={false}
                render={
                  <a
                    href={serviceHref(host, primary)}
                    target="_blank"
                    rel="noreferrer"
                  />
                }
              >
                Open
                <ExternalLink data-icon="inline-end" />
              </Button>
            ) : (
              <Button disabled>Open</Button>
            )}
            {extraLinks.map((link) =>
              linksReady ? (
                <Button
                  key={`${service.id}-${link.port}`}
                  variant="outline"
                  nativeButton={false}
                  render={
                    <a
                      href={serviceHref(host, link)}
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                >
                  {link.label}
                </Button>
              ) : (
                <Button
                  key={`${service.id}-${link.port}`}
                  variant="outline"
                  disabled
                >
                  {link.label}
                </Button>
              ),
            )}
          </>
        ) : (
          <p className="text-xs leading-5 text-muted-foreground">
            {service.notes}
          </p>
        )}
      </CardFooter>
    </Card>
  );
}

function EmptyState({
  query,
  onClear,
}: {
  query: string;
  onClear: () => void;
}) {
  return (
    <Card className="items-start bg-card/85">
      <CardHeader>
        <CardTitle>No services match “{query}”</CardTitle>
        <CardDescription>
          Try a service name, a port such as 8989, or a category like Books.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button type="button" variant="outline" onClick={onClear}>
          Clear search
        </Button>
      </CardFooter>
    </Card>
  );
}
