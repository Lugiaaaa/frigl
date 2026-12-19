--!strict
-- Output log, warning, error, playtest state, and asset reference inspection tools.

local LogService = game:GetService("LogService")
local RunService = game:GetService("RunService")
local ProjectInspector = require(script.Parent.ProjectInspector)

local TestingTools = {}

local function filterLogs(targetType: Enum.MessageType?, limit: number)
	local history = LogService:GetLogHistory()
	local entries = {}
	for i = #history, 1, -1 do
		local entry = history[i]
		if targetType == nil or entry.messageType == targetType then
			table.insert(entries, {
				message = entry.message,
				messageType = entry.messageType.Name,
				timestamp = entry.timestamp,
			})
			if #entries >= limit then
				break
			end
		end
	end
	return entries
end

function TestingTools.inspectPlaytestState()
	return {
		isEdit = RunService:IsEdit(),
		isRunMode = RunService:IsRunMode(),
		isRunning = RunService:IsRunning(),
		isClient = RunService:IsClient(),
		isServer = RunService:IsServer(),
	}, nil
end

function TestingTools.readOutput(args)
	local limit = math.clamp(tonumber(args.limit) or 50, 1, 200)
	return filterLogs(nil, limit), nil
end

function TestingTools.inspectErrors(args)
	local limit = math.clamp(tonumber(args.limit) or 50, 1, 200)
	return filterLogs(Enum.MessageType.MessageError, limit), nil
end

function TestingTools.inspectWarnings(args)
	local limit = math.clamp(tonumber(args.limit) or 50, 1, 200)
	return filterLogs(Enum.MessageType.MessageWarning, limit), nil
end

function TestingTools.inspectAssets(args)
	local root = ProjectInspector.resolvePath(args.rootPath) or game
	local assets = {}
	local maxItems = 250
	for _, desc in ipairs(root:GetDescendants()) do
		if #assets >= maxItems then
			break
		end
		if desc:IsA("MeshPart") and desc.MeshId ~= "" then
			table.insert(assets, { path = desc:GetFullName(), type = "Mesh", uri = desc.MeshId })
		elseif desc:IsA("Sound") and desc.SoundId ~= "" then
			table.insert(assets, { path = desc:GetFullName(), type = "Sound", uri = desc.SoundId })
		elseif (desc:IsA("ImageLabel") or desc:IsA("ImageButton")) and desc.Image ~= "" then
			table.insert(assets, { path = desc:GetFullName(), type = "Image", uri = desc.Image })
		elseif desc:IsA("Decal") and desc.Texture ~= "" then
			table.insert(assets, { path = desc:GetFullName(), type = "Decal", uri = desc.Texture })
		end
	end
	return { count = #assets, truncated = #assets >= maxItems, assets = assets }, nil
end

return TestingTools
