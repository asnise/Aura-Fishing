--!strict
-- Drives the sky from the shared world clock: Lighting.ClockTime follows GameClock every frame, so every player
-- sees the same time of day. UI that shows the time listens to GameClock.MinuteChanged (not to ClockTime).

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")
local RunService = game:GetService("RunService")

local GameClock = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameClock"))

local TimeController = {}

function TimeController.Init()
	GameClock.Start()
	Lighting.ClockTime = GameClock.Hour()
	RunService.RenderStepped:Connect(function()
		Lighting.ClockTime = GameClock.Hour()
	end)
end

return TimeController
