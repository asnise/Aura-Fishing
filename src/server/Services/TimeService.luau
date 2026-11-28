--!strict
-- Starts the shared world clock on the server so server systems can use GameClock (OnHour / OnPhase / Phase...).
-- Clients draw the sky themselves from the same clock (Controllers/TimeController), so no time is replicated.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local GameClock = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GameClock"))

local TimeService = {}

function TimeService.Init()
	GameClock.Start()
end

return TimeService
