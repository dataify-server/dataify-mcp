import { z } from "zod";
import { requestBuilder, requestSerp, requestWebUnlocker, unsupportedToolResult } from "./dataify-client.js";

export function createZodSchema(tool) {
  const shape = {};
  for (const parameter of tool.parameters ?? []) {
    shape[parameter.name] = createParameterSchema(parameter);
  }
  return z.object(shape);
}

export async function executeTool(tool, args) {
  switch (tool.type) {
    case "web_unlocker":
      return requestWebUnlocker(args);
    case "serp":
      return requestSerp(tool.engine, args);
    case "builder":
      return requestBuilder(tool, args);
    case "unsupported":
      return unsupportedToolResult(tool);
    default:
      throw new Error(`Unsupported tool type: ${tool.type}`);
  }
}

function createParameterSchema(parameter) {
  let schema;
  switch (parameter.valueType ?? "string") {
    case "integer":
      schema = z.number().int();
      break;
    case "number":
      schema = z.number();
      break;
    case "boolean":
      schema = z.boolean();
      break;
    default:
      schema = parameter.enum?.length ? z.enum(parameter.enum) : z.string();
      break;
  }

  if (parameter.description) {
    schema = schema.describe(parameter.description);
  }
  if (typeof parameter.min === "number" && "min" in schema) {
    schema = schema.min(parameter.min);
  }
  if (typeof parameter.max === "number" && "max" in schema) {
    schema = schema.max(parameter.max);
  }
  if (parameter.default !== undefined) {
    return schema.default(parameter.default);
  }
  return parameter.required ? schema : schema.optional();
}
