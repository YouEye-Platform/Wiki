import { useTranslations as useInterfaceTranslations } from "next-intl";
import { getTranslations as getInterfaceTranslations } from "next-intl/server";
/**
 * Widget Embed Page — visual display of wiki widgets for YE-UI dashboard
 *
 * Widgets:
 * - featured-article: Card with prominent image, title, excerpt, and CTA
 * - today-in-history: Timeline with colored dots, years, and event descriptions
 */

import type { ReactNode } from "react";
import { getFeaturedContent, proxyImageUrl } from "@/lib/wikipedia/client";
import { getSession } from "@/lib/auth";

interface WidgetPageProps {
  params: Promise<{ widgetId: string }>;
}

/**
 * The card both widgets stand in, as Weather's do: the dashboard draws none of its own round an app's widget. As high
 * as the frame (`h-screen`: the page around it has no height of its own to fill).
 */
function WidgetFrame({ children }: { children: ReactNode }) {
  return (
    <div className="h-screen p-2">
      <div className="h-full overflow-hidden rounded-xl border border-border/20 bg-card/50 backdrop-blur-md">{children}</div>
    </div>
  );
}

/** Nothing to show, or it could not be loaded. */
function WidgetNote({ children }: { children: ReactNode }) {
  return (
    <WidgetFrame>
      <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">{children}</div>
    </WidgetFrame>
  );
}

async function FeaturedArticleWidget() {
  const translateInterface = await getInterfaceTranslations("interface");

  try {
    const session = await getSession("ye-wiki").catch(() => null);
    const featured = await getFeaturedContent(undefined, "en", session?.userId);
    const tfa = featured?.tfa;

    if (!tfa) {
      return <WidgetNote>{translateInterface("m241ed7e42608")}</WidgetNote>;
    }

    const rawTitle = tfa.displaytitle ?? tfa.title;
    const cleanTitle = rawTitle.replace(/<[^>]*>/g, "");
    const extract = tfa.extract ?? "";
    const excerpt = extract.length > 180 ? `${extract.slice(0, 180).trimEnd()}…` : extract;
    const articleUrl = `/wiki/${encodeURIComponent(tfa.title.replace(/ /g, "_"))}`;
    const appBase = process.env.APP_BASE_URL ?? "";

    return (
      <WidgetFrame>
        <div className="flex h-full flex-col">
          {tfa.thumbnail?.source && (
            <div className="h-2/5 max-h-40 w-full shrink-0 overflow-hidden bg-muted">
              <img
                src={proxyImageUrl(tfa.thumbnail.source, appBase)}
                alt={cleanTitle}
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <div className="flex min-h-0 flex-1 flex-col p-3.5">
            {/* Every line is 1rem high, so what has no room is cut between two lines; the link below always shows. */}
            <div className="min-h-0 flex-1">
              <div className="max-h-[calc(round(down,100%-0.25rem,1rem)+0.25rem)] overflow-hidden">
                <h3 className="mb-1 line-clamp-2 font-serif text-sm font-bold leading-4 text-card-foreground">
                  {cleanTitle}
                </h3>
                {tfa.description && (
                  <p className="truncate text-[11px] italic leading-4 text-muted-foreground">
                    {tfa.description}
                  </p>
                )}
                <p className="text-xs leading-4 text-card-foreground/80">
                  {excerpt}
                </p>
              </div>
            </div>
            <a
              href={articleUrl}
              target="_top"
              className="mt-2.5 inline-flex shrink-0 items-center gap-1 self-start text-xs font-medium text-primary hover:underline"
            >
              {translateInterface("m5cba5417a8cb")}<svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </WidgetFrame>
    );
  } catch {
    return <WidgetNote>{translateInterface("m3bbfb193ac99")}</WidgetNote>;
  }
}

async function TodayInHistoryWidget() {
  const translateInterface = await getInterfaceTranslations("interface");

  const dotColors = [
    "bg-blue-500",
    "bg-emerald-500",
    "bg-amber-500",
    "bg-violet-500",
    "bg-rose-500",
  ];

  try {
    const session = await getSession("ye-wiki").catch(() => null);
    const featured = await getFeaturedContent(undefined, "en", session?.userId);
    const events = featured?.onthisday?.slice(0, 5) ?? [];

    if (events.length === 0) {
      return <WidgetNote>{translateInterface("m356cf90af7f7")}</WidgetNote>;
    }

    return (
      <WidgetFrame>
        <div className="flex h-full flex-col p-3.5">
          <h3 className="mb-3 shrink-0 truncate text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {translateInterface("md011904834fe")}</h3>
          {/* An event with no room left wraps into a next column out of view, so only whole ones show; Tab to its link
              turns to that column. One that is higher than the card by itself is cut between two lines (each is 1rem
              high). */}
          <div className="flex min-h-0 flex-1 snap-x snap-mandatory flex-col flex-wrap gap-y-3 overflow-hidden">
            {events.map((event, i) => {
              const url = event.pages?.[0]
                ? `/wiki/${encodeURIComponent(event.pages[0].title.replace(/ /g, "_"))}`
                : undefined;

              return (
                <div key={i} className="flex max-h-[round(down,100%,1rem)] w-full snap-start items-start gap-2.5 overflow-hidden">
                  <div className="relative mt-1">
                    <div
                      className={`w-2 h-2 rounded-full ${dotColors[i % dotColors.length]}`}
                    />
                    {i < events.length - 1 && (
                      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-px h-5 bg-border" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold leading-4 text-muted-foreground">
                      {String(event.year)}
                    </p>
                    <p className="line-clamp-2 text-xs leading-4 text-card-foreground/90">
                      {event.text}
                    </p>
                    {url && (
                      <a
                        href={url}
                        target="_top"
                        className="block w-fit max-w-full truncate text-[11px] font-medium leading-4 text-primary hover:underline"
                      >
                        {event.pages![0].title}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </WidgetFrame>
    );
  } catch {
    return <WidgetNote>{translateInterface("mc88c9a64c868")}</WidgetNote>;
  }
}

function UnknownWidget({ widgetId }: { widgetId: string }) {
  const translateInterface = useInterfaceTranslations("interface");

  return (
    <WidgetNote>
      {translateInterface("m05ac5fdd1798")}{" "}{widgetId}
    </WidgetNote>
  );
}

export default async function WidgetPage({ params }: WidgetPageProps) {
  const { widgetId } = await params;

  switch (widgetId) {
    case "featured-article":
      return <FeaturedArticleWidget />;
    case "today-in-history":
      return <TodayInHistoryWidget />;
    default:
      return <UnknownWidget widgetId={widgetId} />;
  }
}
