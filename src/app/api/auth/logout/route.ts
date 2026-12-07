import { createLogoutHandler } from "@/lib/routes/auth";

export const POST = createLogoutHandler({ appId: "ye-wiki", externalUrlEnv: "WIKI_EXTERNAL_URL" });
