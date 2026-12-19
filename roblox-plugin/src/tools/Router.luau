--!strict
-- Complete tool dispatcher connecting BridgeClient requests to PermissionManager
-- and all real Luau tool modules. Supports explicit approval queues inside Studio.

local ProjectInspector = require(script.Parent.ProjectInspector)
local ScriptTools = require(script.Parent.ScriptTools)
local InstanceTools = require(script.Parent.InstanceTools)
local UITools = require(script.Parent.UITools)
local TestingTools = require(script.Parent.TestingTools)
local FileStaging = require(script.Parent.FileStaging)

local Router = {}
Router.__index = Router

local PERMISSIONS = {
	-- Project inspection
	get_project_info = "read",
	get_project_services = "read",
	get_project_hierarchy = "read",
	search_instances = "read",
	get_instance_info = "read",
	get_instance_children = "read",
	get_project_summary = "read",
	inspect_game_architecture = "read",
	-- Script tools
	list_scripts = "read",
	read_script = "read",
	search_scripts = "read",
	inspect_script_dependencies = "read",
	find_script_references = "read",
	inspect_output_errors = "read",
	create_script = "write",
	create_module_script = "write",
	update_script = "sensitive",
	-- Instance tools
	create_instance = "write",
	rename_instance = "write",
	move_instance = "write",
	clone_instance = "write",
	set_instance_property = "write",
	get_instance_properties = "read",
	set_instance_attribute = "write",
	get_instance_attributes = "read",
	delete_instance = "sensitive",
	-- UI tools
	inspect_ui = "read",
	inspect_ui_hierarchy = "read",
	create_screen_gui = "write",
	create_frame = "write",
	create_text_label = "write",
	create_text_button = "write",
	create_image_label = "write",
	create_scrolling_frame = "write",
	set_ui_properties = "write",
	create_ui_layout = "write",
	-- Testing & assets
	inspect_playtest_state = "read",
	read_output = "read",
	inspect_errors = "read",
	inspect_warnings = "read",
	inspect_assets = "read",
	start_playtest = "sensitive",
	stop_playtest = "sensitive",
	-- File staging & blocked actions
	stage_file_install = "write",
	apply_staged_install = "sensitive",
	publish_experience = "blocked",
}

function Router.new(permissionManager)
	local self = setmetatable({}, Router)
	self.permissions = permissionManager
	self.pendingApprovals = {}
	return self
end

function Router:approvePending(requestId: string)
	local item = self.pendingApprovals[requestId]
	if not item then
		return nil, "Pending request not found."
	end
	self.pendingApprovals[requestId] = nil
	local result, err = self:_dispatch(item.toolName, item.args)
	self.permissions:record({
		clientName = item.clientName,
		toolName = item.toolName,
		status = err and "error" or "completed",
		summary = err or ("Approved & executed " .. item.toolName),
	})
	return result, err
end

function Router:denyPending(requestId: string)
	local item = self.pendingApprovals[requestId]
	if not item then
		return
	end
	self.pendingApprovals[requestId] = nil
	self.permissions:record({
		clientName = item.clientName,
		toolName = item.toolName,
		status = "denied",
		summary = "Denied by user in Studio widget.",
	})
end

function Router:handle(request)
	local toolName = request.toolName
	local args = request.args or {}
	local level = PERMISSIONS[toolName] or "sensitive"

	local decision, reason = self.permissions:evaluate(level, toolName)
	if decision ~= "allow" then
		if decision == "require_approval" then
			self.pendingApprovals[request.id] = {
				id = request.id,
				clientName = request.clientName or "MCP Client",
				toolName = toolName,
				args = args,
				summary = reason,
			}
		end
		self.permissions:record({
			clientName = request.clientName,
			toolName = toolName,
			status = decision == "require_approval" and "pending_approval" or "denied",
			summary = reason,
		})
		return {
			id = request.id,
			ok = false,
			error = { code = decision:upper(), message = reason },
			completedAt = os.date("!%Y-%m-%dT%H:%M:%SZ"),
		}
	end

	local result, err = self:_dispatch(toolName, args)
	self.permissions:record({
		clientName = request.clientName,
		toolName = toolName,
		status = err and "error" or "completed",
		summary = err or ("Executed " .. toolName),
	})

	if err then
		return {
			id = request.id,
			ok = false,
			error = { code = "TOOL_ERROR", message = err },
			completedAt = os.date("!%Y-%m-%dT%H:%M:%SZ"),
		}
	end

	return {
		id = request.id,
		ok = true,
		result = result,
		completedAt = os.date("!%Y-%m-%dT%H:%M:%SZ"),
	}
