# FRIGL Security & Permission Model

1. **Loopback isolation**: The local companion binds strictly to `127.0.0.1` on ports `41780-41789`. Remote addresses outside loopback are rejected with HTTP 403.
2. **Explicit pairing**: No secrets are hardcoded in the Roblox Studio plugin. Each session generates a 6-digit pairing code and a 256-bit CSPRNG bearer token compared via `crypto.timingSafeEqual`.
3. **No credential extraction**: FRIGL never reads, copies, or stores AI application API keys or authentication tokens.
4. **No arbitrary shell or filesystem tools**: Only typed Roblox Studio inspection, editing, UI, and staged install tools are registered.
5. **Safe config edits**: Before modifying any AI client configuration JSON, FRIGL creates a timestamped `.bak` copy and preserves all unrelated MCP servers.
6. **Approval gates**: Deleting instances, overwriting existing scripts, and applying staged installs require explicit confirmation. Automatic publishing is permanently disabled.
