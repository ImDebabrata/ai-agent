import OpenAI from "openai";
import dotenv from "dotenv";
import { getMenu } from "./menu.ts";

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPEN_AI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
});

const config = {
  model: process.env.MODEL,
  instructions:
    "You are a helpful assistant that helps answer questions about Namaste Eats Resturant.",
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

const input: OpenAI.Responses.ResponseInput = [
  { role: "user", content: question },
];

const first = await client.responses.create({
  ...config,
  input,
  tools: [menuTools],
// tools:[{type:'web_search'}],
  parallel_tool_calls: false,
});

console.log("First response LLM call successful.");

const call = first.output.find((o) => o.type === "function_call");

if (call && call?.name === "getMenu") {
  const menu = await getMenu();
  input.push(call);

  input.push({
    type: "function_call_output",
    call_id: call.id,
    output: JSON.stringify(menu),
  });

  console.log("Second response LLM call with tool output.");
  const final = await client.responses.create({
    ...config,
    input
  })

  console.log("Final response:", final.output_text);
}else if(call && call?.name === "omniroute_web_search"){
    console.log("Web search tool call required.");
    const webSearchCall = first.output.find((o) => o.type === "function_call_output");

    input.push(call);
    input.push({
        type: "function_call_output",
        call_id: call.id,
        output: JSON.stringify(webSearchCall?.output ?? {}),
    })

    console.log("Second response LLM call with tool output.");
  const final = await client.responses.create({
    ...config,
    input
  })

  console.log("Final response:", final.output_text);

}else{
    console.log("No tool call required.");
    console.log("Final response:", first);
}
