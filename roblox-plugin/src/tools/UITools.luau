--!strict
-- Full UI inspection and builder helpers for ScreenGui, Frame, labels, buttons, scrolling frames, and layouts.

local ChangeHistoryService = game:GetService("ChangeHistoryService")
local ProjectInspector = require(script.Parent.ProjectInspector)
local InstanceTools = require(script.Parent.InstanceTools)

local UITools = {}

local ALLOWED_LAYOUTS = {
	UIListLayout = true,
	UIGridLayout = true,
	UIPadding = true,
	UICorner = true,
	UIStroke = true,
	UIGradient = true,
}

local function serializeUITree(instance: Instance, depth: number)
	if depth > 6 then
		return nil
	end
	local node: any = {
		name = instance.Name,
		className = instance.ClassName,
		path = instance:GetFullName(),
	}
	if instance:IsA("GuiObject") then
		node.size = tostring(instance.Size)
		node.position = tostring(instance.Position)
		node.anchorPoint = tostring(instance.AnchorPoint)
		node.visible = instance.Visible
		node.backgroundColor3 = instance.BackgroundColor3:ToHex()
	end
	if instance:IsA("TextLabel") or instance:IsA("TextButton") then
		node.text = instance.Text
	end
	local children = {}
	for _, child in ipairs(instance:GetChildren()) do
		local c = serializeUITree(child, depth + 1)
		if c then
			table.insert(children, c)
		end
	end
	if #children > 0 then
		node.children = children
	end
	return node
end

function UITools.inspectUI(args)
	local target = ProjectInspector.resolvePath(args.path or "StarterGui")
	if not target then
		return nil, "UI instance not found."
	end
	return serializeUITree(target, 0), nil
end

function UITools.inspectUIHierarchy(args)
	return UITools.inspectUI({ path = args.rootPath or "StarterGui" })
end

local function createGuiChild(className: string, args)
	local parent = ProjectInspector.resolvePath(args.parentPath or "StarterGui")
	if not parent then
		return nil, "Parent GUI path not found."
	end
	local rec = ChangeHistoryService:TryBeginRecording("FRIGL Create " .. className)
	local obj = Instance.new(className)
	obj.Name = tostring(args.name or className)
	if args.text ~= nil and (obj:IsA("TextLabel") or obj:IsA("TextButton")) then
		obj.Text = tostring(args.text)
	end
	if args.image ~= nil and obj:IsA("ImageLabel") then
		obj.Image = tostring(args.image)
	end
	obj.Parent = parent
	if type(args.properties) == "table" then
		for prop, val in pairs(args.properties) do
			if prop == "CornerRadius" then
				local c = Instance.new("UICorner")
				c.CornerRadius = UDim.new(0, tonumber(val) or 6)
				c.Parent = obj
			else
				InstanceTools.setProperty({ path = obj:GetFullName(), property = prop, value = val })
			end
		end
	end
	if rec then
		ChangeHistoryService:FinishRecording(rec, Enum.FinishRecordingOperation.Commit)
	end
	return { created = obj:GetFullName(), className = className }, nil
end

function UITools.createScreenGui(args)
	local parent = ProjectInspector.resolvePath(args.parentPath or "StarterGui")
	if not parent then
		return nil, "Parent not found."
	end
	local rec = ChangeHistoryService:TryBeginRecording("FRIGL Create ScreenGui")
	local gui = Instance.new("ScreenGui")
	gui.Name = tostring(args.name)
	gui.ResetOnSpawn = args.resetOnSpawn == true
	gui.Parent = parent
	if rec then
		ChangeHistoryService:FinishRecording(rec, Enum.FinishRecordingOperation.Commit)
	end
	return { created = gui:GetFullName() }, nil
end

function UITools.createFrame(args) return createGuiChild("Frame", args) end
function UITools.createTextLabel(args) return createGuiChild("TextLabel", args) end
function UITools.createTextButton(args) return createGuiChild("TextButton", args) end
function UITools.createImageLabel(args) return createGuiChild("ImageLabel", args) end
function UITools.createScrollingFrame(args) return createGuiChild("ScrollingFrame", args) end

function UITools.setUIProperties(args)
	local target = ProjectInspector.resolvePath(args.path)
	if not target or not target:IsA("GuiObject") then
		return nil, "GuiObject not found."
	end
	if type(args.properties) ~= "table" then
		return nil, "properties object required."
	end
	for prop, val in pairs(args.properties) do
		InstanceTools.setProperty({ path = args.path, property = prop, value = val })
	end
	return { updated = target:GetFullName() }, nil
end

function UITools.createLayout(args)
	local parent = ProjectInspector.resolvePath(args.parentPath)
	if not parent then
		return nil, "Parent GUI object not found."
	end
	local cls = tostring(args.layoutClass)
	if not ALLOWED_LAYOUTS[cls] then
		return nil, "Unsupported UI layout class: " .. cls
	end
	local rec = ChangeHistoryService:TryBeginRecording("FRIGL Add " .. cls)
	local obj = Instance.new(cls)
	obj.Parent = parent
	if rec then
		ChangeHistoryService:FinishRecording(rec, Enum.FinishRecordingOperation.Commit)
	end
	return { created = obj:GetFullName(), className = cls }, nil
end

return UITools
