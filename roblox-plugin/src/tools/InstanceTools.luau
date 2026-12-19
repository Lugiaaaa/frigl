--!strict
-- Safe instance manipulation tools with ChangeHistoryService undo recording
-- and typed deserialization for Color3, UDim2, Vector3, Vector2, and Enum.

local ChangeHistoryService = game:GetService("ChangeHistoryService")
local ProjectInspector = require(script.Parent.ProjectInspector)

local InstanceTools = {}

local READABLE_PROPERTIES = {
	"Name", "ClassName", "Archivable", "Transparency", "Anchored", "CanCollide",
	"Material", "Position", "Size", "Color", "Value", "Visible", "Text",
	"BackgroundColor3", "LayoutOrder", "ZIndex", "ResetOnSpawn",
}

local function decodeValue(raw: any): any
	if type(raw) ~= "table" then
		return raw
	end
	if raw.__type == "Color3" then
		if raw.hex then
			return Color3.fromHex(tostring(raw.hex))
		end
		return Color3.fromRGB(raw.r or 255, raw.g or 255, raw.b or 255)
	elseif raw.__type == "Vector3" then
		return Vector3.new(raw.x or 0, raw.y or 0, raw.z or 0)
	elseif raw.__type == "Vector2" then
		return Vector2.new(raw.x or 0, raw.y or 0)
	elseif raw.__type == "UDim2" then
		return UDim2.new(raw.xs or 0, raw.xo or 0, raw.ys or 0, raw.yo or 0)
	elseif raw.__type == "Enum" and raw.enumType and raw.name then
		return (Enum :: any)[raw.enumType][raw.name]
	end
	return raw
end

function InstanceTools.createInstance(args)
	local parent = ProjectInspector.resolvePath(args.parentPath)
	if not parent then
		return nil, "Parent instance not found."
	end
	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Create " .. tostring(args.className))
	local ok, created = pcall(function()
		local inst = Instance.new(tostring(args.className))
		inst.Name = tostring(args.name)
		if type(args.properties) == "table" then
			for propName, rawVal in pairs(args.properties) do
				pcall(function()
					(inst :: any)[propName] = decodeValue(rawVal)
				end)
			end
		end
		inst.Parent = parent
		return inst
	end)
	if not ok then
		if recording then
			ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Cancel)
		end
		return nil, "Failed to create instance: " .. tostring(created)
	end
	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end
	return { created = created:GetFullName(), className = created.ClassName }, nil
end

function InstanceTools.deleteInstance(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target or target == game then
		return nil, "Cannot delete root or missing instance."
	end
	local path = target:GetFullName()
	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Delete " .. target.Name)
	target.Parent = nil
	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end
	return { deleted = path }, nil
end

function InstanceTools.renameInstance(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target or target == game then
		return nil, "Instance not found or immutable."
	end
	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Rename " .. target.Name)
	local oldName = target.Name
	target.Name = tostring(args.newName)
	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end
	return { oldName = oldName, newName = target.Name, path = target:GetFullName() }, nil
end

function InstanceTools.moveInstance(args)
	local target = ProjectInspector.resolvePath(args.path)
	local newParent = ProjectInspector.resolvePath(args.newParentPath)
	if not target or target == game then
		return nil, "Instance not found."
	end
	if not newParent then
		return nil, "Destination parent not found."
	end
	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Move " .. target.Name)
	target.Parent = newParent
	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end
	return { moved = target:GetFullName(), parent = newParent:GetFullName() }, nil
end

function InstanceTools.cloneInstance(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target or target == game then
		return nil, "Instance not found."
	end
	local destParent = args.parentPath and ProjectInspector.resolvePath(args.parentPath) or target.Parent
	if not destParent then
		return nil, "Destination parent not found."
	end
	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Clone " .. target.Name)
	local copy = target:Clone()
	if args.newName then
		copy.Name = tostring(args.newName)
	end
	copy.Parent = destParent
	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end
	return { cloned = copy:GetFullName(), className = copy.ClassName }, nil
end

function InstanceTools.setProperty(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target then
		return nil, "Instance not found."
	end
	local propName = tostring(args.property)
	local recording = ChangeHistoryService:TryBeginRecording("FRIGL Set " .. propName)
	local ok, err = pcall(function()
		(target :: any)[propName] = decodeValue(args.value)
	end)
	if not ok then
		if recording then
			ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Cancel)
		end
		return nil, "Failed to set property: " .. tostring(err)
	end
	if recording then
		ChangeHistoryService:FinishRecording(recording, Enum.FinishRecordingOperation.Commit)
	end
	return { path = target:GetFullName(), property = propName }, nil
end

function InstanceTools.getProperties(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target then
		return nil, "Instance not found."
	end
	local props = {}
	for _, prop in ipairs(READABLE_PROPERTIES) do
		local ok, val = pcall(function()
			return (target :: any)[prop]
		end)
		if ok and val ~= nil then
			props[prop] = tostring(val)
		end
	end
	return props, nil
end

function InstanceTools.setAttribute(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target then
		return nil, "Instance not found."
	end
	target:SetAttribute(tostring(args.name), decodeValue(args.value))
	return { path = target:GetFullName(), name = args.name, value = args.value }, nil
end

function InstanceTools.getAttributes(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target then
		return nil, "Instance not found."
	end
	return target:GetAttributes(), nil
end

return InstanceTools
