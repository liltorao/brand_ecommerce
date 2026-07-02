import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const BACKEND_URL = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";
const PUBLISHABLE_KEY = process.env.MEDUSA_PUBLISHABLE_KEY || "pk_82b1de0313418e22312f941bebdf5a7ffa9d2a0433d6f09326ab92e585d33ba7";
const ADMIN_EMAIL = process.env.MEDUSA_ADMIN_EMAIL || "admin@medusa.com";
const ADMIN_PASSWORD = process.env.MEDUSA_ADMIN_PASSWORD || "supersecret";

let cachedToken: string | null = null;
let tokenExpiry = 0;

/**
 * Authenticates with the Medusa backend to obtain an Admin JWT Token.
 */
async function getAdminToken(): Promise<string> {
  // If token is still valid (e.g. 5 minutes buffer), reuse it
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  try {
    const loginUrl = `${BACKEND_URL}/auth/user/emailpass`;
    const response = await fetch(loginUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      }),
    });

    if (!response.ok) {
      throw new Error(`Authentication failed with status ${response.status}`);
    }

    const data = (await response.json()) as { token?: string };
    if (!data.token) {
      // If token is not returned directly, try to exchange /auth/session
      const sessionResponse = await fetch(`${BACKEND_URL}/auth/session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Cookie": response.headers.get("set-cookie") || "",
        }
      });
      if (sessionResponse.ok) {
        const sessionData = (await sessionResponse.json()) as { token?: string };
        if (sessionData.token) {
          cachedToken = sessionData.token;
          tokenExpiry = Date.now() + 3600 * 1000; // Assume 1 hour expiry
          return cachedToken;
        }
      }
      throw new Error("No token returned in auth response");
    }

    cachedToken = data.token;
    tokenExpiry = Date.now() + 3600 * 1000; // 1 hour buffer
    return cachedToken;
  } catch (error) {
    console.error("MCP Authentication Error:", error);
    throw new Error(`Failed to authenticate with Medusa backend: ${(error as Error).message}`);
  }
}

/**
 * Helper to execute authorized admin API requests
 */
async function adminRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
  const token = await getAdminToken();
  const url = `${BACKEND_URL}${endpoint}`;

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API error (${response.status}): ${errorText || response.statusText}`);
  }

  return response.json();
}

/**
 * Helper to execute public storefront requests
 */
async function storeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
  const url = `${BACKEND_URL}${endpoint}`;
  const headers = new Headers(options.headers);
  headers.set("x-publishable-api-key", PUBLISHABLE_KEY);
  headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Store API error (${response.status}): ${errorText || response.statusText}`);
  }

  return response.json();
}

// Instantiate MCP Server
const server = new Server(
  {
    name: "medusa-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Register Tool Definitions
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "list_products",
        description: "List or search products in the Medusa store",
        inputSchema: {
          type: "object",
          properties: {
            limit: { type: "number", description: "Max number of items to return (default 20)" },
            offset: { type: "number", description: "Skip items for pagination" },
            q: { type: "string", description: "Search query for product title or description" },
          },
        },
      },
      {
        name: "get_product",
        description: "Get detailed information about a single product",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "The product ID" },
          },
          required: ["id"],
        },
      },
      {
        name: "list_orders",
        description: "List recent orders from the Medusa store (Admin authorization required)",
        inputSchema: {
          type: "object",
          properties: {
            limit: { type: "number", description: "Max number of items to return (default 20)" },
            offset: { type: "number", description: "Pagination offset" },
          },
        },
      },
      {
        name: "list_draft_orders",
        description: "List draft orders from the Medusa store (Admin authorization required)",
        inputSchema: {
          type: "object",
          properties: {
            limit: { type: "number", description: "Max number of items to return" },
            offset: { type: "number", description: "Pagination offset" },
          },
        },
      },
      {
        name: "create_draft_order",
        description: "Create a new draft order (Admin authorization required)",
        inputSchema: {
          type: "object",
          properties: {
            email: { type: "string", description: "Customer email address" },
            region_id: { type: "string", description: "Region ID for the draft order" },
            items: {
              type: "array",
              description: "Array of items in the draft order",
              items: {
                type: "object",
                properties: {
                  variant_id: { type: "string", description: "The product variant ID" },
                  quantity: { type: "number", description: "Quantity of the variant" },
                },
                required: ["variant_id", "quantity"],
              },
            },
          },
          required: ["email", "region_id", "items"],
        },
      },
    ],
  };
});

// Handle Tool Execution Requests
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "list_products": {
        const params = new URLSearchParams();
        if (args?.limit) params.append("limit", String(args.limit));
        if (args?.offset) params.append("offset", String(args.offset));
        if (args?.q) params.append("q", String(args.q));

        const data = await storeRequest(`/store/products?${params.toString()}`);
        return {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        };
      }

      case "get_product": {
        const productId = String(args?.id);
        const data = await storeRequest(`/store/products/${productId}`);
        return {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        };
      }

      case "list_orders": {
        const limit = args?.limit || 20;
        const offset = args?.offset || 0;
        const data = await adminRequest(`/admin/orders?limit=${limit}&offset=${offset}`);
        return {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        };
      }

      case "list_draft_orders": {
        const limit = args?.limit || 20;
        const offset = args?.offset || 0;
        const data = await adminRequest(`/admin/draft-orders?limit=${limit}&offset=${offset}`);
        return {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        };
      }

      case "create_draft_order": {
        const data = await adminRequest("/admin/draft-orders", {
          method: "POST",
          body: JSON.stringify({
            email: args?.email,
            region_id: args?.region_id,
            items: args?.items,
          }),
        });
        return {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        };
      }

      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Error executing tool '${name}': ${(error as Error).message}`,
        },
      ],
    };
  }
});

// Run Stdio Server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Medusa MCP Server running on stdio transport.");
}

main().catch((error) => {
  console.error("Medusa MCP Server crash:", error);
  process.exit(1);
});
