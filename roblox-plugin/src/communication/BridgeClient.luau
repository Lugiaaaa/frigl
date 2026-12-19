--!strict
-- Loopback HTTP client communicating with the FRIGL Local Companion.
-- Requires explicit 6-digit pairing exchange; no hardcoded secrets.

local HttpService = game:GetService("HttpService")

local PORT_START = 41780
local PORT_END = 41789
local POLL_INTERVAL_SECONDS = 0.75

export type BridgeStatus = "disconnected" | "connecting" | "connected" | "error"

local BridgeClient = {}
BridgeClient.__index = BridgeClient

function BridgeClient.new(onRequest)
	local self = setmetatable({}, BridgeClient)
	self.status = "disconnected" :: BridgeStatus
	self.port = nil :: number?
	self.sessionId = nil :: string?
	self.token = nil :: string?
	self.selectedAI = "Waiting for companion"
	self.lastCommunication = nil :: string?
	self.lastError = nil :: string?
	self._polling = false
	self._onRequest = onRequest
	self._listeners = {}
	return self
end

function BridgeClient:onChanged(callback)
	table.insert(self._listeners, callback)
end

function BridgeClient:_emit()
	for _, callback in ipairs(self._listeners) do
		task.spawn(callback, self)
	end
end

function BridgeClient:discover(): boolean
	self.lastError = nil
	for port = PORT_START, PORT_END do
		local ok, response = pcall(function()
			return HttpService:RequestAsync({
				Url = string.format("http://127.0.0.1:%d/frigl/discover", port),
				Method = "GET",
			})
		end)
		if ok and response.Success then
			local decodeOk, data = pcall(function()
				return HttpService:JSONDecode(response.Body)
			end)
			if decodeOk and data and data.service == "frigl-companion" then
				self.port = port
				self:_emit()
				return true
			end
		end
	end

	self.port = nil
	self.lastError = "FRIGL Companion isn't running. Start FRIGL to reconnect."
	self:_emit()
	return false
end

function BridgeClient:pair(pairingCode: string): (boolean, string?)
	if not self.port then
		local found = self:discover()
		if not found then
			return false, self.lastError
		end
	end

	self.status = "connecting"
	self.lastError = nil
	self:_emit()

	local ok, response = pcall(function()
		return HttpService:RequestAsync({
			Url = string.format("http://127.0.0.1:%d/frigl/pair", self.port :: number),
			Method = "POST",
			Headers = { ["Content-Type"] = "application/json" },
			Body = HttpService:JSONEncode({
				code = pairingCode,
				placeName = game.Name,
			}),
		})
	end)

	if not ok or not response.Success then
		self.status = "error"
		self.lastError = "Pairing failed. Verify Allow HTTP Requests is enabled and check the 6-digit code."
		self:_emit()
		return false, self.lastError
	end

	local data = HttpService:JSONDecode(response.Body)
	self.sessionId = data.sessionId
	self.token = data.token
	self.status = "connected"
	self.lastCommunication = os.date("%H:%M:%S")
	self:_startPolling()
	self:_emit()
	return true, nil
end

function BridgeClient:_startPolling()
	if self._polling then
		return
	end
	self._polling = true

	task.spawn(function()
		while self._polling and self.token and self.port do
			local ok, response = pcall(function()
				return HttpService:RequestAsync({
					Url = string.format("http://127.0.0.1:%d/frigl/poll", self.port :: number),
					Method = "GET",
					Headers = {
						["Authorization"] = "Bearer " .. (self.token :: string),
					},
				})
			end)

			if ok and response.Success then
				self.lastCommunication = os.date("%H:%M:%S")
				local data = HttpService:JSONDecode(response.Body)
				if data and data.request then
					local resultPayload = self._onRequest(data.request)
					pcall(function()
						HttpService:RequestAsync({
							Url = string.format("http://127.0.0.1:%d/frigl/result", self.port :: number),
							Method = "POST",
							Headers = {
								["Content-Type"] = "application/json",
								["Authorization"] = "Bearer " .. (self.token :: string),
							},
							Body = HttpService:JSONEncode(resultPayload),
						})
					end)
				end
			else
				self.status = "error"
				self.lastError = "Lost connection to FRIGL Companion."
				self._polling = false
				self:_emit()
				break
			end

			task.wait(POLL_INTERVAL_SECONDS)
		end
	end)
end

function BridgeClient:disconnect()
	self._polling = false
	if self.port and self.token then
		pcall(function()
			HttpService:RequestAsync({
				Url = string.format("http://127.0.0.1:%d/frigl/disconnect", self.port :: number),
				Method = "POST",
				Headers = {
					["Authorization"] = "Bearer " .. (self.token :: string),
				},
			})
		end)
	end
	self.token = nil
	self.sessionId = nil
	self.status = "disconnected"
	self:_emit()
end

return BridgeClient
