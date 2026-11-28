--!strict
-- Shows who is in a menu: a translucent world-space screen floats in front of any other player whose Player attribute
-- MenuOpen is true, and every character with a menu open (you too) tips its head down to look at that screen.
-- The local menu state comes from UI/MenuManager and is reported to the server (MenuPresenceService).

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local Remotes = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Remotes"))
local New = require(script.Parent.Parent.UI.New)
local MenuManager = require(script.Parent.Parent.UI.MenuManager)

local T = New.Theme
local localPlayer = Players.LocalPlayer

local HEAD_PITCH = math.rad(16) -- how far the head tips down toward the screen
local SCREEN_OFFSET = CFrame.new(0, 1.4, -3.6) -- in front of the root part (-Z is forward)
local FADE_SPEED = 8

type Neck = { motor: Motor6D, base: CFrame, alpha: number }
local necks: { [Player]: Neck } = {}
local reported: boolean? = nil

local function newScreen(): BillboardGui
	local gui = Instance.new("BillboardGui")
	gui.Name = "MenuPresence"
	gui.Size = UDim2.fromScale(4, 2)
	gui.MaxDistance = 90
	gui.LightInfluence = 0
	gui.ResetOnSpawn = false
	local panel = New.Panel({
		Name = "Screen",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = T.Sky,
		BackgroundTransparency = 0.55,
		Parent = gui,
	})
	local stroke = panel:FindFirstChildOfClass("UIStroke")
	if stroke then
		stroke.Color = T.SkySoft
		stroke.Transparency = 0.2
		TweenService:Create(stroke, TweenInfo.new(1, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { Transparency = 0.7 }):Play()
	end
	New.Text({
		Size = UDim2.fromScale(1, 1),
		Text = "In menu",
		TextColor3 = T.OnAccent,
		MaxTextSize = 40,
		Parent = panel,
	})
	return gui
end

local function findNeck(character: Model): Motor6D?
	local neck = character:FindFirstChild("Neck", true)
	return if neck and neck:IsA("Motor6D") then neck else nil
end

local function refresh(player: Player)
	local character = player.Character
	local root = character and character:FindFirstChild("HumanoidRootPart")
	if not (character and root and root:IsA("BasePart")) then
		return
	end
	local open = player:GetAttribute("MenuOpen") == true
	-- floating screen (other players only; your own view stays clear)
	local existing = root:FindFirstChild("MenuPresenceAnchor")
	if open and player ~= localPlayer and not existing then
		local anchor = Instance.new("Attachment")
		anchor.Name = "MenuPresenceAnchor"
		anchor.CFrame = SCREEN_OFFSET
		anchor.Parent = root
		local gui = newScreen()
		gui.Adornee = anchor
		gui.Parent = anchor
	elseif not open and existing then
		existing:Destroy()
	end
	-- head tilt
	local motor = findNeck(character)
	local state = necks[player]
	if motor and (not state or state.motor ~= motor) then
		necks[player] = { motor = motor, base = motor.C0, alpha = 0 }
	end
end

local function watch(player: Player)
	player:GetAttributeChangedSignal("MenuOpen"):Connect(function()
		refresh(player)
	end)
	player.CharacterAdded:Connect(function()
		necks[player] = nil
		task.defer(refresh, player)
	end)
	if player.Character then
		refresh(player)
	end
end

local function report()
	local open = #MenuManager.OpenList() > 0
	if open ~= reported then
		reported = open
		Remotes.Event("MenuOpen"):FireServer(open)
	end
end

function MenuPresenceController_Init()
	for _, player in Players:GetPlayers() do
		watch(player)
	end
	Players.PlayerAdded:Connect(watch)
	Players.PlayerRemoving:Connect(function(player)
		necks[player] = nil
	end)
	MenuManager.Changed:Connect(function()
		task.defer(report) -- never prune the menu stack from inside WillOpen's own event
	end)
	RunService.RenderStepped:Connect(function(dt: number)
		local k = math.min(1, dt * FADE_SPEED)
		for player, neck in necks do
			local target = if player:GetAttribute("MenuOpen") == true then 1 else 0
			if neck.alpha ~= target or target == 1 then
				neck.alpha += (target - neck.alpha) * k
				if math.abs(target - neck.alpha) < 0.005 then
					neck.alpha = target
				end
				if neck.motor.Parent then
					neck.motor.C0 = neck.base * CFrame.Angles(-HEAD_PITCH * neck.alpha, 0, 0)
				end
			end
		end
	end)
end

return { Init = MenuPresenceController_Init }
