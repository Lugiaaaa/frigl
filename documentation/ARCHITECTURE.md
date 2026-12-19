# FRIGL Architecture & Technical Limits

## Process Flow

```text
AI Application (Claude Desktop / OpenCode / Cursor / Windsurf / Cline)
        |  MCP stdio (JSON-RPC 2.0)
FRIGL Local Companion (127.0.0.1:41780-41789)
        |  Authenticated HTTP loopback polling (Bearer session token)
FRIGL Roblox Studio Plugin (Luau DockWidgetPluginGui)
        |  Official Roblox Studio Plugin APIs
Open Roblox Studio Place
```

## Key Guarantees

- Zero API keys required. Users keep their existing AI desktop application and account.
- Zero arbitrary shell execution tools exposed to AI clients.
- Timestamped `.bak` backups created before modifying any client config JSON.
- Loopback-only networking (`127.0.0.1`) with CSPRNG 256-bit session tokens generated per run.
- Automatic experience publishing is permanently disabled.

## Known Platform & API Limitations

1. **ChatGPT Desktop**: Does not expose a documented local stdio MCP config file for automatic third-party registration using an existing desktop account.
2. **Playtest Control (`start_playtest` / `stop_playtest`)**: Standard third-party Luau plugins cannot reliably trigger Play/Run sessions from Edit mode. Output inspection works via `LogService:GetLogHistory()`.
3. **Property Reflection (`get_instance_properties`)**: Luau has no universal property reflection API; FRIGL inspects an explicit safe whitelist of properties per class.
4. **Distribution Status**: This repository ships real TypeScript companion source, Luau plugin source, and Windows packaging scripts. Signed `.exe` installers and Roblox Creator Store publishing are not bundled in this web environment.
