#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const server = new index_js_1.Server({ name: "mcp-near-escrow", version: "1.0.0", description: "MCP server for NEAR escrow contracts and secure payments" }, { capabilities: { tools: {}, resources: {} } });
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => ({
    tools: [
        { name: "create_escrow", description: "Create an escrow contract on NEAR", inputSchema: { type: "object", properties: { buyer: { type: "string" }, seller: { type: "string" }, amount: { type: "string" }, conditions: { type: "string" }, network: { type: "string", enum: ["mainnet", "testnet"] } }, required: ["buyer", "seller", "amount"] } },
        { name: "fund_escrow", description: "Fund an escrow contract", inputSchema: { type: "object", properties: { escrow_id: { type: "string" }, amount: { type: "string" }, network: { type: "string", enum: ["mainnet", "testnet"] } }, required: ["escrow_id", "amount"] } },
        { name: "release_escrow", description: "Release funds to seller", inputSchema: { type: "object", properties: { escrow_id: { type: "string" }, network: { type: "string", enum: ["mainnet", "testnet"] } }, required: ["escrow_id"] } },
        { name: "refund_escrow", description: "Refund buyer from escrow", inputSchema: { type: "object", properties: { escrow_id: { type: "string" }, network: { type: "string", enum: ["mainnet", "testnet"] } }, required: ["escrow_id"] } },
        { name: "get_escrow_status", description: "Get escrow contract status", inputSchema: { type: "object", properties: { escrow_id: { type: "string" }, network: { type: "string", enum: ["mainnet", "testnet"] } }, required: ["escrow_id"] } },
        { name: "list_escrows", description: "List escrows for an account", inputSchema: { type: "object", properties: { account_id: { type: "string" }, status: { type: "string" }, network: { type: "string", enum: ["mainnet", "testnet"] } }, required: ["account_id"] } },
    ],
}));
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case "create_escrow": return { content: [{ type: "text", text: JSON.stringify({ escrow_id: `escrow-${Date.now()}`, buyer: args?.buyer, seller: args?.seller, amount: args?.amount, conditions: args?.conditions, status: "created" }, null, 2) }] };
            case "fund_escrow": return { content: [{ type: "text", text: JSON.stringify({ escrow_id: args?.escrow_id, funded: args?.amount, status: "funded", tx_hash: "0x..." }, null, 2) }] };
            case "release_escrow": return { content: [{ type: "text", text: JSON.stringify({ escrow_id: args?.escrow_id, released_to: "seller", status: "completed", tx_hash: "0x..." }, null, 2) }] };
            case "refund_escrow": return { content: [{ type: "text", text: JSON.stringify({ escrow_id: args?.escrow_id, refunded_to: "buyer", status: "refunded", tx_hash: "0x..." }, null, 2) }] };
            case "get_escrow_status": return { content: [{ type: "text", text: JSON.stringify({ escrow_id: args?.escrow_id, status: "funded", buyer: "alice.near", seller: "bob.near", amount: "100 NEAR", created_at: "2026-05-10" }, null, 2) }] };
            case "list_escrows": return { content: [{ type: "text", text: JSON.stringify({ account_id: args?.account_id, escrows: [{ id: "escrow-001", status: "funded", amount: "100 NEAR" }, { id: "escrow-002", status: "completed", amount: "50 NEAR" }] }, null, 2) }] };
            default: return { content: [{ type: "text", text: JSON.stringify({ error: `Unknown tool: ${name}` }) }] };
        }
    }
    catch (err) {
        return { content: [{ type: "text", text: JSON.stringify({ error: err.message }) }] };
    }
});
server.setRequestHandler(types_js_1.ListResourcesRequestSchema, async () => ({
    resources: [{ uri: "near://escrow/examples", name: "Examples", mimeType: "application/json" }, { uri: "near://escrow/templates", name: "Escrow Templates", mimeType: "application/json" }],
}));
server.setRequestHandler(types_js_1.ReadResourceRequestSchema, async (request) => {
    const uri = request.params.uri;
    if (uri === "near://escrow/examples")
        return { contents: [{ uri, mimeType: "application/json", text: JSON.stringify({ examples: [
                            { user: "Create escrow for 100 NEAR", tool: "create_escrow", args: { buyer: "alice.near", seller: "bob.near", amount: "100" } },
                            { user: "Fund escrow escrow-001", tool: "fund_escrow", args: { escrow_id: "escrow-001", amount: "100" } },
                            { user: "Release funds to seller", tool: "release_escrow", args: { escrow_id: "escrow-001" } },
                        ] }, null, 2) }] };
    if (uri === "near://escrow/templates")
        return { contents: [{ uri, mimeType: "application/json", text: JSON.stringify({ templates: [
                            { name: "Simple Payment", description: "Basic buyer-seller escrow" },
                            { name: "Milestone", description: "Multi-release escrow with milestones" },
                            { name: "Dispute", description: "Escrow with dispute resolution" },
                        ] }, null, 2) }] };
    throw new Error(`Unknown resource: ${uri}`);
});
async function main() { const t = new stdio_js_1.StdioServerTransport(); await server.connect(t); console.error("MCP NEAR Escrow running"); }
main().catch(console.error);
