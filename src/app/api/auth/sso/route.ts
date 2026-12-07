import { createSSOHandler } from "@/lib/routes/auth";

export const GET = createSSOHandler({ appId: "ye-wiki", externalUrlEnv: "WIKI_EXTERNAL_URL" });
