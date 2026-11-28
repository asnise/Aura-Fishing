--!strict
-- In-game world clock (Shared/GameClock). Every player and every server derives the time from the same Roblox
-- server clock, so everyone sees the same hour. Tune the whole day cycle here; no code change needed.
--   DayLengthSeconds : real seconds for one full 24h game day (1 game day = DayLengthSeconds / 60 real minutes; 3600 = 60 min)
--   StartHour        : game hour at the Epoch moment (also where the day number starts counting)
--   Epoch            : unix time of "day 1, StartHour". Change it only to shift every player's time at once
--   Phases           : named parts of the day for events / UI. Hours are 0-24, a phase may wrap past midnight.
--                      Lookup uses From <= hour < To.

return {
	DayLengthSeconds = 3600, -- 60 real minutes per game day: one game minute = 2.5 s (was 1200 = 0.83 s, the clock ran too fast)
	StartHour = 6,
	Epoch = 1767225600, -- 2026-01-01 00:00:00 UTC
	Phases = {
		{ Name = "Dawn", From = 5, To = 7.5 },
		{ Name = "Day", From = 7.5, To = 17.5 },
		{ Name = "Dusk", From = 17.5, To = 20 },
		{ Name = "Night", From = 20, To = 5 }, -- wraps midnight
	},
}
