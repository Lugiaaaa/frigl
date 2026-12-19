--!strict
-- Permission enforcement and bounded in-memory activity log for FRIGL Studio plugin.

local PermissionManager = {}
PermissionManager.__index = PermissionManager

local MAX_LOG_ENTRIES = 100

function PermissionManager.new()
	local self = setmetatable({}, PermissionManager)
	self.allowRead = true
	self.allowWrite = true
	self.requireApprovalForSensitive = true
	self.activity = {}
	return self
end

function PermissionManager:evaluate(permissionLevel: string, toolName: string): (string, string)
	if permissionLevel == "blocked" or toolName == "publish_experience" then
		return "deny", "Automatic publishing is permanently disabled by FRIGL."
	end
	if permissionLevel == "read" then
		if self.allowRead then
			return "allow", "Read access enabled."
		end
		return "deny", "Read access is disabled in FRIGL plugin permissions."
	end
	if permissionLevel == "write" then
		if self.allowWrite then
			return "allow", "Write access enabled."
		end
		return "deny", "Write access is disabled in FRIGL plugin permissions."
	end
	if not self.allowWrite then
		return "deny", "Write access is disabled for sensitive modifications."
	end
	if self.requireApprovalForSensitive then
		return "require_approval", toolName .. " requires explicit confirmation in Studio."
	end
	return "allow", "Sensitive action permitted."
end

function PermissionManager:record(entry)
	table.insert(self.activity, 1, {
		timestamp = os.date("%H:%M:%S"),
		clientName = entry.clientName or "MCP Client",
		toolName = entry.toolName,
		status = entry.status,
		summary = entry.summary,
	})
	while #self.activity > MAX_LOG_ENTRIES do
		table.remove(self.activity)
	end
end

return PermissionManager
