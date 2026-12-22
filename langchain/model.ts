import { ChatOpenAI } from "@langchain/openai";
import dotenv from "dotenv";
import { menuTool,stockTool } from "./tools.ts";

dotenv.config();

export const model = new ChatOpenAI({
  modelName: process.env.MODEL,
  apiKey: process.env.OPEN_AI_API_KEY,
  configuration:{
    baseURL: process.env.OPENAI_BASE_URL,
  }
});

export const modelWithTools = model.bindTools([menuTool,stockTool])