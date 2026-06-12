#!/usr/bin/env node

import { FastMCP } from "fastmcp";
import { selectTools } from "./src/tool-selection.js";
import { createZodSchema, executeTool } from "./src/tools.js";
import { toolDefinitions } from "./src/tool-definitions.js";

const server = new FastMCP({
  name: "Dataify MCP",
  version: process.env.npm_package_version ?? "1.0.0",
});

for (const tool of selectTools(toolDefinitions)) {
  server.addTool({
    name: tool.name,
    description: tool.description,
    parameters: createZodSchema(tool),
    execute: async (args) => {
      const result = await executeTool(tool, args ?? {});
      return typeof result === "string" ? result : JSON.stringify(result, null, 2);
    },
  });
}

await server.start({
  transportType: "stdio",
});
