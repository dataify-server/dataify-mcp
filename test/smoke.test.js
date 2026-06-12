import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getSelectedToolNames, selectTools, toolGroups } from "../src/tool-selection.js";
import { createZodSchema } from "../src/tools.js";
import { toolDefinitions } from "../src/tool-definitions.js";

describe("tool definitions", () => {
  it("loads a broad Dataify tool catalog without duplicate names", () => {
    assert.ok(toolDefinitions.length > 60);
    const names = toolDefinitions.map((tool) => tool.name);
    assert.equal(new Set(names).size, names.length);
  });

  it("builds a zod schema for every tool", () => {
    for (const tool of toolDefinitions) {
      assert.doesNotThrow(() => createZodSchema(tool), tool.name);
    }
  });

  it("supports group and tool selection", () => {
    const selected = selectTools(toolDefinitions, {
      GROUPS: "web_unlocker,google_serp",
      TOOLS: "amazon_product",
    });
    const names = selected.map((tool) => tool.name);

    assert.ok(names.includes("request_web_unlocker"));
    assert.ok(names.includes("google_search"));
    assert.ok(names.includes("amazon_product"));
    assert.ok(!names.includes("youtube_comment"));
  });

  it("keeps DATAIFY_TOOLS compatibility", () => {
    const selectedNames = getSelectedToolNames({ DATAIFY_TOOLS: "google_search" });

    assert.deepEqual([...selectedNames], ["google_search"]);
  });

  it("documents every hosted tool group", () => {
    const hostedGroups = [
      "user_info",
      "web_unlocker",
      "google_serp",
      "yandex_serp",
      "duckduckgo_serp",
      "bing_serp",
      "amazon",
      "youtube",
      "facebook",
      "instagram",
      "reddit",
      "walmart",
      "google",
      "booking",
      "indeed",
      "airbnb",
      "google_play_store",
      "github",
      "tiktok",
      "linkedin",
      "glassdoor",
      "twitter",
      "crunchbase",
      "zillow",
      "ebay",
    ];

    for (const group of hostedGroups) {
      assert.ok(toolGroups[group]?.length > 0, group);
    }
  });

  it("rejects unknown groups", () => {
    assert.throws(
      () => getSelectedToolNames({ GROUPS: "missing_group" }),
      /Unknown Dataify MCP group/,
    );
  });
});
