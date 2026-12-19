# AI Client Compatibility Matrix

FRIGL never assumes an installed executable supports external tools. Each adapter verifies documented configuration mechanisms and preserves existing user settings.

| Application | Protocol | Automatic Setup | Config Location (Windows) | Status |
| --- | --- | --- | --- | --- |
| Claude Desktop | MCP stdio | Yes (with `.bak` backup) | `%APPDATA%\Claude\claude_desktop_config.json` | Supported |
| OpenCode | MCP stdio | Yes (with `.bak` backup) | `%USERPROFILE%\.config\opencode\opencode.json` | Supported |
| Cursor | MCP stdio | Yes (with `.bak` backup) | `%USERPROFILE%\.cursor\mcp.json` | Supported |
| Windsurf | MCP stdio | Yes (with `.bak` backup) | `%USERPROFILE%\.codeium\windsurf\mcp_config.json` | Supported |
| VS Code (Cline) | MCP stdio | Yes (with `.bak` backup) | `%APPDATA%\Code\User\globalStorage\saoudrizwan.claude-dev\settings\cline_mcp_settings.json` | Supported |
| ChatGPT Desktop | None documented | No | No documented local stdio config | Unsupported |
