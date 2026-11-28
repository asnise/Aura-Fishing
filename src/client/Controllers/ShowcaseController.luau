--!strict
-- In-world "show off" card for any item (ShowcaseService). Anyone whose Player attribute Showcase is set gets a card floating beside their
-- head, visible to every player in range. It is a local BillboardGui, so it always faces the viewer's own camera (never seen from
-- behind, never turns with the shown player). It sits above the head and covers the name: the Roblox name, the rebirth title and
-- the VIP tag of that player are hidden while the card is up, so nothing is drawn over the card.

local HttpService = game:GetService("HttpService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Registry = require(Shared.Registry)

local New = require(script.Parent.Parent.UI.New)

local T = New.Theme
local CFG = Registry.GameConfig.Showcase
local localPlayer = Players.LocalPlayer

local ShowcaseController = {}

type Card = { Gui: BillboardGui, Scale: UIScale }
local cards: { [Player]: Card } = {}

local CARD_W = 250

local function line(parent: Instance, order: number, text: string, color: Color3, fill: Color3?)
	New("TextLabel", {
		Size = UDim2.new(1, 0, 0, 22),
		BackgroundColor3 = fill or T.Panel,
		BackgroundTransparency = if fill then 0 else 1,
		Text = text,
		TextColor3 = color,
		FontFace = T.FontBadge,
		TextSize = New.FigmaSize(T.FontBadge, 14),
		TextXAlignment = if fill then Enum.TextXAlignment.Center else Enum.TextXAlignment.Left,
		LayoutOrder = order,
		Parent = parent,
		[New.Children] = if fill then { New.Corner(999) } else nil,
	})
end

local function build(player: Player, data: any): (BillboardGui?, UIScale?)
	if type(data.Icon) ~= "string" or type(data.Name) ~= "string" or type(data.Lines) ~= "table" then
		return nil, nil
	end
	local rarity = if data.Rarity then Registry.Rarities[data.Rarity] else nil
	local color = if rarity then rarity.Color else T.Gold
	local rarityText = if rarity then rarity.Name else (data.RarityText or "")
	local lineCount = math.min(#data.Lines, 8)
	local height = 96 + lineCount * 24 + (if lineCount > 0 then 8 else 0)

	local gui = New("BillboardGui", {
		Name = "ShowcaseCard",
		Size = UDim2.fromOffset(CARD_W, height),
		LightInfluence = 0,
		MaxDistance = CFG.Distance,
		SizeOffset = Vector2.new(0, 0.5), -- the card's bottom edge sits on the anchor, whatever its height
		StudsOffsetWorldSpace = Vector3.new(0, 1.3, 0), -- just above the head
		ResetOnSpawn = false,
		AlwaysOnTop = false,
	}) :: BillboardGui
	local scale = New("UIScale", { Parent = gui }) :: UIScale

	local panel = New.Panel({ Name = "Panel", Size = UDim2.fromScale(1, 1), BackgroundColor3 = T.Panel, Radius = 22, Parent = gui })
	New.Padding(12).Parent = panel
	New("UIListLayout", { Padding = UDim.new(0, 2), SortOrder = Enum.SortOrder.LayoutOrder, Parent = panel })

	local head = New("Frame", { Name = "Head", Size = UDim2.new(1, 0, 0, 54), BackgroundTransparency = 1, LayoutOrder = 1, Parent = panel })
	local icon = New.Image({ Name = "Icon", Key = data.Icon, Size = UDim2.fromOffset(54, 54), Fallback = T.PanelLight, Parent = head })
	New.ApplyImage(icon)
	New("TextLabel", {
		Name = "Owner", Position = UDim2.fromOffset(62, 0), Size = UDim2.new(1, -62, 0, 16), BackgroundTransparency = 1,
		Text = `{player.DisplayName} is showing`, TextColor3 = T.SubText, FontFace = T.FontBadge, TextSize = New.FigmaSize(T.FontBadge, 11),
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = head,
	})
	New("TextLabel", {
		Name = "Name", Position = UDim2.fromOffset(62, 16), Size = UDim2.new(1, -62, 0, 24), BackgroundTransparency = 1,
		Text = data.Name, TextColor3 = color, FontFace = T.Font, TextSize = New.FigmaSize(T.Font, 18),
		TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = head,
	})
	New("TextLabel", {
		Name = "Rarity", Position = UDim2.fromOffset(62, 38), Size = UDim2.new(1, -62, 0, 16), BackgroundTransparency = 1,
		Text = string.upper(rarityText), TextColor3 = color, FontFace = T.FontBadge, TextSize = New.FigmaSize(T.FontBadge, 12),
		TextXAlignment = Enum.TextXAlignment.Left, Parent = head,
	})

	for i = 1, lineCount do
		local entry = data.Lines[i]
		local tone = entry.Tone
		local fill: Color3? = if tone == "Prefix" then T.Sky elseif tone == "Suffix" then T.Gem elseif tone == "Bad" then T.Bad else nil
		line(panel, i + 1, tostring(entry.Text), if fill then Color3.new(1, 1, 1) else T.Text, fill)
	end
	return gui, scale
end

-- Hides / restores that player's name tags while their card is up (RebirthTitle, VipNameTag, default Roblox name).
local function setNameHidden(player: Player, hidden: boolean)
	local character = player.Character
	local head = character and character:FindFirstChild("Head")
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if head then
		for _, tag in { "RebirthTitle", "VipNameTag" } do
			local gui = head:FindFirstChild(tag)
			if gui and gui:IsA("BillboardGui") then
				gui.Enabled = not hidden
			end
		end
	end
	if humanoid then
		humanoid.DisplayDistanceType = if hidden or player:GetAttribute("Pass_VIP") == true then Enum.HumanoidDisplayDistanceType.None else Enum.HumanoidDisplayDistanceType.Viewer
	end
end

local function remove(player: Player)
	local card = cards[player]
	if card then
		card.Gui:Destroy()
		cards[player] = nil
		setNameHidden(player, false)
	end
end

local function refresh(player: Player)
	remove(player)
	local json = player:GetAttribute("Showcase")
	local character = player.Character
	local root = character and character:FindFirstChild("HumanoidRootPart")
	if type(json) ~= "string" or not root or not root:IsA("BasePart") then
		return
	end
	local ok, data = pcall(HttpService.JSONDecode, HttpService, json)
	if not ok or type(data) ~= "table" then
		return
	end
	local gui, scale = build(player, data)
	if not gui or not scale then
		return
	end
	local head = character and character:FindFirstChild("Head")
	local anchor = if head and head:IsA("BasePart") then head else root
	gui.Adornee = anchor
	gui.Parent = anchor
	cards[player] = { Gui = gui, Scale = scale }
	setNameHidden(player, true)
end

local function watch(player: Player)
	player:GetAttributeChangedSignal("Showcase"):Connect(function()
		refresh(player)
	end)
	player.CharacterAdded:Connect(function()
		remove(player)
	end)
	if player:GetAttribute("Showcase") then
		task.defer(refresh, player)
	end
end

function ShowcaseController.Init()
	for _, player in Players:GetPlayers() do
		watch(player)
	end
	Players.PlayerAdded:Connect(watch)
	Players.PlayerRemoving:Connect(remove)

	-- Every frame: shrink each card with distance (a billboard already faces the camera).
	RunService.RenderStepped:Connect(function()
		local camera = workspace.CurrentCamera
		if not camera then
			return
		end
		for player, card in cards do
			local character = player.Character
			local root = character and character:FindFirstChild("HumanoidRootPart")
			if root and root:IsA("BasePart") then
				local distance = (camera.CFrame.Position - root.Position).Magnitude
				card.Scale.Scale = math.clamp(34 / math.max(distance, 1), 0.55, 1)
			end
		end
	end)
end

function ShowcaseController.IsShowing(id: string?): boolean
	return id ~= nil and localPlayer:GetAttribute("ShowcaseKey") == id
end

return ShowcaseController
