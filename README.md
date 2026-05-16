# ini-mcp

[![npm](https://img.shields.io/npm/v/@mukundakatta/ini-mcp.svg)](https://www.npmjs.com/package/@mukundakatta/ini-mcp)
[![mcp](https://img.shields.io/badge/protocol-MCP-blue.svg)](https://modelcontextprotocol.io)

MCP server: convert between INI files and JSON. Backed by the standard
`ini` package.

## Tools

- `to_json` — `[server]\nport=8080` → `{ "server": { "port": "8080" } }`
- `to_ini` — inverse. Top-level value must be an object.

## Configure

```json
{ "mcpServers": { "ini": { "command": "npx", "args": ["-y", "@mukundakatta/ini-mcp"] } } }
```

## License

MIT.
