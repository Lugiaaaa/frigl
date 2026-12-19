--!strict
-- Dark dockable FRIGL Studio widget UI with Connection, Permissions, Activity, and Free-Plan indicator.

local WidgetUI = {}

local BG = Color3.fromHex("090A0F")
local SURFACE = Color3.fromHex("11131A")
local BORDER = Color3.fromHex("232734")
local ACCENT = Color3.fromHex("3B82F6")
local TEXT = Color3.fromHex("F8FAFC")
local MUTED = Color3.fromHex("94A3B8")
local WARN = Color3.fromHex("F59E0B")
local OK_COLOR = Color3.fromHex("22D3EE")

function WidgetUI.mount(widget: DockWidgetPluginGui, bridge, permissions)
	local activeTab = "status"

	local root = Instance.new("ScrollingFrame")
	root.Size = UDim2.fromScale(1, 1)
	root.CanvasSize = UDim2.new(0, 0, 0, 0)
	root.AutomaticCanvasSize = Enum.AutomaticSize.Y
	root.ScrollBarThickness = 4
	root.BackgroundColor3 = BG
	root.BorderSizePixel = 0
	root.Parent = widget

	local pad = Instance.new("UIPadding")
	pad.PaddingTop = UDim.new(0, 14)
	pad.PaddingBottom = UDim.new(0, 14)
	pad.PaddingLeft = UDim.new(0, 14)
	pad.PaddingRight = UDim.new(0, 14)
	pad.Parent = root

	local layout = Instance.new("UIListLayout")
	layout.Padding = UDim.new(0, 10)
	layout.SortOrder = Enum.SortOrder.LayoutOrder
	layout.Parent = root

	local title = Instance.new("TextLabel")
	title.Size = UDim2.new(1, 0, 0, 22)
	title.BackgroundTransparency = 1
	title.Text = "FRIGL"
	title.TextColor3 = TEXT
	title.Font = Enum.Font.GothamBold
	title.TextSize = 18
	title.TextXAlignment = Enum.TextXAlignment.Left
	title.LayoutOrder = 1
	title.Parent = root

	local subtitle = Instance.new("TextLabel")
	subtitle.Size = UDim2.new(1, 0, 0, 16)
	subtitle.BackgroundTransparency = 1
	subtitle.Text = "AI connection for Roblox Studio · Works on free plans"
	subtitle.TextColor3 = MUTED
	subtitle.Font = Enum.Font.Gotham
	subtitle.TextSize = 11
	subtitle.TextXAlignment = Enum.TextXAlignment.Left
	subtitle.LayoutOrder = 2
	subtitle.Parent = root

	-- Tab bar
	local tabBar = Instance.new("Frame")
	tabBar.Size = UDim2.new(1, 0, 0, 32)
	tabBar.BackgroundColor3 = SURFACE
	tabBar.BorderColor3 = BORDER
	tabBar.LayoutOrder = 3
	tabBar.Parent = root

	local tabLayout = Instance.new("UIListLayout")
	tabLayout.FillDirection = Enum.FillDirection.Horizontal
	tabLayout.SortOrder = Enum.SortOrder.LayoutOrder
	tabLayout.Parent = tabBar

	local function makeTabBtn(label: string, key: string, order: number)
		local btn = Instance.new("TextButton")
		btn.Size = UDim2.new(1 / 3, 0, 1, 0)
		btn.BackgroundTransparency = 1
		btn.Text = label
		btn.Font = Enum.Font.GothamMedium
		btn.TextSize = 11
		btn.TextColor3 = MUTED
		btn.LayoutOrder = order
		btn.Parent = tabBar
		return btn
	end

	local statusTabBtn = makeTabBtn("Connection", "status", 1)
	local permTabBtn = makeTabBtn("Permissions", "perms", 2)
	local actTabBtn = makeTabBtn("Activity", "activity", 3)

	-- Dynamic body frame
	local body = Instance.new("Frame")
	body.Size = UDim2.new(1, 0, 0, 0)
	body.AutomaticSize = Enum.AutomaticSize.Y
	body.BackgroundTransparency = 1
	body.LayoutOrder = 4
	body.Parent = root

	local bodyLayout = Instance.new("UIListLayout")
	bodyLayout.Padding = UDim.new(0, 8)
	bodyLayout.SortOrder = Enum.SortOrder.LayoutOrder
	bodyLayout.Parent = body

	local codeText = ""

	local function clearBody()
		for _, child in ipairs(body:GetChildren()) do
			if child:IsA("GuiObject") then
				child:Destroy()
			end
		end
	end

	local function addCard(height: number, order: number)
		local frame = Instance.new("Frame")
		frame.Size = UDim2.new(1, 0, 0, height)
		frame.BackgroundColor3 = SURFACE
		frame.BorderColor3 = BORDER
		frame.BorderSizePixel = 1
		frame.LayoutOrder = order
		frame.Parent = body
		local corner = Instance.new("UICorner")
		corner.CornerRadius = UDim.new(0, 6)
		corner.Parent = frame
		local p = Instance.new("UIPadding")
		p.PaddingTop = UDim.new(0, 10)
		p.PaddingBottom = UDim.new(0, 10)
		p.PaddingLeft = UDim.new(0, 10)
		p.PaddingRight = UDim.new(0, 10)
		p.Parent = frame
		return frame
	end

	local function addButton(label: string, primary: boolean, order: number, onClick)
		local btn = Instance.new("TextButton")
		btn.Size = UDim2.new(1, 0, 0, 34)
		btn.BackgroundColor3 = primary and ACCENT or SURFACE
		btn.BorderColor3 = primary and ACCENT or BORDER
		btn.BorderSizePixel = primary and 0 or 1
		btn.Text = label
		btn.TextColor3 = primary and Color3.new(1, 1, 1) or TEXT
		btn.Font = Enum.Font.GothamSemibold
		btn.TextSize = 12
		btn.LayoutOrder = order
		btn.Parent = body
		local corner = Instance.new("UICorner")
		corner.CornerRadius = UDim.new(0, 6)
		corner.Parent = btn
		btn.MouseButton1Click:Connect(onClick)
		return btn
	end

	local function refresh()
		statusTabBtn.TextColor3 = activeTab == "status" and TEXT or MUTED
		permTabBtn.TextColor3 = activeTab == "perms" and TEXT or MUTED
		actTabBtn.TextColor3 = activeTab == "activity" and TEXT or MUTED
		clearBody()

		if activeTab == "status" then
			local card = addCard(132, 1)
			local label = Instance.new("TextLabel")
			label.Size = UDim2.fromScale(1, 1)
			label.BackgroundTransparency = 1
			label.TextColor3 = bridge.status == "connected" and OK_COLOR or TEXT
			label.Font = Enum.Font.Gotham
			label.TextSize = 11
			label.TextWrapped = true
			label.TextXAlignment = Enum.TextXAlignment.Left
			label.TextYAlignment = Enum.TextYAlignment.Top
			local companionState = bridge.port and ("localhost:" .. tostring(bridge.port)) or "Not detected"
			label.Text = string.format(
				"Status: %s\nAI Client: %s\nCompanion: %s\nProject: %s\nLast Sync: %s\nTools Ready: 40+ Luau handlers%s",
				string.upper(string.sub(bridge.status, 1, 1)) .. string.sub(bridge.status, 2),
				bridge.selectedAI,
				companionState,
				game.Name,
				bridge.lastCommunication or "Never",
				bridge.lastError and ("\nNote: " .. bridge.lastError) or ""
			)
			label.Parent = card

			local codeInput = Instance.new("TextBox")
			codeInput.Size = UDim2.new(1, 0, 0, 34)
			codeInput.BackgroundColor3 = SURFACE
			codeInput.BorderColor3 = BORDER
			codeInput.PlaceholderText = "Enter 6-digit pairing code"
			codeInput.PlaceholderColor3 = MUTED
			codeInput.Text = codeText
			codeInput.TextColor3 = TEXT
			codeInput.Font = Enum.Font.RobotoMono
			codeInput.TextSize = 13
			codeInput.ClearTextOnFocus = false
			codeInput.LayoutOrder = 2
			codeInput.Parent = body
			codeInput:GetPropertyChangedSignal("Text"):Connect(function()
				codeText = codeInput.Text
			end)

			addButton(bridge.status == "connected" and "Reconnect" or "Connect", true, 3, function()
				bridge:pair(codeText)
				refresh()
			end)
			addButton("Test connection", false, 4, function()
				bridge:discover()
				refresh()
			end)
			addButton("Disconnect", false, 5, function()
				bridge:disconnect()
				refresh()
			end)
		elseif activeTab == "perms" then
			local function addToggle(text: string, value: boolean, order: number, onToggle)
				local btn = addButton(
					string.format("%s: %s", text, value and "ON" or "OFF"),
					false,
					order,
					function()
						onToggle()
						refresh()
					end
				)
				btn.TextColor3 = value and OK_COLOR or WARN
			end

			addToggle("Read access (inspect & search)", permissions.allowRead, 1, function()
				permissions.allowRead = not permissions.allowRead
			end)
			addToggle("Write access (create & edit)", permissions.allowWrite, 2, function()
				permissions.allowWrite = not permissions.allowWrite
			end)
			addToggle("Approve sensitive actions", permissions.requireApprovalForSensitive, 3, function()
				permissions.requireApprovalForSensitive = not permissions.requireApprovalForSensitive
			end)

			local note = addCard(58, 4)
			local nl = Instance.new("TextLabel")
			nl.Size = UDim2.fromScale(1, 1)
			nl.BackgroundTransparency = 1
			nl.TextWrapped = true
			nl.TextXAlignment = Enum.TextXAlignment.Left
			nl.TextColor3 = WARN
			nl.Font = Enum.Font.Gotham
			nl.TextSize = 11
			nl.Text = "Automatic publishing is permanently blocked. Publish manually in Roblox Studio."
			nl.Parent = note
		else
			if #permissions.activity == 0 then
				local empty = addCard(52, 1)
				local el = Instance.new("TextLabel")
				el.Size = UDim2.fromScale(1, 1)
				el.BackgroundTransparency = 1
				el.TextColor3 = MUTED
				el.Font = Enum.Font.Gotham
				el.TextSize = 11
				el.Text = "No AI tool activity recorded in this Studio session yet."
				el.TextWrapped = true
				el.Parent = empty
			else
				for i, entry in ipairs(permissions.activity) do
					if i > 15 then break end
					local item = addCard(48, i)
					local il = Instance.new("TextLabel")
					il.Size = UDim2.fromScale(1, 1)
					il.BackgroundTransparency = 1
					il.TextColor3 = entry.status == "completed" and TEXT or WARN
					il.Font = Enum.Font.RobotoMono
					il.TextSize = 10
					il.TextWrapped = true
					il.TextXAlignment = Enum.TextXAlignment.Left
					il.Text = string.format("[%s] %s (%s)\n%s", entry.timestamp, entry.toolName, entry.status, entry.summary)
					il.Parent = item
				end
			end
		end
	end

	statusTabBtn.MouseButton1Click:Connect(function() activeTab = "status"; refresh() end)
	permTabBtn.MouseButton1Click:Connect(function() activeTab = "perms"; refresh() end)
	actTabBtn.MouseButton1Click:Connect(function() activeTab = "activity"; refresh() end)

	bridge:onChanged(refresh)
	refresh()

	return {
		refresh = refresh,
		destroy = function()
			root:Destroy()
		end,
	}
end

return WidgetUI
