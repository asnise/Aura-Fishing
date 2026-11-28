--!nonstrict
-- "What is inside" popup for one-time packs, same look as the Starter Pack offer but built at runtime from
-- Products.Products[key].Rewards, so a new pack needs no baking. Starter Pack keeps its own baked modal.
-- PackModal.Open(productKey, iconKey, price, onBuy)

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Registry = require(Shared.Registry)

local New = require(script.Parent.New)
local MenuManager = require(script.Parent.MenuManager)
local ItemDetail = require(script.Parent.ItemDetail)

local T = New.Theme
local Products = Registry.Products

local PackModal = {}

local gui: ScreenGui? = nil
local refs: { [string]: any } = {}
local pendingBuy: (() -> ())? = nil

local TAP_SLOP = 12 -- px a finger may move and still count as a tap (not a scroll)

local HINTS = {
	Gems = "Spend Gems on Aura Altar rolls",
	Coins = "Buy gear and upgrades",
	Boost = "Stacks on any time you have left",
}

-- (icon key, label) for one reward, built from the config so it never goes stale.
local function rewardInfo(r): (string, string)
	local amount = r.Amount or 1
	if r.Kind == "Gems" then
		return "ui/status/gem", `{amount} Gems`
	elseif r.Kind == "Coins" then
		return "ui/status/coin", `{amount} Coins`
	elseif r.Kind == "Bait" then
		local name = string.gsub(r.Id, "(%l)(%u)", "%1 %2") -- "GlowGrub" -> "Glow Grub"
		return "equipment/" .. r.Id, `{name} x{amount}`
	elseif r.Kind == "Boost" then
		return "ui/shop/boost_" .. string.lower(r.Id), `{amount / 3600}h 2x {r.Id}`
	end
	local name = string.gsub(tostring(r.Id), "(%l)(%u)", "%1 %2") -- Item
	return "equipment/" .. tostring(r.Id), name
end

local function build(): ScreenGui
	local g = New("ScreenGui", {
		Name = "PackModal",
		ResetOnSpawn = false,
		IgnoreGuiInset = true,
		DisplayOrder = 25, -- below Item Detail (30) so tapped item cards show on top
		Enabled = false,
		ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	}) :: ScreenGui

	-- Like the Starter Pack popup: tapping the dim area or the window edge does nothing (only Later / Buy close it).
	New("TextButton", {
		Name = "Dim",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(61, 75, 92),
		BackgroundTransparency = 0.72,
		BorderSizePixel = 0,
		Text = "",
		AutoButtonColor = false,
		Active = true,
		ZIndex = 1,
		Parent = g,
	})

	local window = New.Panel({
		Name = "Window",
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromOffset(520, 540),
		Radius = 36,
		Clip = true,
		Active = true, -- swallow taps on the window itself
		ZIndex = 2,
		Parent = g,
	})
	New.Shadow(window, "slice_shadow_modal")
	New.FitToScreen(window)

	refs.Ribbon = New("Frame", {
		Name = "Ribbon",
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 26),
		Size = UDim2.fromOffset(132, 20),
		BackgroundColor3 = Color3.fromRGB(255, 158, 128),
		ZIndex = 4,
		Parent = window,
		[New.Children] = { New.Corner(999) },
	})
	New("TextLabel", {
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		Text = "ONE-TIME OFFER",
		TextColor3 = Color3.new(1, 1, 1),
		FontFace = T.FontBadge,
		TextSize = New.FigmaSize(T.FontBadge, 12),
		ZIndex = 5,
		Parent = refs.Ribbon,
	})

	refs.Image = New.Image({
		Name = "BundleImage",
		Key = "ui/shop/starter_bundle",
		Fallback = T.Accent,
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 54),
		Size = UDim2.fromOffset(120, 120),
		ZIndex = 4,
		Parent = window,
	})
	refs.Title = New.Title({
		Name = "Title",
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 178),
		Size = UDim2.fromOffset(460, 40),
		Text = "",
		TextSize = 34,
		TextColor3 = T.Text,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 4,
		Parent = window,
	})

	-- more rewards than fit: the list scrolls
	refs.Items = New("ScrollingFrame", {
		Name = "Items",
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 226),
		Size = UDim2.fromOffset(400, 212),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		ScrollBarThickness = 4,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ZIndex = 4,
		Parent = window,
		[New.Children] = {
			New("UIListLayout", {
				FillDirection = Enum.FillDirection.Vertical,
				Padding = UDim.new(0, 6),
				SortOrder = Enum.SortOrder.LayoutOrder,
			}),
		},
	})

	local footer = New("Frame", {
		Name = "Footer",
		AnchorPoint = Vector2.new(0, 1),
		Position = UDim2.new(0, 0, 1, 0),
		Size = UDim2.new(1, 0, 0, 93),
		BackgroundColor3 = T.PanelLight,
		ZIndex = 3,
		Parent = window,
		[New.Children] = { New.Corner(36) },
	})
	local row = New("Frame", {
		Name = "ButtonsRow",
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.new(1, -48, 0, 57),
		BackgroundTransparency = 1,
		ZIndex = 4,
		Parent = footer,
		[New.Children] = {
			New("UIListLayout", {
				FillDirection = Enum.FillDirection.Horizontal,
				HorizontalAlignment = Enum.HorizontalAlignment.Center,
				VerticalAlignment = Enum.VerticalAlignment.Center,
				Padding = UDim.new(0, 14),
				SortOrder = Enum.SortOrder.LayoutOrder,
			}),
		},
	})
	local later = New.Button({
		Name = "BtnLater",
		Size = UDim2.new(1, -126, 1, 0),
		BackgroundColor3 = T.PanelLight,
		TextColor3 = T.Text,
		Text = "Later",
		TextSize = 22,
		LayoutOrder = 1,
		ZIndex = 5,
		Parent = row,
	})
	if not later:FindFirstChildOfClass("UIStroke") then
		New.Stroke(T.Stroke, 1.5).Parent = later
	end
	refs.Buy = New.RobuxButton({
		Name = "BtnBuy",
		Size = UDim2.fromOffset(112, 57),
		BackgroundColor3 = T.Good,
		LayoutOrder = 2,
		ZIndex = 5,
		Parent = row,
	}, 0)

	New.ApplyImages(g)
	New.FitWindow(window)
	later.Activated:Connect(function()
		PackModal.Close()
	end)
	refs.Buy.Activated:Connect(function()
		local cb = pendingBuy
		PackModal.Close()
		if cb then
			cb()
		end
	end)

	g.Parent = Players.LocalPlayer:WaitForChild("PlayerGui")
	return g
