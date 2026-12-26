// A widget page as HTML, as the server sends it, with the Wikipedia day and the words of the test's choice.
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const stubs = {
  "next-intl": "export const useTranslations = () => (key) => globalThis.__words[key];",
  "next-intl/server": "export const getTranslations = async () => (key) => globalThis.__words[key];",
  "@/lib/auth": "export const getSession = async () => null;",
  "@/lib/wikipedia/client": "export const getFeaturedContent = async () => globalThis.__day(); export const proxyImageUrl = (url) => url;",
};

let page = null;
async function loadPage() {
  const { outputFiles } = await build({
    entryPoints: [join(root, "src/app/embed/widget/[widgetId]/page.tsx")],
    bundle: true, platform: "node", format: "cjs", write: false, jsx: "automatic", external: ["react", "react/*"], logLevel: "silent",
    plugins: [{
      name: "stubs",
      setup(b) {
        b.onResolve({ filter: /.*/ }, ({ path }) => (path in stubs ? { path, namespace: "stub" } : undefined));
        b.onLoad({ filter: /.*/, namespace: "stub" }, ({ path }) => ({ contents: stubs[path], loader: "js" }));
      },
    }],
  });
  const bundle = { exports: {} };
  new Function("require", "module", "exports", outputFiles[0].text)(createRequire(join(root, "package.json")), bundle, bundle.exports);
  return bundle.exports.default;
}

/** `day()` answers for Wikipedia's featured content: a value, or it throws. */
export async function renderWidget(widgetId, day) {
  page ??= await loadPage();
  globalThis.__words = JSON.parse(await readFile(join(root, "messages/en.json"), "utf8")).interface;
  globalThis.__day = day;
  const { renderToStaticMarkup } = createRequire(join(root, "package.json"))("react-dom/server");
  const widget = await page({ params: Promise.resolve({ widgetId }) });
  // Without the picture's preload hint, which React puts in front.
  return renderToStaticMarkup(await widget.type(widget.props)).replace(/^(<link [^>]*>)+/, "");
}

export const day = {
  tfa: {
    title: "Great spotted woodpecker", description: "Species of bird",
    extract: "The great spotted woodpecker is a medium-sized woodpecker with pied black and white plumage and a red patch on the lower belly. Males and young birds also have red markings on the neck or head, and its drumming in spring is heard from far away.",
    thumbnail: { source: "/picture.jpg" },
  },
  onthisday: [
    [1968, "The crew of Apollo 8 fires the engine on the far side of the Moon and starts the way back to Earth after ten orbits.", "Apollo 8"],
    [1914, "Soldiers along the Western Front leave their trenches to sing and exchange small presents.", "Christmas truce"],
    [1809, "The first ovariotomy is performed.", "Ephraim McDowell"],
    [1758, "Halley's Comet is sighted, as Edmond Halley had predicted.", "Halley's Comet"],
    [1066, "William the Conqueror is crowned king of England at Westminster Abbey.", "William the Conqueror"],
  ].map(([year, text, title]) => ({ year, text, pages: [{ title }] })),
};
