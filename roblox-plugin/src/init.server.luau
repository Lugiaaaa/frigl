--!strict
-- FRIGL Roblox Studio Plugin entry point
-- Creates the toolbar button, dockable widget, local companion bridge,
-- permission guard, and tool router.

local PermissionManager = require(script.permissions.PermissionManager)
local BridgeClient = require(script.communication.BridgeClient)
local Router = require(script.tools.Router)
local WidgetUI = require(script.ui.WidgetUI)

local toolbar = plugin:CreateToolbar("FRIGL")
local toggleButton = toolbar:CreateButton(
	"FRIGL",
	"Open the FRIGL AI connection widget",
	"rbxassetid://0"
)
toggleButton.ClickableWhenViewportHidden = true

local widgetInfo = DockWidgetPluginGuiInfo.new(
	Enum.InitialDockState.Right,
	false,
	false,
	320,
	520,
	280,
	380
)

local widget = plugin:CreateDockWidgetPluginGui("FRIGL_ConnectionWidget", widgetInfo)
widget.Title = "FRIGL"

local permissions = PermissionManager.new()
local router = Router.new(permissions)
local bridge = BridgeClient.new(function(request)
	return router:handle(request)
end)

local ui = WidgetUI.mount(widget, bridge, permissions)

toggleButton.Click:Connect(function()
	widget.Enabled = not widget.Enabled
end)

widget:GetPropertyChangedSignal("Enabled"):Connect(function()
	toggleButton:SetActive(widget.Enabled)
	if widget.Enabled then
		ui:refresh()
	end
end)

plugin.Unloading:Connect(function()
	bridge:disconnect()
	ui:destroy()
end)

-- Attempt passive discovery of local companion without throwing if not running.
task.defer(function()
	bridge:discover()
	ui:refresh()
end)