end

local function fillRows(def)
	for _, c in refs.Items:GetChildren() do
		if c:IsA("Frame") then
			c:Destroy()
		end
	end
	for i, r in def.Rewards do
		local key, text = rewardInfo(r)
		local item = New("Frame", {
			Name = "ItemRow",
			Size = UDim2.new(1, -8, 0, 44),
			BackgroundColor3 = T.PanelLight,
			LayoutOrder = i,
			Active = true,
			ZIndex = 4,
			Parent = refs.Items,
			[New.Children] = { New.Corner(14) },
		})
		New.Image({
			Name = "Icon",
			Key = key,
			Fallback = T.Accent,
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 6, 0.5, 0),
			Size = UDim2.fromOffset(32, 32),
			ZIndex = 5,
			Parent = item,
		})
		local label = New("TextLabel", {
			Name = "Label",
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 48, 0.5, 0),
			Size = UDim2.new(1, -54, 0, 24),
			BackgroundTransparency = 1,
			Text = text,
			TextColor3 = T.Text,
			FontFace = T.FontBadge,
			TextSize = New.FigmaSize(T.FontBadge, 15),
			TextXAlignment = Enum.TextXAlignment.Left,
			ZIndex = 5,
			Parent = item,
		})
		-- Tap a row: items with a card open Item Detail; Gems / Coins / Boosts swap the text for a hint.
		-- It fires on release and only if the finger barely moved, so scrolling the list never opens a card.
		local pressAt: Vector3? = nil
		item.InputBegan:Connect(function(input)
			if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
				pressAt = input.Position
			end
		end)
		item.InputEnded:Connect(function(input)
			local from = pressAt
			pressAt = nil
			if not from or (input.Position - from).Magnitude > TAP_SLOP then
				return
			end
			if r.Kind == "Bait" then
				ItemDetail.Show({ Kind = "Bait", Id = r.Id, Info = true }, item)
			elseif r.Kind == "Item" then
				ItemDetail.Show({ Kind = if r.Category == "Rods" then "Rod" else "Line", Id = r.Id, Info = true }, item)
			else
				label.Text = if label.Text == text then HINTS[r.Kind] or text else text
			end
		end)
	end
	refs.Items.CanvasPosition = Vector2.zero
end

function PackModal.Close()
	pendingBuy = nil
	if gui then
		gui.Enabled = false
	end
	MenuManager.Closed("PackModal")
end

function PackModal.IsOpen(): boolean
	return gui ~= nil and gui.Enabled == true
end

function PackModal.Open(productKey: string, iconKey: string, price: number?, onBuy: (() -> ())?)
	local def = Products.Products[productKey]
	if not def then
		return
	end
	MenuManager.WillOpen("PackModal")
	local screen = if gui and gui.Parent then gui else build()
	gui = screen
	refs.Title.Text = def.Name
	refs.Ribbon.Visible = def.OncePerPlayer == true -- Gems and Boosts can be bought again, so no "one-time" tag
	refs.Image:SetAttribute("ImageKey", iconKey)
	New.ApplyImage(refs.Image)
	local priceLabel = refs.Buy.Face.Content.Price
	priceLabel.Text = tostring(price or def.Price)
	fillRows(def)
	pendingBuy = onBuy
	screen.Enabled = true
end

MenuManager.Register("PackModal", {
	Layer = "Modal",
	Close = PackModal.Close,
	IsOpen = PackModal.IsOpen,
})

return PackModal
