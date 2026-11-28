--!strict

local CollectionService = game:GetService("CollectionService")
local ContentProvider = game:GetService("ContentProvider")
local HttpService = game:GetService("HttpService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Workspace = game:GetService("Workspace")

local payload = require(ReplicatedStorage:WaitForChild("Shared").HotspotParticleProject)
local Renderer = require(script.Parent.AuraProjectRenderer)

local HotspotVFX = {}
local TAG = "FishingHotspotVFX"

type Spot = { handle: Renderer.Handle, startedAt: number, destroy: () -> () }

local function preload(): boolean
	local images: { ImageLabel } = {}
	local loaded = true
	local ok = pcall(function()
		local project = HttpService:JSONDecode(payload)
		assert(#project.assets > 0)
		for _, asset in project.assets do
			local image = Instance.new("ImageLabel")
			image.Image = asset.texture
			table.insert(images, image)
		end
		ContentProvider:PreloadAsync(images, function(_, status)
			loaded = loaded and status == Enum.AssetFetchStatus.Success
		end)
	end)
	for _, image in images do
		image:Destroy()
	end
	return ok and loaded
end

function HotspotVFX.Init()
	if payload == "" then
		return
	end
	task.spawn(function()
		if not preload() then
			return
		end
		local spots: { [BasePart]: Spot } = {}
		local function mount(instance: Instance)
			if not instance:IsA("BasePart") or spots[instance] then
				return
			end
			local anchor = Instance.new("Part")
			anchor.Name = "HotspotVFX"
			anchor.Size = Vector3.one * 0.2
			-- The server disc is already centered 0.1 studs above the surface.
			anchor.Position = instance.Position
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
			anchor.Parent = instance
			local now = Workspace:GetServerTimeNow()
			local created = instance:GetAttribute("VFXStartedAt")
			local startedAt = if type(created) == "number" then created else now
			handle:Update(math.max(0, now - startedAt))
			local previousTransparency = instance.LocalTransparencyModifier
			local previousEmitters: { [ParticleEmitter]: boolean } = {}
			local function hideBubbles(child: Instance)
				if child:IsA("ParticleEmitter") and previousEmitters[child] == nil then
					previousEmitters[child] = child.Enabled
					child.Enabled = false
					child:Clear()
				end
			end
			instance.LocalTransparencyModifier = 1
			local added = instance.DescendantAdded:Connect(hideBubbles)
			for _, child in instance:GetDescendants() do
				hideBubbles(child)
			end
			local function destroy()
				added:Disconnect()
				handle:Destroy()
				anchor:Destroy()
				if instance:IsDescendantOf(Workspace) then
					instance.LocalTransparencyModifier = previousTransparency
					for emitter, enabled in previousEmitters do
						if emitter:IsDescendantOf(instance) then
							emitter.Enabled = enabled
						end
					end
				end
			end
			spots[instance] = { handle = handle, startedAt = startedAt, destroy = destroy }
		end
		CollectionService:GetInstanceAddedSignal(TAG):Connect(mount)
		CollectionService:GetInstanceRemovedSignal(TAG):Connect(function(instance)
			if instance:IsA("BasePart") then
				local spot = spots[instance]
				if spot then
					spots[instance] = nil
					spot.destroy()
				end
			end
		end)
		for _, instance in CollectionService:GetTagged(TAG) do
			mount(instance)
		end
		RunService.Heartbeat:Connect(function()
			local now = Workspace:GetServerTimeNow()
			for _, spot in spots do
				spot.handle:Update(math.max(0, now - spot.startedAt))
			end
		end)
	end)
end

return HotspotVFX
