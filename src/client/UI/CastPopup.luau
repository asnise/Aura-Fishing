--!nonstrict
-- Depth popup controller (see UI/Screens/CastPopup.luau). Opened by the HUD Depth icon button.
-- CastPopup.Open({ Get = () -> number, Max = () -> number, Set = (number) -> () })

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Registry = require(Shared.Registry)
local DepthLabel = require(Shared.Util.DepthLabel)
local DataController = require(script.Parent.Parent.Controllers.DataController)

local New = require(script.Parent.New)
local Baked = require(script.Parent.Baked)
local MenuManager = require(script.Parent.MenuManager)

local T = New.Theme
local CastPopup = {}

-- One pastel band per Registry.DepthZones entry (the config colours are dark scene colours).
local BAND_COLORS = {
	Color3.fromRGB(211, 236, 250),
	Color3.fromRGB(154, 212, 245),
	Color3.fromRGB(111, 176, 230),
	Color3.fromRGB(143, 134, 217),
	Color3.fromRGB(107, 95, 168),
}
local SHALLOW_PRESET, MID_PRESET = 20, 80

local gui: ScreenGui? = nil
local refs: any = nil
local opts: any = nil
local dragging = false
local lastDragAt = 0 -- os.clock() of the last drag input: a slider release must never count as a tap on the shield

local function zoneIndex(depth: number): number
	for i, z in Registry.DepthZones do
		if depth >= z.Min and depth <= z.Max then
			return i
		end
	end
	return #Registry.DepthZones
end

