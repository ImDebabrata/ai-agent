import { tool } from "langchain";
import * as z from "zod";
import { getMenu } from "../src/menu.ts";
import { getStock } from "../src/stock.ts";

export const menuTool = tool(() => getMenu(), {
  name: "menuTool",
  description:
    "This is a tool to get information about the full menu Namaste Eats Restaurant",
  schema: z.object({}),
});

export const stockTool = tool(
  ({ itemId }: { itemId: string }) => getStock(itemId),
  {
    name: "getStock",
    description:
      "This is a tool to fetch the stock availability of the item with itemId",
    schema: z.object({
      itemId: z.string(),
    }),
  },
);
