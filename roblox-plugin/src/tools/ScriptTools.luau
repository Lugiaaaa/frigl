--!strict
-- Powerful script inspection, search, dependency mapping, and undo-safe editing tools.

local ChangeHistoryService = game:GetService("ChangeHistoryService")
local LogService = game:GetService("LogService")
local ScriptEditorService = game:GetService("ScriptEditorService")
local ProjectInspector = require(script.Parent.ProjectInspector)

local ScriptTools = {}

local function readSource(instance: LuaSourceContainer): string
	local ok, source = pcall(function()
		return ScriptEditorService:GetEditorSource(instance)
	end)
	if ok and type(source) == "string" then
		return source
	end
	return (instance :: any).Source
end

local function writeSource(instance: LuaSourceContainer, nextSource: string): boolean
	local ok = pcall(function()
		ScriptEditorService:UpdateSourceAsync(instance, function()
			return nextSource
		end)
	end)
	if not ok then
		local fallbackOk = pcall(function()
			(instance :: any).Source = nextSource
		end)
		return fallbackOk
	end
	return true
end

function ScriptTools.listScripts(args)
	local root = ProjectInspector.resolvePath(args.rootPath) or game
	local filterClass = args.className
	local results = {}
	for _, desc in ipairs(root:GetDescendants()) do
		if desc:IsA("LuaSourceContainer") then
			if not filterClass or desc.ClassName == filterClass then
				local src = readSource(desc)
				local _, lines = string.gsub(src, "\n", "\n")
				table.insert(results, {
					name = desc.Name,
					className = desc.ClassName,
					path = desc:GetFullName(),
					lines = lines + 1,
					bytes = #src,
				})
			end
		end
	end
	return results, nil
end

function ScriptTools.readScript(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target or not target:IsA("LuaSourceContainer") then
		return nil, "Script instance not found."
	end
	local src = readSource(target)
	return {
		path = target:GetFullName(),
		className = target.ClassName,
		bytes = #src,
		source = src,
	}, nil
end

function ScriptTools.searchScripts(args)
	local query = string.lower(tostring(args.query or ""))
	if query == "" then
		return nil, "Search query cannot be empty."
	end
	local root = ProjectInspector.resolvePath(args.rootPath) or game
	local maxMatches = math.clamp(tonumber(args.maxMatches) or 50, 1, 200)
	local matches = {}

	for _, desc in ipairs(root:GetDescendants()) do
		if #matches >= maxMatches then
			break
		end
		if desc:IsA("LuaSourceContainer") then
			local src = readSource(desc)
			local lineNum = 0
			for line in string.gmatch(src .. "\n", "([^\n]*)\n") do
				lineNum += 1
				if string.find(string.lower(line), query, 1, true) then
					table.insert(matches, {
						path = desc:GetFullName(),
						line = lineNum,
						text = string.sub(line, 1, 180),
					})
					if #matches >= maxMatches then
						break
					end
				end
			end
		end
	end

	return { query = args.query, count = #matches, matches = matches }, nil
end

function ScriptTools.createScript(args)
	local parent = ProjectInspector.resolvePath(args.parentPath)
	if not parent then
		return nil, "Parent instance not found."
	end
	local scriptClass = args.scriptType == "LocalScript" and "LocalScript" or "Script"
	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Create " .. scriptClass)
	local instance = Instance.new(scriptClass)
	instance.Name = tostring(args.name)
	(instance :: any).Source = tostring(args.source or "")
	instance.Parent = parent
	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end
	return { created = instance:GetFullName(), className = scriptClass }, nil
end

function ScriptTools.updateScript(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target or not target:IsA("LuaSourceContainer") then
		return nil, "Script instance not found."
	end
	local previous = readSource(target)
	local nextSource = tostring(args.source or "")
	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Update " .. target.Name)
	local ok = writeSource(target, nextSource)
	if not ok then
		if recording then
			ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Cancel)
		end
		return nil, "Could not update script source."
	end
	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end
	return {
		updated = target:GetFullName(),
		previousBytes = #previous,
		nextBytes = #nextSource,
	}, nil
end

function ScriptTools.createModuleScript(args)
	local parent = ProjectInspector.resolvePath(args.parentPath)
	if not parent then
		return nil, "Parent instance not found."
	end
	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Create ModuleScript")
	local instance = Instance.new("ModuleScript")
	instance.Name = tostring(args.name)
	instance.Source = tostring(args.source or "return {}")
	instance.Parent = parent
	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end
	return { created = instance:GetFullName(), className = "ModuleScript" }, nil
end

function ScriptTools.inspectDependencies(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target or not target:IsA("LuaSourceContainer") then
		return nil, "Script instance not found."
	end
	local src = readSource(target)
	local requires = {}
	for expr in string.gmatch(src, "require%s*%((.-)%)") do
		table.insert(requires, string.gsub(expr, "^%s*(.-)%s*$", "%1"))
	end
	return {
		path = target:GetFullName(),
		requireCount = #requires,
		requires = requires,
	}, nil
end

function ScriptTools.findReferences(args)
	local symbol = tostring(args.symbol or "")
	if symbol == "" then
		return nil, "Symbol name cannot be empty."
	end
	local refs = {}
	for _, desc in ipairs(game:GetDescendants()) do
		if desc:IsA("LuaSourceContainer") then
			local src = readSource(desc)
			if string.find(src, symbol, 1, true) then
				table.insert(refs, {
					path = desc:GetFullName(),
					className = desc.ClassName,
				})
			end
		end
	end
	return { symbol = symbol, count = #refs, references = refs }, nil
end

function ScriptTools.inspectOutputErrors(args)
	local limit = math.clamp(tonumber(args.limit) or 50, 1, 200)
	local history = LogService:GetLogHistory()
	local errors = {}
	for i = #history, 1, -1 do
		local entry = history[i]
		if entry.messageType == Enum.MessageType.MessageError then
			table.insert(errors, {
				message = entry.message,
				timestamp = entry.timestamp,
			})
			if #errors >= limit then
				break
			end
		end
	end
	return errors, nil
end

return ScriptTools