local function buildBands(max: number)
	for _, child in refs.Track:GetChildren() do
		if child.Name == "Band" then
			child:Destroy()
		end
	end
	local zones = Registry.DepthZones
	for i, zone in zones do
		if zone.Min >= max then
			break
		end
		local nextMin = if zones[i + 1] then zones[i + 1].Min else max
		local stop = math.min(nextMin, max)
		New("Frame", {
			Name = "Band",
			Position = UDim2.fromScale(zone.Min / max, 0),
			Size = UDim2.fromScale((stop - zone.Min) / max, 1),
			BackgroundColor3 = BAND_COLORS[i] or BAND_COLORS[#BAND_COLORS],
			BorderSizePixel = 0,
			ZIndex = 3,
			Parent = refs.Track,
		})
	end
end

-- Fish you can catch at this depth: { id, Fish } sorted by rarity tier then name.
local function fishAt(depth: number): { { Id: string, Fish: any } }
	local list = {}
	for id, fish in Registry.Fish do
		if depth >= fish.DepthMin and depth <= fish.DepthMax then
			table.insert(list, { Id = id, Fish = fish })
		end
	end
	table.sort(list, function(a, b)
		local ta, tb = Registry.Rarities[a.Fish.Rarity].Tier, Registry.Rarities[b.Fish.Rarity].Tier
		if ta ~= tb then
			return ta < tb
		end
		return a.Id < b.Id
	end)
	return list
end

-- "Fish at this depth" strip (design option A, Figma 3826:2503): Item Slot cards under the presets. A fish the player
-- never caught is the MysteryFish card: grey art + its rarity corner only. Built here (not in the baked screen) so an
-- older bake gets it too; the window grows to fit the rows.
local SLOT, SLOT_GAP, PER_ROW, STRIP_PAD = 78, 10, 5, 16
local strip: Frame? = nil
local stripKey = "" -- ids + discovered flags currently drawn; the strip is rebuilt only when this changes
local stripTop = 0

local function rarityCorner(parent: Instance, color: Color3)
	local leg = 30 / (2 * SLOT)
	New("Frame", {
		Name = "Rarity Corner",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = color,
		BorderSizePixel = 0,
		ZIndex = 5,
		Parent = parent,
		[New.Children] = {
			New.Corner(18),
			New("UIGradient", {
				Rotation = 45,
				Transparency = NumberSequence.new({
					NumberSequenceKeypoint.new(0, 0),
					NumberSequenceKeypoint.new(leg, 0),
					NumberSequenceKeypoint.new(leg + 0.002, 1),
					NumberSequenceKeypoint.new(1, 1),
				}),
			}),
		},
	})
end

local function renderStrip(depth: number)
	if not strip then
		return
	end
	local profile = DataController.Profile
	local dex = profile and profile.Fishdex or {}
	local list = fishAt(depth)
	local found = 0
	local keyParts = {}
	for i, entry in list do
		local known = dex[entry.Id] ~= nil
		keyParts[i] = entry.Id .. (if known then "+" else "-")
		if known then
			found += 1
		end
	end
	local key = table.concat(keyParts, ",")
	if key == stripKey then
		return
	end
	stripKey = key
	for _, child in strip:GetChildren() do
		child:Destroy()
	end
	for i, entry in list do
		local known = dex[entry.Id] ~= nil
		local col, row = (i - 1) % PER_ROW, (i - 1) // PER_ROW
		local card = New.Panel({
			Name = if known then entry.Id else "Mystery " .. entry.Fish.Rarity,
			Position = UDim2.fromOffset(col * (SLOT + SLOT_GAP), row * (SLOT + SLOT_GAP)),
			Size = UDim2.fromOffset(SLOT, SLOT),
			BackgroundColor3 = if known then Color3.new(1, 1, 1) else T.PanelLight,
			Radius = 18,
			ZIndex = 4,
			Parent = strip,
		})
		local pic = New.Image({
			Name = "Fish",
			Key = if known then "fish/" .. entry.Id else "fish/MysteryFish",
			Fallback = T.PanelLight,
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			Size = UDim2.fromOffset(SLOT - 18, SLOT - 18),
			ZIndex = 5,
			Parent = card,
		})
		New.ApplyImage(pic)
		rarityCorner(card, Registry.Rarities[entry.Fish.Rarity].Color)
	end
	local rows = math.max(1, math.ceil(#list / PER_ROW))
	local height = rows * SLOT + (rows - 1) * SLOT_GAP
	strip.Size = UDim2.fromOffset(PER_ROW * SLOT + (PER_ROW - 1) * SLOT_GAP, height)
	refs.Window.Size = UDim2.fromOffset(refs.Window.Size.X.Offset, stripTop + height + STRIP_PAD)
	refs.Species.Text = if #list == 0 then "No fish live here" else `Fish at this depth  |  {found} / {#list} found`
end

local function render()
	if not opts then
		return
	end
	local max = math.max(opts.Max(), 1)
	local depth = math.clamp(opts.Get(), 0, max)
	refs.Value.Text = DepthLabel.Format(depth)
	refs.Knob.Position = UDim2.new(depth / max, 0, 0.5, 0)
	local index = zoneIndex(depth)
	refs.ZoneLabel.Text = string.upper(Registry.DepthZones[index].Name)
	refs.Zone.BackgroundColor3 = BAND_COLORS[index] or BAND_COLORS[#BAND_COLORS]
	refs.Max.Text = `{DepthLabel.Format(max)} (line)`
	renderStrip(depth)

	local values = { Shallow = math.min(SHALLOW_PRESET, max), Mid = math.min(MID_PRESET, max), Max = max }
	local labels = { Shallow = "Shallow", Mid = "Mid", Max = "Max" }
	for name, value in values do
		local button = refs.Presets[name]
		button.Text = `{labels[name]} {DepthLabel.Format(value)}`
		New.SetButtonColor(button, if depth == value then T.Accent else T.PanelLight)
	end
end

local function setDepth(value: number)
	opts.Set(math.clamp(math.round(value), 0, math.max(opts.Max(), 1)))
	render()
end

local function dragTo(x: number)
	local track = refs.Track
	local width = track.AbsoluteSize.X
	if width <= 0 then
		return
	end
	setDepth(math.clamp((x - track.AbsolutePosition.X) / width, 0, 1) * math.max(opts.Max(), 1))
end

function CastPopup.Close()
	dragging = false
	opts = nil
	if gui then
		gui.Enabled = false
	end
	MenuManager.Closed("CastPopup")
end

function CastPopup.IsOpen(): boolean
	return gui ~= nil and gui.Enabled
end

local function ensure()
	if gui then
		return
	end
	local g = Baked.Get("CastPopup")
	local function find(path: string): any
		return Baked.Find(g, path)
	end
	New.FitWindow(find("Window")) -- a baked UIScale has no listeners
	for _, d in g:GetDescendants() do
		if d:IsA("UIStroke") then
			d:Destroy() -- no outlines on the Depth popup (older bakes still have them)
		end
	end
	refs = {
		Window = find("Window"),
		Shield = find("Shield"),
		Close = find("Window/Header/Close"),
		Value = find("Window/Value"),
		Zone = find("Window/Zone"),
		ZoneLabel = find("Window/Zone/Label"),
		Holder = find("Window/SliderHolder"),
		Track = find("Window/SliderHolder/Track"),
		Knob = find("Window/SliderHolder/Knob"),
		Max = find("Window/Scale/Max"),
		Species = find("Window/Species"),
		Presets = {
			Shallow = find("Window/Presets/Shallow"),
			Mid = find("Window/Presets/Mid"),
			Max = find("Window/Presets/Max"),
		},
	}
	-- Back Screen Overlay (same look as the menu backdrop / Sell All confirm), covering the whole screen
	g.IgnoreGuiInset = true
	refs.Shield.BackgroundColor3 = Color3.new(0, 0, 0)
	refs.Shield.BackgroundTransparency = 0.35
	-- a drag that starts on the slider and is released over the empty shield used to read as a tap outside and closed the popup
	refs.Holder.Active = true
	refs.Shield.Activated:Connect(function()
		if dragging or os.clock() - lastDragAt < 0.4 then
			return
		end
		CastPopup.Close()
	end)
	refs.Close.Activated:Connect(CastPopup.Close)
	for name, button in refs.Presets do
		button.Activated:Connect(function()
			if opts then
				local max = math.max(opts.Max(), 1)
				setDepth(if name == "Shallow" then math.min(SHALLOW_PRESET, max) elseif name == "Mid" then math.min(MID_PRESET, max) else max)
			end
		end)
	end

	-- Arrow buttons beside the readout: tap = 1 m, hold = keeps going (slow at first, then faster). Added here
	-- (not in the baked screen) so an older bake gets them too.
	local value = refs.Value
	local midY = value.Position.Y.Offset + value.Size.Y.Offset / 2
	local holdId = 0
	local function holdStep(delta: number)
		holdId += 1
		local id = holdId
		setDepth((opts and opts.Get() or 0) + delta)
		task.spawn(function()
			task.wait(0.4)
			local repeats = 0
			while holdId == id and opts do
				setDepth(opts.Get() + delta)
				repeats += 1
				task.wait(if repeats < 10 then 0.12 else 0.05)
			end
		end)
	end
	for _, spec in { { Name = "Less", Text = "<", Delta = -1, AnchorX = 0, X = value.Position.X.Offset + 14 }, { Name = "More", Text = ">", Delta = 1, AnchorX = 1, X = value.Position.X.Offset + value.Size.X.Offset - 14 } } do
		if not value.Parent:FindFirstChild(spec.Name) then
			local button = New.Button({
				Name = spec.Name,
				Text = spec.Text,
				TextSize = 28,
				BackgroundColor3 = T.PanelLight,
				AnchorPoint = Vector2.new(spec.AnchorX, 0.5),
				Position = UDim2.fromOffset(spec.X, midY),
				Size = UDim2.fromOffset(56, 44),
				ZIndex = 4,
				Parent = value.Parent,
			})
			button.InputBegan:Connect(function(input)
				if opts and (input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch) then
					holdStep(spec.Delta)
				end
			end)
		end
	end
	UserInputService.InputEnded:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
			holdId += 1 -- stops a running hold
		end
	end)

	stripTop = refs.Species.Position.Y.Offset + 28
	strip = New("Frame", {
		Name = "FishStrip",
		BackgroundTransparency = 1,
		Position = UDim2.fromOffset(refs.Species.Position.X.Offset, stripTop),
		Size = UDim2.fromOffset(0, 0),
		ZIndex = 3,
		Parent = refs.Window,
	}) :: Frame
	refs.Species.TextXAlignment = Enum.TextXAlignment.Left
	local function isPointer(input: InputObject): boolean
		return input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch
	end
	refs.Holder.InputBegan:Connect(function(input)
		if opts and isPointer(input) then
			dragging = true
			lastDragAt = os.clock()
			dragTo(input.Position.X)
		end
	end)
	UserInputService.InputChanged:Connect(function(input)
		if dragging and opts and (input.UserInputType == Enum.UserInputType.MouseMovement or input.UserInputType == Enum.UserInputType.Touch) then
			dragTo(input.Position.X)
		end
	end)
	UserInputService.InputEnded:Connect(function(input)
		if isPointer(input) then
			if dragging then
				lastDragAt = os.clock()
			end
			dragging = false
		end
	end)
	gui = g
end

function CastPopup.Open(options: any)
	MenuManager.WillOpen("CastPopup")
	ensure()
	stripKey = "" -- the Fishdex may have changed since last time
	opts = options
	buildBands(math.max(opts.Max(), 1))
	render()
	local screen = gui :: ScreenGui
	screen.Enabled = true
end

MenuManager.Register("CastPopup", { Layer = "Popup", Close = CastPopup.Close, IsOpen = CastPopup.IsOpen })

return CastPopup
