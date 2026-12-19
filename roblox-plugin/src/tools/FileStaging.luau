--!strict
-- Staged file installer with conflict detection and undo-safe execution.
-- Never overwrites existing scripts unless the user explicitly approves the plan.

local ChangeHistoryService = game:GetService("ChangeHistoryService")
local HttpService = game:GetService("HttpService")
local ProjectInspector = require(script.Parent.ProjectInspector)

local FileStaging = {}
local stagedPlans: { [string]: any } = {}

local ALLOWED_CLASSES = {
	Script = true,
	LocalScript = true,
	ModuleScript = true,
	Folder = true,
	StringValue = true,
}

local function ensureFolderPath(serviceName: string, segments: { string }): Instance?
	local current: Instance? = game:FindService(serviceName)
	if not current then
		local ok, svc = pcall(function()
			return game:GetService(serviceName)
		end)
		if ok then
			current = svc
		end
	end
	if not current then
		return nil
	end
	for i = 1, #segments - 1 do
		local name = segments[i]
		local nextNode = (current :: Instance):FindFirstChild(name)
		if not nextNode then
			local folder = Instance.new("Folder")
			folder.Name = name
			folder.Parent = current
			nextNode = folder
		end
		current = nextNode
	end
	return current
end

local function findExistingTarget(serviceName: string, segments: { string }): Instance?
	local ok, current = pcall(function()
		return game:GetService(serviceName)
	end)
	if not ok or not current then
		return nil
	end
	for _, seg in ipairs(segments) do
		local child = current:FindFirstChild(seg)
		if not child then
			return nil
		end
		current = child
	end
	return current
end

function FileStaging.stageInstall(args)
	local files = args.files
	if type(files) ~= "table" or #files == 0 then
		return nil, "Provide a non-empty files array."
	end

	local planId = "plan_" .. string.sub(HttpService:GenerateGUID(false), 1, 8)
	local items = {}
	local conflicts = 0

	for _, file in ipairs(files) do
		local serviceName = tostring(file.targetService or "ReplicatedStorage")
		local relPath = tostring(file.path or "")
		local instanceClass = tostring(file.instanceClass or "ModuleScript")
		local content = tostring(file.content or "")

		if not ALLOWED_CLASSES[instanceClass] then
			return nil, "Unsupported instanceClass: " .. instanceClass
		end

		local segments = {}
		for part in string.gmatch(relPath, "[^/]+") do
			local cleaned = string.gsub(part, "%.luau?$", "")
			if cleaned ~= "" then
				table.insert(segments, cleaned)
			end
		end
		if #segments == 0 then
			return nil, "Invalid relative path: " .. relPath
		end

		local existing = findExistingTarget(serviceName, segments)
		local isConflict = existing ~= nil
		if isConflict then
			conflicts += 1
		end

		table.insert(items, {
			serviceName = serviceName,
			segments = segments,
			name = segments[#segments],
			instanceClass = instanceClass,
			content = content,
			action = isConflict and "update" or "create",
			conflict = isConflict,
			bytes = #content,
		})
	end

	stagedPlans[planId] = {
		id = planId,
		items = items,
		createdAt = os.date("!%Y-%m-%dT%H:%M:%SZ"),
	}

	return {
		planId = planId,
		fileCount = #items,
		conflictCount = conflicts,
		requiresApproval = conflicts > 0 or #items >= 4,
		items = items,
	}, nil
end

function FileStaging.applyPlan(args)
	local planId = tostring(args.planId or "")
	local plan = stagedPlans[planId]
	if not plan then
		return nil, "Staged plan not found or already applied: " .. planId
	end

	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Apply Staged Install")
	local applied = {}

	for _, item in ipairs(plan.items) do
		local parent = ensureFolderPath(item.serviceName, item.segments)
		if not parent then
			if recording then
				ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Cancel)
			end
			return nil, "Could not resolve service: " .. item.serviceName
		end

		local existing = parent:FindFirstChild(item.name)
		if existing and item.instanceClass ~= "Folder" then
			if existing:IsA("LuaSourceContainer") then
				(existing :: any).Source = item.content
			elseif existing:IsA("StringValue") then
				existing.Value = item.content
			end
			table.insert(applied, { path = existing:GetFullName(), action = "updated" })
		elseif not existing then
			local inst = Instance.new(item.instanceClass)
			inst.Name = item.name
			if inst:IsA("LuaSourceContainer") then
				(inst :: any).Source = item.content
			elseif inst:IsA("StringValue") then
				inst.Value = item.content
			end
			inst.Parent = parent
			table.insert(applied, { path = inst:GetFullName(), action = "created" })
		end
	end

	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end

	stagedPlans[planId] = nil
	return { applied = applied, count = #applied }, nil
end

return FileStaging
