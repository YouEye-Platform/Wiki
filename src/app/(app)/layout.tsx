import { InstallBanner } from "@/components/pwa/install-banner";
import { getPageSession } from "@/lib/auth/page-session";
import { createApiClient } from "@/lib/api";
import { WikiHeader } from "@/components/layout/wiki-header";
import { HeaderSearchBar } from "@/components/layout/header-search-bar";
import { LaunchRequirementsBanner } from "@/components/launch-requirements-banner";

/**
 * The app's own pages: the header (and the phone's bar) above them; signed out, `WikiHeader` draws nothing. The
 * embeds (`src/app/embed/`) are outside this group, so the server never sends them the header or the overlay frames
 * its buttons load. The URLs are the same: a folder in parentheses is not part of the path.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getPageSession("ye-wiki").catch(() => null);

  let launchRequirements = null;
  let userLang = "en";
  if (session) {
    const api = createApiClient("ye-wiki");
    launchRequirements = await api.getLaunchRequirements(session.userId);
    const settings = await api.getUserSettings(session.userId).catch(() => ({} as Record<string, unknown>));
    userLang = typeof settings.language === "string" ? settings.language : "en";
  }

  return (
    <>
      <WikiHeader>
        <HeaderSearchBar lang={userLang} />
      </WikiHeader>
      <LaunchRequirementsBanner appName="Wiki" requirements={launchRequirements} />
      <main>{children}</main>
      <InstallBanner appName="Wiki" />
    </>
  );
}
