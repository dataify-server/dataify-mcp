# Dataify MCP

[中文文档](README.zh-CN.md)

Dataify MCP exposes Dataify web unlocker, SERP, and scraper builder tools to MCP clients. The package supports Dataify hosted MCP endpoints, local `npx` stdio usage, and environment-based tool selection.

## Quick Start

Use Dataify hosted MCP when your client supports remote streamable HTTP:

```text
https://mcp.dataify.com/mcp?token=YOUR_DATAIFY_TOKEN&tools=user_info,web_unlocker,google_serp,yandex_serp,duckduckgo_serp,bing_serp,amazon,youtube,facebook,instagram,reddit,walmart,google,booking,indeed,airbnb,google_play_store,github,tiktok,linkedin,glassdoor,twitter,crunchbase,zillow,ebay
```

If your client needs SSE, use the matching SSE endpoint:

```text
https://mcp.dataify.com/sse?token=YOUR_DATAIFY_TOKEN&tools=user_info,web_unlocker,google_serp,yandex_serp,duckduckgo_serp,bing_serp,amazon,youtube,facebook,instagram,reddit,walmart,google,booking,indeed,airbnb,google_play_store,github,tiktok,linkedin,glassdoor,twitter,crunchbase,zillow,ebay
```

Use the local npm package when your MCP client starts tools through stdio:

```json
{
  "mcpServers": {
    "dataify": {
      "command": "npx",
      "args": ["@dataify/dataify-mcp"],
      "env": {
        "DATAIFY_API_TOKEN": "YOUR_DATAIFY_TOKEN",
        "GROUPS": "web_unlocker,google_serp,bing_serp,youtube"
      }
    }
  }
}
```


## Local Setup

```bash
npm install
npm run start
```

`npm run start` starts a stdio MCP server and waits for an MCP client. It is expected to keep running.

## Tool Selection

The local package supports environment-based tool selection:

- `GROUPS`: comma-separated Dataify tool groups.
- `TOOLS`: comma-separated individual tool names.
- `DATAIFY_TOOLS`: backward-compatible alias for `TOOLS`.

If no selection is provided, all local tools are registered.

Supported groups:

```text
user_info, web_unlocker, google_serp, yandex_serp, duckduckgo_serp, bing_serp,
amazon, youtube, facebook, instagram, reddit, walmart, google, booking,
indeed, airbnb, google_play_store, github, tiktok, linkedin, glassdoor,
twitter, crunchbase, zillow, ebay
```

Examples:

```bash
GROUPS=web_unlocker,google_serp npm run start
GROUPS=youtube TOOLS=google_search npm run start
```

## Environment

- `DATAIFY_API_TOKEN`: Dataify API token used by the local stdio package.
- `DATAIFY_WEB_UNLOCKER_URL`: defaults to `https://webunlocker.dataify.com`.
- `DATAIFY_SERP_API_URL`: defaults to `https://scraperapi.dataify.com`.
- `DATAIFY_SCRAPER_API_URL`: defaults to `https://scraperapi.dataify.com`.
- `DATAIFY_TIMEOUT_MS`: defaults to `120000`.
- `GROUPS`: optional comma-separated tool groups.
- `TOOLS`: optional comma-separated individual tool names.
- `DATAIFY_TOOLS`: optional compatibility alias for `TOOLS`.

## Hosted vs Local

`https://mcp.dataify.com/mcp` and `https://mcp.dataify.com/sse` are the full hosted Dataify MCP services. They are backed by the Go `dataify_mcp_api` service and can expose internal tools such as user information, balance, task status, statistics, and tool permissions.

This npm package is a local stdio MCP package. It calls public Dataify APIs directly. Tool names that depend on internal MySQL, ClickHouse, or Redis stores are kept visible for compatibility, but return a clear unsupported message locally.

`@modelcontextprotocol/sdk` is pinned to `1.10.2` because `fastmcp@1.27.7` is not compatible with newer SDK completion capability checks.
