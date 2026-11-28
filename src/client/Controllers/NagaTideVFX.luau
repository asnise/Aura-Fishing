--!strict

local ContentProvider = game:GetService("ContentProvider")
local HttpService = game:GetService("HttpService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Registry = require(Shared.Registry)
local payload = require(Shared.NagaTideParticleProject)
local Renderer = require(script.Parent.AuraProjectRenderer)

local NagaTideVFX = {}
local endsAt: number? = nil
local generation = 0
local unmount: (() -> ())? = nil
local texturesLoaded = false

local function preload(): boolean
	if texturesLoaded then
		return true
	end
	local loaded = true
	local images: { ImageLabel } = {}
	local ok = pcall(function()
		local project = HttpService:JSONDecode(payload)
		assert(#project.assets > 0)
		for _, asset in project.assets do
			local image = Instance.new("ImageLabel")
			image.Image = asset.texture
			table.insert(images, image)
		end
		ContentProvider:PreloadAsync(images, function(_, status)
			if status ~= Enum.AssetFetchStatus.Success then
				loaded = false
			end
		end)
	end)
	for _, image in images do
		image:Destroy()
	end
	texturesLoaded = ok and loaded
	return texturesLoaded
end

local function mount(center: Vector3, startsAt: number, expiresAt: number): () -> ()
	local anchor = Instance.new("Part")
	anchor.Name = "NagaTideVFX"
	anchor.Size = Vector3.one * 0.2
	-- The aura renderer measures its floor from the bottom of the root part.
	anchor.Position = center + Vector3.new(0, anchor.Size.Y / 2, 0)
	anchor.Anchored = true
	anchor.Transparency = 1
	anchor.CanCollide = false
	anchor.CanQuery = false
	anchor.CanTouch = false
	anchor.CastShadow = false

	local marker = Instance.new("StringValue")
	marker.Name = "ParticleProject"
	marker.Value = payload
	marker.Parent = anchor
	local handle = Renderer.mount(marker, anchor)
	anchor.Parent = Workspace

	local fallback: Model? = nil
	local fallbackAdded: RBXScriptConnection? = nil
	local restore: { () -> () } = {}
	local function hide(instance: Instance)
		if instance:IsA("BasePart") and (instance.Name == "Glow" or instance.Name == "Beacon") then
			local transparency = instance.LocalTransparencyModifier
			instance.LocalTransparencyModifier = 1
			table.insert(restore, function() instance.LocalTransparencyModifier = transparency end)
		elseif instance:IsA("ParticleEmitter") then
			local enabled = instance.Enabled
			instance.Enabled = false
			table.insert(restore, function() instance.Enabled = enabled end)
		elseif instance:IsA("PointLight") then
			local enabled = instance.Enabled
			instance.Enabled = false
			table.insert(restore, function() instance.Enabled = enabled end)
		end
	end
	local function releaseFallback()
		if fallbackAdded then
			fallbackAdded:Disconnect()
			fallbackAdded = nil
		end
		for _, reset in restore do
			reset()
		end
		table.clear(restore)
		fallback = nil
	end
	local function findFallback()
		local model = Workspace:FindFirstChild("TideEvent")
		local glow = if model and model:IsA("Model") then model:FindFirstChild("Glow") else nil
		if model and model:IsA("Model") and glow and glow:IsA("BasePart") and (glow.Position - center).Magnitude < 1 then
			fallback = model
			fallbackAdded = model.DescendantAdded:Connect(hide)
			for _, instance in model:GetDescendants() do
				hide(instance)
			end
		end
	end
	local connection: RBXScriptConnection
	local function destroy()
		connection:Disconnect()
		releaseFallback()
		handle:Destroy()
		anchor:Destroy()
	end
	connection = RunService.Heartbeat:Connect(function()
		local now = Workspace:GetServerTimeNow()
		if now >= expiresAt then
			if unmount == destroy then
				unmount = nil
			end
			destroy()
			return
		end
		if fallback and not fallback.Parent then
			releaseFallback()
		end
		if not fallback then
			findFallback()
		end
		handle:Update(math.max(0, now - startsAt))
	end)
	return destroy
end

function NagaTideVFX.SetState(state: any)
	local expiresAt = if state.Active == true and state.Id == "NagaTide" then state.EndsAt else nil
	if endsAt == expiresAt then
		return
	end
	endsAt = expiresAt
	generation += 1
	if unmount then
		unmount()
		unmount = nil
	end
	local center = state.Center
	if payload == "" or type(expiresAt) ~= "number" or typeof(center) ~= "Vector3" then
		return
	end
	local token = generation
	local startsAt = expiresAt - Registry.TideEvents.Events.NagaTide.Duration
	task.spawn(function()
		if preload() and token == generation and Workspace:GetServerTimeNow() < expiresAt then
			unmount = mount(center, startsAt, expiresAt)
		end
	end)
end

return NagaTideVFX
