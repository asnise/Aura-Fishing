--!strict
-- Daily quests (C7), shared by server and client. Pool: Config/Quests. Numbers: Features.Quests.
--   profile.Quests = { Day = dayKey, List = { {Id, Progress, Claimed} }, Milestones = { [id] = {Progress, Claimed} }, Unclaimed = bool }
--   Unclaimed = some quest or milestone is done but not claimed (Main Menu red dot).
--   Milestones (Config/QuestMilestones): a quest whose value is "quests of the group done", reset with the day.

local Registry = require(script.Parent.Registry)

local CFG = Registry.Features.Quests

export type QuestState = {
	Index: number,
	Id: string,
	Text: string,
	Progress: number,
	Target: number,
	Done: boolean,
	Claimed: boolean,
	RewardGems: number,
	Icon: string?,
}

local Quests = {}

export type MilestoneState = QuestState & { IsMilestone: boolean, Sub: string }

-- Day number that changes at ResetHourUTC.
function Quests.DayKey(now: number?): number
	return math.floor(((now or os.time()) - CFG.ResetHourUTC * 3600) / 86400)
end

-- Seconds until the next reset.
function Quests.ResetsIn(now: number?): number
	local t = now or os.time()
	local nextReset = (Quests.DayKey(t) + 1) * 86400 + CFG.ResetHourUTC * 3600
	return math.max(0, nextReset - t)
end

function Quests.Reward(questId: string): number
	local q = Registry.Quests[questId]
	return (q and q.RewardGems) or CFG.RewardGems
end

function Quests.Text(questId: string): string
	local q = Registry.Quests[questId]
	if not q then
		return "?"
	end
	return (string.gsub(q.Text, "{n}", tostring(q.Target)))
end

-- What the UI shows. Empty list if today's quests were not rolled yet (server does that on join).
function Quests.State(profile: any): { QuestState }
	local out = {}
	local pq = profile.Quests
	if not pq or pq.Day ~= Quests.DayKey() then
		return out
	end
	for i, e in pq.List do
		local q = Registry.Quests[e.Id]
		if q then
			table.insert(out, {
				Index = i,
				Id = e.Id,
				Text = Quests.Text(e.Id),
				Progress = math.min(e.Progress, q.Target),
				Target = q.Target,
				Done = e.Progress >= q.Target,
				Claimed = e.Claimed == true,
				RewardGems = Quests.Reward(e.Id),
				Icon = q.Icon,
			})
		end
	end
	return out
end

-- Quests of today's list that reached their target (a milestone saved before it existed starts from this).
function Quests.DoneCount(pq: any): number
	local n = 0
	for _, e in pq.List do
		local q = Registry.Quests[e.Id]
		if q and e.Progress >= q.Target then
			n += 1
		end
	end
	return n
end

-- Milestone quests of today (same fields as QuestState; Index = the milestone id, which ClaimQuest accepts).
-- Target for "QuestsDone" is the size of today's quest list. Empty until the day's quests are rolled.
function Quests.Milestones(profile: any): { MilestoneState }
	local out = {}
	local pq = profile.Quests
	if not pq or pq.Day ~= Quests.DayKey() or #pq.List == 0 then
		return out
	end
	local ids = {}
	for id in Registry.QuestMilestones do
		table.insert(ids, id)
	end
	table.sort(ids)
	for _, id in ids do
		local m = Registry.QuestMilestones[id]
		local e = pq.Milestones and pq.Milestones[id]
		local progress = if e then e.Progress else Quests.DoneCount(pq)
		local target = #pq.List
		table.insert(out, {
			Index = id :: any,
			Id = id,
			Text = m.Text,
			Sub = m.Sub,
			IsMilestone = true,
			Progress = math.min(progress, target),
			Target = target,
			Done = progress >= target,
			Claimed = e ~= nil and e.Claimed == true,
			RewardGems = m.RewardGems,
			Icon = m.Icon,
		})
	end
	return out
end

return Quests
