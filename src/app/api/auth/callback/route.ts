import { createCallbackHandler } from "@/lib/routes/auth";

export const GET = createCallbackHandler({ appId: "ye-wiki", externalUrlEnv: "WIKI_EXTERNAL_URL" });
