--!strict
-- Show off any item to nearby players. The client asks (ShowOff kind, key), the server checks the player really has it, builds a
-- small display snapshot and publishes it as Player attribute "Showcase" (JSON) so every client can draw the in-world card
-- (Controllers/ShowcaseController, a plain renderer: icon, name, rarity, text lines).
--   kind / key : Rod, Line, Fish, Treasure = bag item (key = UUID) | Bait, Bag, Aura, Species = Config id (key = id)
-- One show at a time per player: showing ANY item starts a CooldownSeconds cooldown for ALL items. It switches off by itself
-- after Seconds, when the same item is asked again, when another is shown (after the cooldown), or when the character is removed.

local HttpService = game:GetService("HttpService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Registry = require(Shared.Registry)
local Remotes = require(Shared.Remotes)
local Inventory = require(Shared.Inventory)
local Enhance = require(Shared.Enhance)
local AuraStars = require(Shared.AuraStars)
local Format = require(Shared.Util.Format)

local DataService = require(script.Parent.DataService)

local ShowcaseService = {}

local CFG = Registry.GameConfig.Showcase
local MAX_STAT_LINES = 3

local tokens: { [Player]: number } = {}
local lastAsk: { [Player]: number } = {}
local cooldownUntil: { [Player]: number } = {} -- GetServerTimeNow() when the player may show ANY item again

type Line = { Text: string, Tone: string } -- Tone: "Plain" | "Prefix" | "Suffix" | "Bad"
type Card = { Icon: string, Name: string, Rarity: string?, RarityText: string?, Lines: { Line } }

local function statLines(stats: { [string]: number }): { Line }
	local keys = {}
	for k in stats do
		if Registry.StatDefs[k] then
			table.insert(keys, k)
		end
	end
	table.sort(keys)
	local out: { Line } = {}
	for i = 1, math.min(#keys, MAX_STAT_LINES) do
		local k = keys[i]
		table.insert(out, { Text = Format.Stat(k, Registry.StatDefs[k], stats[k]), Tone = "Plain" })
	end
	return out
end

local function modLines(out: { Line }, list: { any }?, tone: string)
	if not list then
		return
	end
	for i, m in ipairs(list) do
		if i > 2 then
			break
		end
		table.insert(out, { Text = `{m.Name}  {Format.Mod(m.Stat, Registry.StatDefs, m.Value)}`, Tone = if m.Value < 0 then "Bad" else tone })
	end
end

-- The display card for what the player asked to show, or nil when they do not have it.
local function build(data: any, kind: string, key: string): Card?
	if kind == "Rod" or kind == "Line" then
		local item = Inventory.Find(data, key)
		local cat = if kind == "Rod" then "Rods" else "Lines"
		local def = if item and item.Kind == kind then Registry.Equipment[cat].Items[item.Id] else nil
		if not item or not def then
			return nil
		end
		local level = Enhance.Level(item)
		local lines = statLines(Enhance.ScaledStats(def.Stats, level))
		modLines(lines, item.Prefixes, "Prefix")
		modLines(lines, item.Suffixes, "Suffix")
		return { Icon = `equipment/{item.Id}`, Name = if level > 0 then `{def.Name} +{level}` else def.Name, Rarity = Registry.GearRarity(cat, item.Id), Lines = lines }
	elseif kind == "Fish" or kind == "Treasure" then
		local item = Inventory.Find(data, key)
		if not item or item.Kind ~= kind then
			return nil
		end
		local name, rarity, icon = Inventory.Describe(item)
		local lines: { Line } = {}
		if kind == "Fish" then
			local weight = item.Weight or 0
			if weight > 0 then
				table.insert(lines, { Text = string.format("%.2f kg", weight), Tone = "Plain" })
			end
			local mut = item.Mutation and Registry.Mutations[item.Mutation]
			if mut then
				table.insert(lines, { Text = `{mut.Name} x{mut.ValueMultiplier}`, Tone = "Suffix" })
			end
		else
			table.insert(lines, { Text = `x{item.Count or 1}`, Tone = "Plain" })
		end
		return { Icon = icon, Name = name, Rarity = rarity, Lines = lines }
	elseif kind == "Bait" then
		local def = Registry.Equipment.Baits.Items[key]
		local count = data.Consumables and data.Consumables.Baits and data.Consumables.Baits[key] or 0
		if not def or count <= 0 then
			return nil
		end
		local lines = statLines(def.Stats)
		table.insert(lines, { Text = `x{count}`, Tone = "Plain" })
		return { Icon = `equipment/{key}`, Name = def.Name, RarityText = "Bait", Lines = lines }
	elseif kind == "Bag" then
		local def = Registry.Equipment.Bags.Items[key]
		if not def or not (data.Owned.Bags and data.Owned.Bags[key] == true) then
			return nil
		end
		return { Icon = `equipment/{key}`, Name = def.Name, Rarity = Registry.GearRarity("Bags", key), Lines = { { Text = `{def.Capacity or 0} slots`, Tone = "Plain" } } }
	elseif kind == "Aura" then
		local def = Registry.Auras[key]
		if not def or data.Auras.Owned[key] == nil then
			return nil
		end
		return {
			Icon = `auras/{key}`,
			Name = def.Name,
			Rarity = def.Rarity,
			Lines = { { Text = `Stars {AuraStars.Stars(data, key)}`, Tone = "Plain" }, { Text = Format.Chance(def.Chance), Tone = "Plain" } },
		}
	elseif kind == "Species" then
		local f = Registry.Fish[key]
		local dex = data.Fishdex[key]
		if not f or not dex then
			return nil -- not caught yet: nothing to show
		end
		return {
			Icon = `fish/{key}`,
			Name = f.Name,
			Rarity = f.Rarity,
			Lines = { { Text = `Caught x{dex.Count}`, Tone = "Plain" }, { Text = string.format("Best %.2f kg", dex.Best or 0), Tone = "Plain" } },
		}
	end
	return nil
end

local function clear(player: Player)
	tokens[player] = (tokens[player] or 0) + 1
	player:SetAttribute("Showcase", nil)
	player:SetAttribute("ShowcaseKey", nil)
end

function ShowcaseService.Init()
	Remotes.Event("ShowOff").OnServerEvent:Connect(function(player, kind, key)
		local now = os.clock()
		if now - (lastAsk[player] or 0) < 0.8 then
			return
		end
		lastAsk[player] = now
		if kind == nil then
			clear(player)
			return
		end
		if type(kind) ~= "string" or type(key) ~= "string" then
			return
		end
		local id = `{kind}:{key}`
		if id == player:GetAttribute("ShowcaseKey") then
			clear(player) -- same item again = stop
			return
		end
		local waitFor = (cooldownUntil[player] or 0) - Workspace:GetServerTimeNow()
		if waitFor > 0 then
			Remotes.Event("Notify"):FireClient(player, `You can show off again in {math.ceil(waitFor / 60)} min`, Color3.fromRGB(224, 140, 60))
			return
		end
		local data = DataService.Get(player)
		local card = if data then build(data, kind, key) else nil
		if not card then
			return
		end
		tokens[player] = (tokens[player] or 0) + 1
		local mine = tokens[player]
		local untilAt = Workspace:GetServerTimeNow() + CFG.CooldownSeconds
		cooldownUntil[player] = untilAt
		player:SetAttribute("ShowcaseCooldown", untilAt) -- the Inventory button greys out every item until then
		player:SetAttribute("Showcase", HttpService:JSONEncode(card))
		player:SetAttribute("ShowcaseKey", id)
		task.delay(CFG.Seconds, function()
			if tokens[player] == mine then
				clear(player)
			end
		end)
	end)

	local function watch(player: Player)
		player.CharacterRemoving:Connect(function()
			clear(player)
		end)
	end
	for _, p in Players:GetPlayers() do
		watch(p)
	end
	Players.PlayerAdded:Connect(watch)
	Players.PlayerRemoving:Connect(function(player)
		tokens[player] = nil
		lastAsk[player] = nil
		cooldownUntil[player] = nil
	end)
end

return ShowcaseService
