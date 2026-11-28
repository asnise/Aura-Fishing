--!strict
-- Quest milestones: a quest whose progress is "how many quests of a group are done".
-- Same shape as a normal quest (Kind + Target + progress value + reward), but the thing that raises its value is a
-- quest of the group completing, not a catch / sale / pull. One milestone per group, shown under that group's quests.
--
--   Group      : quest group it watches ("Daily" = the 3 daily quests of Features.Quests.PerDay)
--   Kind       : what raises the value (see QuestService.milestoneAdd)
--                "QuestsDone" = +1 each time a quest of the group reaches its target; Target = size of the group
--   RewardGems : paid on claim. Aura rolls cost GameConfig.AuraRollCost Gems, so 25 Gems = 5 rolls.
-- Add a milestone = add an entry (a new Group needs its own quest list in QuestService first).

export type Milestone = {
	Text: string,
	Sub: string,
	Group: string,
	Kind: string,
	RewardGems: number,
	Icon: string?,
}

local Milestones: { [string]: Milestone } = {
	DailyAll = {
		Text = "Daily Milestone",
		Sub = "Complete all daily quests",
		Group = "Daily",
		Kind = "QuestsDone",
		RewardGems = 25, -- 5 aura rolls
		Icon = "ui/icons/quests",
	},
}

return Milestones
