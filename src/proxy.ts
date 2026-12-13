import { createCanvasProxy } from "@/lib/proxy";
import { initSession } from "@/lib/auth";

initSession("ye-wiki");

export const proxy = createCanvasProxy({
  appId: "ye-wiki",
  publicRoutes: ["/embed/", "/api/wiki/suggest", "/api/wiki/media/"],
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons).*)"],
};
