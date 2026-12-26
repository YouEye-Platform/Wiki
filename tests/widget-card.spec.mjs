// Both widgets stand in a card of their own, in every state, as Weather's do: the dashboard draws none round an app's
// widget. The card is as high as its frame, and what has no room in it is cut between two lines.
import test from "node:test";
import assert from "node:assert/strict";
import { day, renderWidget } from "./render/widget.mjs";

const card = /^<div class="h-screen p-2"><div class="h-full overflow-hidden rounded-xl border border-border\/20 bg-card\/50 backdrop-blur-md">/;
const states = {
  "a day with content": () => day,
  "a day without": () => ({}),
  "no answer": () => { throw new Error("offline"); },
};

for (const widget of ["featured-article", "today-in-history"]) {
  for (const [state, answer] of Object.entries(states)) {
    test(`${widget}: ${state} stands in the card`, async () => {
      const html = await renderWidget(widget, answer);
      assert.match(html, card);
      assert.equal(html.match(/bg-card\/50/g).length, 1, "one card");
    });
  }
}

test("a widget this version doesn't know says so in the card", async () => {
  assert.match(await renderWidget("another", states["a day with content"]), card);
});

test("an article's excerpt ends in … only where it is cut, and one without an excerpt shows none", async () => {
  const with_ = (extract) => renderWidget("featured-article", () => ({ tfa: { ...day.tfa, extract } }));
  assert.match(await with_(day.tfa.extract), /…<\/p>/);
  assert.doesNotMatch(await with_("A bird."), /…|\.\.\./);
  assert.doesNotMatch(await with_(undefined), /undefined|…/);
});

test("the link to the article stays outside what is cut", async () => {
  const html = await renderWidget("featured-article", () => day);
  const cut = html.indexOf("overflow-hidden\"><h3");
  assert.ok(cut > 0 && html.indexOf("<a href=\"/wiki/Great_spotted_woodpecker\"") > html.indexOf("</p></div></div>", cut), "after the text, not in it");
});
