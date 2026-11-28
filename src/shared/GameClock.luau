--!strict
-- GameClock: the shared world time and the core for time based events (night fishing, dawn bonus, daily boss...).
-- Time is a pure function of workspace:GetServerTimeNow(), which Roblox keeps in sync across every client and every
-- server, so all players always see the same game time and a late joiner needs no data from the server.
-- Settings: Config/GameTime.
--
--   GameClock.Start()                       -- once per side (Services/TimeService, Controllers/TimeController)
--   GameClock.Hour()                        -- 0 <= h < 24 (float, 13.5 = 13:30)
--   GameClock.Phase()                       -- "Dawn" | "Day" | "Dusk" | "Night" (Config/GameTime.Phases)
--   GameClock.Day()                         -- 1, 2, 3 ... counted from Config/GameTime.Epoch
--   GameClock.Format()                      -- "13:30"
--   GameClock.SecondsUntilHour(21)          -- real seconds until the game clock reaches 21:00
--   GameClock.SecondsUntilPhase("Night")    -- real seconds until that phase begins (0 if it is on now)
--   GameClock.OnHour(21, function(day) end) -- every day at 21:00 game time; returns a connection
--   GameClock.OnPhase("Night", function(day) end)
--   GameClock.MinuteChanged / HourChanged / PhaseChanged / DayChanged  -- raw signals
-- Real-time (not game-time) events such as the tide event keep using GetServerTimeNow directly.

local Workspace = game:GetService("Workspace")
local RunService = game:GetService("RunService")

local Config = require(script.Parent.Config.GameTime)
local Signal = require(script.Parent.Util.Signal)

local GameClock = {}

GameClock.MinuteChanged = Signal.new() -- (hour: integer 0-23, minute: integer 0-59, day: number)
GameClock.HourChanged = Signal.new() -- (hour: integer 0-23, day: number)
GameClock.PhaseChanged = Signal.new() -- (phase: string, previous: string, day: number)
GameClock.DayChanged = Signal.new() -- (day: number)

local HOURS_PER_SECOND = 24 / Config.DayLengthSeconds -- game hours per real second

-- total game hours since the Epoch moment (can be fractional)
local function totalHours(): number
	return Config.StartHour + (Workspace:GetServerTimeNow() - Config.Epoch) * HOURS_PER_SECOND
end

local function phaseAt(hour: number): string
	for _, p in Config.Phases do
		if p.From <= p.To then
			if hour >= p.From and hour < p.To then
				return p.Name
			end
		elseif hour >= p.From or hour < p.To then
			return p.Name
		end
	end
	return Config.Phases[1].Name
end

function GameClock.Hour(): number
	return totalHours() % 24
end

function GameClock.Day(): number
	return math.floor(totalHours() / 24) + 1
end

function GameClock.Phase(): string
	return phaseAt(GameClock.Hour())
end

function GameClock.PhaseOf(hour: number): string
	return phaseAt(hour % 24)
end

function GameClock.Format(): string
	local h = GameClock.Hour()
	return string.format("%02d:%02d", math.floor(h), math.floor((h % 1) * 60))
end

function GameClock.SecondsUntilHour(hour: number): number
	return ((hour - GameClock.Hour()) % 24) / HOURS_PER_SECOND
end

function GameClock.SecondsUntilPhase(name: string): number
	for _, p in Config.Phases do
		if p.Name == name then
			if phaseAt(GameClock.Hour()) == name then
				return 0
			end
			return GameClock.SecondsUntilHour(p.From)
		end
	end
	error(`GameClock: unknown phase '{name}' (Config/GameTime.Phases)`)
end

function GameClock.OnHour(hour: number, fn: (day: number) -> ()): Signal.Connection
	return GameClock.HourChanged:Connect(function(h, day)
		if h == hour then
			fn(day)
		end
	end)
end

function GameClock.OnPhase(name: string, fn: (day: number) -> ()): Signal.Connection
	return GameClock.PhaseChanged:Connect(function(phase, _, day)
		if phase == name then
			fn(day)
		end
	end)
end

-- Polls every frame (cheap) and fires the signals when a boundary is crossed. After a long hitch the hours in
-- between still fire one by one (at most a day's worth), so scheduled events are not skipped.
local started = false
function GameClock.Start()
	if started then
		return
	end
	started = true
	local lastMinute = math.floor(totalHours() * 60)
	local lastPhase = GameClock.Phase()
	RunService.Heartbeat:Connect(function()
		local total = totalHours()
		local minute = math.floor(total * 60)
		if minute <= lastMinute then
			return
		end
		local fromHour = math.floor(lastMinute / 60)
		lastMinute = minute
		local toHour = math.floor(total)
		for h = math.max(fromHour + 1, toHour - 23), toHour do
			GameClock.HourChanged:Fire(h % 24, math.floor(h / 24) + 1)
			if h % 24 == 0 then
				GameClock.DayChanged:Fire(math.floor(h / 24) + 1)
			end
		end
		local hour = total % 24
		local day = math.floor(total / 24) + 1
		GameClock.MinuteChanged:Fire(math.floor(hour), math.floor((hour % 1) * 60), day)
		local phase = phaseAt(hour)
		if phase ~= lastPhase then
			GameClock.PhaseChanged:Fire(phase, lastPhase, day)
			lastPhase = phase
		end
	end)
end

return GameClock
