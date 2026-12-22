import { menuTool, stockTool } from "./tools.ts";
import type { ToolCall } from "@langchain/core/messages/tool";
export async function runTool(call: ToolCall) {
  if (call.name === "menuTool") {
    return menuTool.invoke(call);
  } else if (call.name === "stockTool") {
    return stockTool.invoke(call);
  } else {
    throw new Error("Tool does not exists");
  }
}
