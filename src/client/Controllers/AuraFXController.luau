--!nonstrict
-- Aura VFX switch / quality / range (successor of the GDD 10.2 Low FX mode).

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local Workspace = game:GetService("Workspace")

local Remotes = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Remotes"))
local AuraProjectRenderer = require(script.Parent.AuraProjectRenderer)
local DataController = require(script.Parent.DataController)

local player = Players.LocalPlayer
local AuraFXController = {}

-- Aura VFX settings (saved in Settings.AuraVFXOn / AuraVFX / AuraRange):
--   On/Off      master switch for every aura, yours too
--   Quality     Low / Mid / High = how many particles + layers are drawn (no scene light on Low)
--   Range       Short / Mid / Long = how far away OTHER players' auras are drawn (yours is always drawn)
local DETAIL = { Low = 0.2, Mid = 0.5, High = 1 } -- particle scale passed to AuraProjectRenderer.mount
local RANGE = { Short = 40, Mid = 90, Long = 160 }
local enabled, quality, range = true, "High", "Long"
local projects = {}
local UPDATE_INTERVAL = 1 / 30

local function isOwn(inst: Instance): boolean
	local char = player.Character
	return char ~= nil and inst:IsDescendantOf(char)
end

local function shouldShow(own: boolean, distance: number): boolean
	return enabled and (own or distance <= RANGE[range])
end

local function apply(inst: Instance)
	if inst:IsA("ParticleEmitter") or inst:IsA("PointLight") then
		local vfx = inst:FindFirstAncestor("AuraVFX")
		if vfx then
			-- legacy emitter auras: master switch only (no quality / distance)
			(inst :: any).Enabled = enabled
		end
	end
end

local function applyAll()
	for _, d in Workspace:GetDescendants() do
		apply(d)
	end
	-- drop mounted auras so they remount with the new detail on the next update
	for _, record in projects do
		if record.handle then
			record.handle:Destroy()
			record.handle = nil
		end
	end
end

local function track(inst: Instance)
	if not inst:IsA("StringValue") or inst.Name ~= "AuraVFX" or inst:GetAttribute("AuraParticleProject") ~= true then
		return
	end
	local root = inst.Parent
	if root and root:IsA("BasePart") and root.Name == "HumanoidRootPart" and not projects[inst] then
		projects[inst] = { root = root, started = os.clock() }
	end
end

local function removeProject(inst: Instance)
	local record = projects[inst]
	if record then
		projects[inst] = nil
		if record.handle then record.handle:Destroy() end
	end
end

local function updateProjects()
	local now = os.clock()
	local camera = Workspace.CurrentCamera
	for marker, record in projects do
		if record.failed then continue end
		local distance = if camera then (record.root.Position - camera.CFrame.Position).Magnitude else math.huge
		if shouldShow(isOwn(marker), distance) then
			if not record.handle then
				local ok, handle = pcall(AuraProjectRenderer.mount, marker, record.root, DETAIL[quality])
				if not ok then
					record.failed = true
					warn("Aura project failed to load:", handle)
					continue
				end
				record.handle = handle
			end
			record.handle:Update(now - record.started)
		elseif record.handle then
			record.handle:Destroy()
			record.handle = nil
		end
	end
end

function AuraFXController.Init()
	Workspace.DescendantAdded:Connect(function(inst)
		apply(inst)
		track(inst)
	end)
	Workspace.DescendantRemoving:Connect(removeProject)
	for _, inst in Workspace:GetDescendants() do track(inst) end
	local accumulator = 0
	RunService.Heartbeat:Connect(function(dt)
		if not next(projects) then return end
		for _, record in projects do
			if record.handle then record.handle:Follow() end
		end
		accumulator += dt
		if accumulator >= UPDATE_INTERVAL then
			accumulator %= UPDATE_INTERVAL
			updateProjects()
		end
	end)
	DataController.Observe(function(profile)
		local s = profile.Settings
		-- old saves only have LowFX = true (reconcile fills AuraVFX with "High")
		local q = if s.LowFX == true and s.AuraVFX == "High" then "Low" else s.AuraVFX
		local on = s.AuraVFXOn ~= false
		if (DETAIL[q] and q ~= quality) or on ~= enabled or (RANGE[s.AuraRange] and s.AuraRange ~= range) then
			quality = DETAIL[q] and q or quality
			enabled = on
			range = RANGE[s.AuraRange] and s.AuraRange or range
			applyAll()
		end
	end)
end

function AuraFXController.GetEnabled(): boolean
	return enabled
end

function AuraFXController.GetQuality(): string
	return quality
end

function AuraFXController.GetRange(): string
	return range
end

-- Applies at once, then saves through the server (the profile is not re-synced for settings).
local function change(key: string, value: any)
	applyAll()
	task.spawn(function()
		Remotes.Func("SetSetting"):InvokeServer(key, value)
	end)
end

function AuraFXController.SetEnabled(on: boolean)
	if on ~= enabled then enabled = on; change("AuraVFXOn", on) end
end

function AuraFXController.SetQuality(level: string)
	if DETAIL[level] and level ~= quality then quality = level; change("AuraVFX", level) end
end

function AuraFXController.SetRange(level: string)
	if RANGE[level] and level ~= range then range = level; change("AuraRange", level) end
end

return AuraFXController
