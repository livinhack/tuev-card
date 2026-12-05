import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath) => readFileSync(resolve(root, relativePath), "utf8");

function assert(condition, message) {
  if (!condition) {
    console.error(`b357 render-key check failed: ${message}`);
    process.exitCode = 1;
  }
}

const card = read("src/tuev-card-entry.js");
const dist = read("dist/tuev-card.js");
const pkg = JSON.parse(read("package.json"));

const setHass = card.slice(card.indexOf("    set hass(hass) {"), card.indexOf("    isEditorPreviewContext() {"));
const setConfig = card.slice(card.indexOf("    setConfig(config) {"), card.indexOf("    checkPlateFontAvailability("));

assert(pkg.version.includes("b357"), "package version must identify b357");
assert(card.includes("getRenderKey(hass) {"), "Card must build a render key");
assert(card.includes("getAllEntityIdsFromConfig(this.config)"), "render key must cover all configured entities");
assert(card.includes("stateObj.state, stateObj.last_updated"), "render key must use state and last_updated");
assert(card.includes("hass?.locale?.language"), "render key must include the UI language");
assert(setHass.includes("if (renderKey === this._renderKey) {") && setHass.indexOf("return;") < setHass.indexOf("this.innerHTML"),
  "set hass must return before touching the DOM when the render key is unchanged");
assert(setConfig.includes("this._renderKey = null;"), "setConfig must reset the render key");
assert(card.includes("requestRender() {"), "Card must provide requestRender() for internal UI changes");

const selfAssignments = card.match(/this\.hass = this\._hass;/g) || [];
assert(selfAssignments.length === 1, `only requestRender() may assign this.hass internally (found ${selfAssignments.length})`);

assert(dist.includes("getRenderKey(hass)") && dist.includes("requestRender()"), "dist bundle must be rebuilt with the render key");

if (!process.exitCode) {
  console.log("b357 render-key check OK: set hass skips unchanged HA updates, setConfig resets, internal UI renders via requestRender().");
}
