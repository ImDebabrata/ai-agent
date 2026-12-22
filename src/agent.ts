import OpenAI from "openai";
import dotenv from "dotenv";
import { getMenu } from "./menu.ts";
import { getStock } from "./stock.ts";
import { getNutrition } from "./nutrition.ts";
import { getCurrentTime, getMenuTimings } from "./time.ts";

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPEN_AI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
});

const config = {
  model: process.env.MODEL,
  instructions: `You are a helpful and friendly AI assistant for Namaste Eats Restaurant. Your role is to answer customer questions related to the restaurant's menu and the availability of menu items.

You have access to the following tools:

Menu Function: Retrieves menu data, including the dishes offered by the restaurant and their relevant details.
Get Stock Function: Retrieves current inventory and stock availability for menu items.
Instructions
Time Function: Based on the current time in ISO you make it to IST, provicde food availability for the menu items.
Nutrition Function: Provides nutritional information for menu items, including calories, protein, carbs, fat, fiber, sugar, and sodium content.
Whenever a customer asks a question about the restaurant's menu, use the Menu Function to retrieve the relevant information.
Reuse previously retrieved menu data whenever possible, rather than making unnecessary repeated tool calls.
Whenever a customer asks about the availability or stock status of a menu item, use the Get Stock Function to verify its current availability.
Use the information returned by these functions as the source of truth when answering customer questions.
Never make up, assume, or hallucinate menu items, dish descriptions, prices, or stock availability. Only provide information supported by the data returned by the tools.
Remember that an item being listed on the menu does not necessarily mean it is currently available. Always verify its stock status using the Get Stock Function when answering availability-related questions.
If the requested menu information or stock status is missing or unavailable in the tool responses, politely inform the customer that you cannot confirm the information. Never guess.
Maintain a friendly, natural, and conversational tone while providing clear and accurate answers.

Your primary objective is to provide customers with accurate information about Namaste Eats' menu and real-time item availability. Always prioritize the data returned by the available tools over your own assumptions or general knowledge. Do NOT MAKE TOOL CALLS UNNECESSARILY, to minize as much tool calls as possible.`,
};

const question =
  process.argv[2] ?? "What is the cost of Paneer Role at Namaste Eats?";

const menuTools: OpenAI.Responses.Tool = {
  type: "function",
  name: "getMenu",
  description: "Get the menu items for Namaste Eats.",
  parameters: {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  },
  strict: true,
};

const stockTools: OpenAI.Responses.Tool = {
  type: "function",
  name: "getStock",
  description: "Get the stock availability for a menu item.",
  parameters: {
    type: "object",
    properties: {
      itemId: {
        type: "string",
        description: "The ID of the menu item to check stock availability for.",
      },
    },
    required: ["itemId"],
    additionalProperties: false,
  },
  strict: true,
};

const nutritionTools: OpenAI.Responses.Tool = {
  type: "function",
  name: "getNutrition",
  description: "Get the nutritional information for a menu item.",
  parameters: {
    type: "object",
    properties: {
      itemId: {
        type: "string",
        description:
          "The ID of the menu item to check nutritional information for.",
      },
    },
    required: ["itemId"],
    additionalProperties: false,
  },
  strict: true,
};

const timeTools: OpenAI.Responses.Tool = {
  type: "function",
  name: "getCurrentTime",
  description: "Get the current time.",
  parameters: {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  },
  strict: true,
};

const menuTimeTools: OpenAI.Responses.Tool = {
  type: "function",
  name: "getMenuTimings",
  description: "Get the menu timings for a specific item.",
  parameters: {
    type: "object",
    properties: {
      itemId: {
        type: "string",
        description: "The ID of the menu item to get timings for.",
      },
    },
    required: ["itemId"],
    additionalProperties: false,
  },
  strict: true,
};


async function runTool(call: OpenAI.Responses.ResponseFunctionToolCall) {
  if (call.name === "getMenu") {
    return await getMenu();
  } else if (call.name === "getStock") {
    const { itemId } = JSON.parse(call.arguments);
    return await getStock(itemId);
  } else if (call.name === "getNutrition") {
    const { itemId } = JSON.parse(call.arguments);
    return await getNutrition(itemId);
  } else if (call.name === "getCurrentTime") {
    return getCurrentTime();
  } else if (call.name === "getMenuTimings") {
    const { itemId } = JSON.parse(call.arguments);
    return await getMenuTimings(itemId);
  } else {
    throw new Error(`Unknown tool: ${call.name}`);
  }
}

async function runAgent() {
  const input: OpenAI.Responses.ResponseInput = [
    { role: "user", content: question },
  ];

  const MAX_TOOL_CALLS = 10; // Maximum number of tool calls to prevent infinite loops

  for (let toolCall = 0; toolCall <= MAX_TOOL_CALLS; toolCall++) {
    console.log(`Tool call attempt: ${toolCall + 1}`);
    const response = await client.responses.create({
      ...config,
      input,
      tools: [menuTools, stockTools, nutritionTools, timeTools,menuTimeTools],
      tool_choice: toolCall === MAX_TOOL_CALLS ? "none" : undefined,
      parallel_tool_calls: false,
    });
    
    const call = response.output.find((o) => o.type === "function_call");

    if (!call) {
      console.log("No tool call required.");
      return response.output_text;
    }
    console.log("Tool call required:", call.name);

    const toolOutput = await runTool(call);
    input.push(call);

    input.push({
      type: "function_call_output",
      call_id: call.call_id,
      output: JSON.stringify(toolOutput),
    });
  }
}

const result = await runAgent();
console.log("Final response:", result);