end

function Router:_dispatch(toolName: string, args)
	-- Project
	if toolName == "get_project_info" then return ProjectInspector.getProjectInfo(), nil end
	if toolName == "get_project_services" then return ProjectInspector.getProjectServices(), nil end
	if toolName == "get_project_hierarchy" then return ProjectInspector.getProjectHierarchy(args) end
	if toolName == "search_instances" then return ProjectInspector.searchInstances(args) end
	if toolName == "get_instance_info" then return ProjectInspector.getInstanceInfo(args) end
	if toolName == "get_instance_children" then return ProjectInspector.getInstanceChildren(args) end
	if toolName == "get_project_summary" then return ProjectInspector.getProjectSummary(), nil end
	if toolName == "inspect_game_architecture" then return ProjectInspector.inspectGameArchitecture() end
	-- Scripts
	if toolName == "list_scripts" then return ScriptTools.listScripts(args) end
	if toolName == "read_script" then return ScriptTools.readScript(args) end
	if toolName == "search_scripts" then return ScriptTools.searchScripts(args) end
	if toolName == "create_script" then return ScriptTools.createScript(args) end
	if toolName == "update_script" then return ScriptTools.updateScript(args) end
	if toolName == "create_module_script" then return ScriptTools.createModuleScript(args) end
	if toolName == "inspect_script_dependencies" then return ScriptTools.inspectDependencies(args) end
	if toolName == "find_script_references" then return ScriptTools.findReferences(args) end
	if toolName == "inspect_output_errors" then return ScriptTools.inspectOutputErrors(args) end
	-- Instances
	if toolName == "create_instance" then return InstanceTools.createInstance(args) end
	if toolName == "delete_instance" then return InstanceTools.deleteInstance(args) end
	if toolName == "rename_instance" then return InstanceTools.renameInstance(args) end
	if toolName == "move_instance" then return InstanceTools.moveInstance(args) end
	if toolName == "clone_instance" then return InstanceTools.cloneInstance(args) end
	if toolName == "set_instance_property" then return InstanceTools.setProperty(args) end
	if toolName == "get_instance_properties" then return InstanceTools.getProperties(args) end
	if toolName == "set_instance_attribute" then return InstanceTools.setAttribute(args) end
	if toolName == "get_instance_attributes" then return InstanceTools.getAttributes(args) end
	-- UI
	if toolName == "inspect_ui" then return UITools.inspectUI(args) end
	if toolName == "inspect_ui_hierarchy" then return UITools.inspectUIHierarchy(args) end
	if toolName == "create_screen_gui" then return UITools.createScreenGui(args) end
	if toolName == "create_frame" then return UITools.createFrame(args) end
	if toolName == "create_text_label" then return UITools.createTextLabel(args) end
	if toolName == "create_text_button" then return UITools.createTextButton(args) end
	if toolName == "create_image_label" then return UITools.createImageLabel(args) end
	if toolName == "create_scrolling_frame" then return UITools.createScrollingFrame(args) end
	if toolName == "set_ui_properties" then return UITools.setUIProperties(args) end
	if toolName == "create_ui_layout" then return UITools.createLayout(args) end
	-- Testing & assets
	if toolName == "inspect_playtest_state" then return TestingTools.inspectPlaytestState() end
	if toolName == "read_output" then return TestingTools.readOutput(args) end
	if toolName == "inspect_errors" then return TestingTools.inspectErrors(args) end
	if toolName == "inspect_warnings" then return TestingTools.inspectWarnings(args) end
	if toolName == "inspect_assets" then return TestingTools.inspectAssets(args) end
	-- File staging
	if toolName == "stage_file_install" then return FileStaging.stageInstall(args) end
	if toolName == "apply_staged_install" then return FileStaging.applyPlan(args) end

	if toolName == "start_playtest" or toolName == "stop_playtest" then
		return nil, "Roblox Studio does not expose a public third-party plugin API to start/stop Play mode. Run playtests manually in Studio and inspect logs with read_output."
	end
	return nil, "Tool not supported: " .. toolName
end

return Router
