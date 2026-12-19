--!strict
-- On-demand DataModel inspection tools for FRIGL.
-- Uses bounded traversal depth and node limits to avoid blocking Studio's main thread.

local RunService = game:GetService("RunService")

local ProjectInspector = {}

local STANDARD_SERVICES = {
	"Workspace",
	"ReplicatedStorage",
	"ServerStorage",
	"ServerScriptService",
	"StarterGui",
	"StarterPlayer",
	"StarterPack",
	"Lighting",
	"SoundService",
	"Teams",
}

local function resolvePath(fullPath: string?): Instance?
	if not fullPath or fullPath == "" or fullPath == "game" then
		return game
	end
	local current: Instance = game
	for segment in string.gmatch(fullPath, "[^%.]+") do
		if segment ~= "game" then
			local child = current:FindFirstChild(segment)
			if not child then
				return nil
			end
			current = child
		end
	end
	return current
end

local function serializeNode(instance: Instance, depth: number, maxDepth: number, counter: { count: number }, maxNodes: number)
	if counter.count >= maxNodes then
		return nil
	end
	counter.count += 1

	local node = {
		name = instance.Name,
		className = instance.ClassName,
		path = instance:GetFullName(),
		childCount = #instance:GetChildren(),
	}

	if depth < maxDepth then
		local children = {}
		for _, child in ipairs(instance:GetChildren()) do
			if counter.count >= maxNodes then
				break
			end
			local serialized = serializeNode(child, depth + 1, maxDepth, counter, maxNodes)
			if serialized then
				table.insert(children, serialized)
			end
		end
		node.children = children
	end

	return node
end

function ProjectInspector.getProjectInfo()
	return {
		placeName = game.Name,
		placeId = game.PlaceId,
		gameId = game.GameId,
		isEdit = RunService:IsEdit(),
		isRunning = RunService:IsRunning(),
		serviceCount = #STANDARD_SERVICES,
	}
end

function ProjectInspector.getProjectServices()
	local services = {}
	for _, name in ipairs(STANDARD_SERVICES) do
		local ok, svc = pcall(function()
			return game:GetService(name)
		end)
		if ok and svc then
			table.insert(services, {
				name = svc.Name,
				className = svc.ClassName,
				childCount = #svc:GetChildren(),
			})
		end
	end
	return services
end

function ProjectInspector.getProjectHierarchy(args)
	local root = resolvePath(args.rootPath)
	if not root then
		return nil, "Instance path not found."
	end
	local maxDepth = math.clamp(tonumber(args.maxDepth) or 3, 1, 6)
	local maxNodes = math.clamp(tonumber(args.maxNodes) or 250, 10, 1000)
	local counter = { count = 0 }
	return serializeNode(root, 0, maxDepth, counter, maxNodes), nil
end

function ProjectInspector.searchInstances(args)
	local query = string.lower(tostring(args.query or ""))
	local className = args.className and tostring(args.className) or nil
	local root = resolvePath(args.rootPath) or game
	local results = {}
	local maxResults = 150

	for _, desc in ipairs(root:GetDescendants()) do
		if #results >= maxResults then
			break
		end
		local nameOk = query == "" or string.find(string.lower(desc.Name), query, 1, true) ~= nil
		local classOk = not className or desc:IsA(className)
		if nameOk and classOk then
			table.insert(results, {
				name = desc.Name,
				className = desc.ClassName,
				path = desc:GetFullName(),
			})
		end
	end
	return { count = #results, truncated = #results >= maxResults, results = results }, nil
end

function ProjectInspector.getInstanceInfo(args)
	local target = resolvePath(args.path)
	if not target then
		return nil, "Instance path not found."
	end
	return {
		name = target.Name,
		className = target.ClassName,
		parent = target.Parent and target.Parent:GetFullName() or nil,
		path = target:GetFullName(),
		childCount = #target:GetChildren(),
		attributes = target:GetAttributes(),
	}, nil
end

function ProjectInspector.getInstanceChildren(args)
	local target = resolvePath(args.path)
	if not target then
		return nil, "Instance path not found."
	end
	local items = {}
	for _, child in ipairs(target:GetChildren()) do
		table.insert(items, {
			name = child.Name,
			className = child.ClassName,
			path = child:GetFullName(),
			childCount = #child:GetChildren(),
		})
	end
	return items, nil
end

function ProjectInspector.getProjectSummary()
	local summary = {
		scripts = 0,
		localScripts = 0,
		moduleScripts = 0,
		remoteEvents = 0,
		remoteFunctions = 0,
		screenGuis = 0,
		folders = 0,
	}
	for _, name in ipairs(STANDARD_SERVICES) do
		local ok, svc = pcall(function()
			return game:GetService(name)
		end)
		if ok and svc then
			for _, desc in ipairs(svc:GetDescendants()) do
				if desc:IsA("LocalScript") then
					summary.localScripts += 1
				elseif desc:IsA("Script") then
					summary.scripts += 1
				elseif desc:IsA("ModuleScript") then
					summary.moduleScripts += 1
				elseif desc:IsA("RemoteEvent") then
					summary.remoteEvents += 1
				elseif desc:IsA("RemoteFunction") then
					summary.remoteFunctions += 1
				elseif desc:IsA("ScreenGui") then
					summary.screenGuis += 1
				elseif desc:IsA("Folder") then
					summary.folders += 1
				end
			end
		end
	end
	return summary
end

function ProjectInspector.inspectGameArchitecture()
	local remotes = {}
	local serverFolders = {}
	local sharedModules = {}
	local uiScreens = {}

	local rep = game:GetService("ReplicatedStorage")
	for _, d in ipairs(rep:GetDescendants()) do
		if d:IsA("RemoteEvent") or d:IsA("RemoteFunction") or d:IsA("UnreliableRemoteEvent") then
			table.insert(remotes, { name = d.Name, className = d.ClassName, path = d:GetFullName() })
		elseif d:IsA("ModuleScript") then
			table.insert(sharedModules, { name = d.Name, path = d:GetFullName() })
		end
	end

	local sss = game:GetService("ServerScriptService")
	for _, c in ipairs(sss:GetChildren()) do
		table.insert(serverFolders, { name = c.Name, className = c.ClassName })
	end

	local sg = game:GetService("StarterGui")
	for _, c in ipairs(sg:GetChildren()) do
		if c:IsA("ScreenGui") then
			table.insert(uiScreens, { name = c.Name, childCount = #c:GetDescendants() })
		end
	end

	return {
		summary = ProjectInspector.getProjectSummary(),
		remotes = remotes,
		serverTopLevel = serverFolders,
		sharedModules = sharedModules,
		uiScreens = uiScreens,
	}, nil
end

ProjectInspector.resolvePath = resolvePath

return ProjectInspector
