--!nonstrict
-- Inventory v2 (B21, Figma 18 FINAL "Bookmark Tabs"). Layout is baked into StarterGui.Inventory
-- (UI/Screens/Inventory); this controller fills it from the profile and talks to the server.
--   Open: HUD.InventoryRequested(tab?) (bag chip / key B / Main Menu Bag; "Auras" from the Main Menu Auras
--         tile) -> Toggle / OpenTab. NEW clears individually when seen or pressed.
--   Tabs (bookmarks on the left): All = bag stacks then baits | Fish | Rods | Lines | Auras | Baits | Treasure.
--         Rods / Lines / Auras list OWNED items only (auras behave like normal items, no locked slots).
--         Every tab shows empty "bubble" slots for free bag space (one viewport for Infinite Bag).
--   Grid: UI/VirtualGrid over Components.Clone("ItemSlot") (84px component scaled to 72 in a holder frame).
--         Pressing a slot selects it and opens UI/ItemDetail (Item Card) beside it; every action lives there.
--   Sort pill: Value / Rarity / Count / Name on bag tabs, Rarity / Name on gear + aura tabs.
--   Footer: Fish = "Total N" + SELL ALL (Modal confirm); Auras = "N owned" + ROLL AURA (Altar gacha page);
--           other tabs hide it and the grid grows to 4 rows.
--   Capacity pill UPGRADE -> Bag Upgrade popup: buys the next bag on the ladder (Buy "Bags" = auto equip);
--           at the top of the ladder it offers the Infinite Bag pass (Robux). Hidden once the bag is infinite.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local MarketplaceService = game:GetService("MarketplaceService")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Registry = require(Shared.Registry)
local Remotes = require(Shared.Remotes)
local Inventory = require(Shared.Inventory)
local Stats = require(Shared.Stats)
local Format = require(Shared.Util.Format)

local UI = script.Parent.Parent.UI
local New = require(UI.New)
local Baked = require(UI.Baked)
local MenuManager = require(UI.MenuManager)
local InventoryScreen = require(UI.Screens:WaitForChild("Inventory")) :: any
local Modal = require(UI.Modal)
local VirtualGrid = require(UI.VirtualGrid)
local ItemDetail = require(UI.ItemDetail)
local ItemSlots = require(UI.ItemSlots)
local HUD = require(script.Parent.HUDController)
local DataController = require(script.Parent.DataController)
local GachaPageController = require(script.Parent.GachaPageController)
local SoundController = require(script.Parent.SoundController)

local T = New.Theme

local InventoryController = {}

local TAB_W = InventoryScreen.TabWidth
local BAG_SORTS = { "Newest", "Value", "Rarity", "Weight", "Name" } -- Newest first: what you just got is on top
local GEAR_SORTS = { "Rarity", "Name" }
local GEAR = { Rods = { Kind = "Rod", Cat = "Rods" }, Lines = { Kind = "Line", Cat = "Lines" } }
local EMPTY = { Kind = "Empty" }
local NEW_DWELL_SECONDS = 0.6
local NEW_SCAN_INTERVAL = 0.1
local NEW_VISIBLE_FRACTION = 0.75

local gui: any = nil
local refs: any = nil
local isOpen = false
local tab = "All"
local sortIndex = { Bag = 1, Gear = 1 }
local busy = false
local infiniteBagPrice: number? = nil -- real Robux price of the Infinite Bag pass, fetched the first time the max-bag view opens
local selected: string? = nil -- key of the selected entry (card open)
local acknowledged: { [string]: boolean } = {}
local visibleSince: { [string]: number } = {}
local lastScan = 0
local grid: any = nil
local footerAction: (() -> ())? = nil
local shelfH = 0 -- height of the Highlights shelf above the grid (0 = hidden)
local firstNewIndex: number? = nil -- index (in the shown list) of the first unseen item

local function newToken(stack: any): string?
	local token = stack and stack.New
	return if type(token) == "string" and not acknowledged[token] then token else nil
end

local function observeNewSlots()
	if not isOpen or not gui.Enabled or refs.Upgrade.Visible or Modal.IsOpen() or selected then
		table.clear(visibleSince)
		return
	end
	local now = os.clock()
	if now - lastScan < NEW_SCAN_INTERVAL then
		return
	end
	lastScan = now

	local viewportTop = refs.Grid.AbsolutePosition.Y
	local viewportBottom = viewportTop + refs.Grid.AbsoluteWindowSize.Y
	local visibleNow = {}
	local batch = {}
	-- The active views include buffer rows. Count only loaded slots sufficiently inside the viewport.
	grid:ForEachVisible(function(holder, entry)
		local token = newToken(entry.Stack)
		if not token then
			return
		end
		local top = holder.AbsolutePosition.Y
		local height = holder.AbsoluteSize.Y
		local shown = math.min(viewportBottom, top + height) - math.max(viewportTop, top)
		local icon = holder.ItemSlot.Icon
		if height <= 0 or shown < height * NEW_VISIBLE_FRACTION or (icon.Image ~= "" and not icon.IsLoaded) then
			return
		end

		local since = visibleSince[token] or now
		if now - since >= NEW_DWELL_SECONDS then
			acknowledged[token] = true
			holder.ItemSlot.NewBadge.Visible = false
			table.insert(batch, token)
		else
			visibleNow[token] = since
		end
	end)
	visibleSince = visibleNow
	if #batch > 0 then
		Remotes.Event("BagSeen"):FireServer(batch)
	end
end

local function isBagTab(name: string): boolean
	return name == "All" or name == "Fish" or name == "Treasure" or name == "Baits"
end

local function sorts(): ({ string }, string)
	if isBagTab(tab) then
		return BAG_SORTS, "Bag"
	end
	return GEAR_SORTS, "Gear"
end

local function sortMode(): string
	local list, key = sorts()
	return list[sortIndex[key]] or list[1]
end

local function sellMultiplier(): number
	local stats = DataController.Stats
	return stats and stats.Values.SellMultiplier or 1
end

local function rarityTier(id: string?): number
	local r = id and Registry.Rarities[id]
	return r and r.Tier or 0
end

local function call(name: string, ...: any): (any, any, any)
	if busy then
		return nil, nil, nil
	end
	busy = true
	local ok, a, b, c = pcall(function(...)
		return Remotes.Func(name):InvokeServer(...)
	end, ...)
	busy = false
	if not ok then
		HUD.Notify("Something went wrong, try again", T.Bad)
		return nil, nil, nil
	end
	return a, b, c
end

-- Entries ------------------------------------------------------------------------------------------
-- entry = { Key, Kind (Fish/Treasure/Bait/Rod/Line/Aura), Id, UUID?, Stack?, Count?, Name, Rarity, Icon,
--           Value?, Weight?, Order?, Equipped?, Color?, Plus? }   (one entry per bag item)

local function sortEntries(out: { any })
	local mode = sortMode()
	table.sort(out, function(a, b)
		local ka, kb
		if mode == "Newest" then
			ka, kb = a.Order or 0, b.Order or 0 -- later in the bag = newer
		elseif mode == "Value" then
			ka, kb = a.Value or 0, b.Value or 0
		elseif mode == "Rarity" then
			ka, kb = rarityTier(a.Rarity), rarityTier(b.Rarity)
		elseif mode == "Weight" then
			ka, kb = a.Weight or 0, b.Weight or 0
		end
		if ka ~= nil and ka ~= kb then
			return ka > kb
		end
		if mode == "Name" and a.Name ~= b.Name then
			return a.Name < b.Name
		end
		return (a.Order or 0) < (b.Order or 0)
	end)
end

local function bagEntries(profile: any, kind: string?): { any }
	local mult = sellMultiplier()
	local out = {}
	local baseValues = nil
	for i, s in profile.Bag do
		if kind == nil or s.Kind == kind then
			local name, rarity, icon = Inventory.Describe(s)
			local isGear = s.Kind == "Rod" or s.Kind == "Line"
			if isGear and not baseValues then
				baseValues = Stats.Compute(profile).Values
			end
			table.insert(out, {
				Key = `bag|{s.UUID}`,
				Kind = s.Kind,
				Id = s.Id,
				UUID = s.UUID,
				Stack = s,
				Mutation = s.Mutation,
				Count = s.Count, -- chests only; fish / gear never show a count
				Weight = s.Weight,
				Name = name,
				Rarity = rarity,
				Icon = icon,
				Value = Inventory.SellValue(s, mult),
				Order = i,
				Equipped = Inventory.IsWorn(profile, s),
				Plus = s.Enhance,
				Tier = rarityTier(rarity),
				Upgrade = isGear and ItemSlots.IsUpgrade(profile, s, baseValues) or false,
				GodRoll = isGear and ItemSlots.IsGodRoll(s) or false,
			})
		end
	end
	sortEntries(out)
	return out
end

local function baitEntries(profile: any): { any }
	return ItemSlots.Baits(profile)
end

local function gearEntries(profile: any, g: any): { any }
	local out = ItemSlots.Gear(profile, g.Cat)
	sortEntries(out)
	return out
end

local function auraEntries(profile: any): { any }
	local out = ItemSlots.Auras(profile)
	sortEntries(out)
	return out
end

local function entriesFor(profile: any, name: string): { any }
	if name == "Fish" then
		return bagEntries(profile, "Fish")
	elseif name == "Treasure" then
		return bagEntries(profile, "Treasure")
	elseif name == "Baits" then
		return baitEntries(profile)
	elseif name == "Auras" then
		return auraEntries(profile)
	elseif GEAR[name] then
		return gearEntries(profile, GEAR[name])
	end
	local all = bagEntries(profile, nil)
	for _, e in baitEntries(profile) do
		table.insert(all, e)
	end
	return all
end

-- Bag upgrade --------------------------------------------------------------------------------------

-- Robux price on a button: Robux icon + number (the same look as New.RobuxButton). The content is added to
-- the baked button on first use; showRobux(btn, nil) hides it again so the normal text shows.
local function showRobux(btn: any, price: number?): ()
	local host = btn:FindFirstChild("Face") or btn
	local content = host:FindFirstChild("RobuxContent")
	if not content then
		if not price then
			return
		end
		content = New("Frame", {
			Name = "RobuxContent",
			Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1,
			ZIndex = btn.ZIndex + 1,
			Parent = host,
			[New.Children] = {
				New("UIListLayout", {
					FillDirection = Enum.FillDirection.Horizontal,
					HorizontalAlignment = Enum.HorizontalAlignment.Center,
					VerticalAlignment = Enum.VerticalAlignment.Center,
					Padding = UDim.new(0, 6),
					SortOrder = Enum.SortOrder.LayoutOrder,
				}),
			},
		})
		New.Image({ Name = "RobuxIcon", Key = "icon_robux", Tint = btn.TextColor3, Size = UDim2.fromOffset(22, 22), LayoutOrder = 1, ZIndex = btn.ZIndex + 1, Parent = content })
		New("TextLabel", {
			Name = "Price",
			Size = UDim2.fromOffset(0, 22),
			AutomaticSize = Enum.AutomaticSize.X,
			BackgroundTransparency = 1,
			TextColor3 = btn.TextColor3,
			FontFace = btn.FontFace,
			TextSize = 18,
			LayoutOrder = 2,
			ZIndex = btn.ZIndex + 1,
			Parent = content,
		})
	end
	content.Visible = price ~= nil
	if price then
		content.Price.Text = tostring(price)
		btn.Text = ""
		local label = btn:FindFirstChild("Face") and btn.Face:FindFirstChild("Label")
		if label then
			label.Text = "" -- Text was already "" on first open, so no change signal cleared the stale "MAX" label
		end
	end
end

local function closeUpgrade()
	if refs then
		refs.Upgrade.Visible = false
	end
end

local function openUpgrade()
	local profile = DataController.Profile
	if not profile then
		return
	end
	local ladder = Inventory.BagLadder()
	local curCap = Inventory.BagCapacity(profile.Equipped.Bags) -- the coin ladder, whatever the Infinite pass says
	local owned = Inventory.IsInfinite(profile)
	local nextId = Inventory.NextBag(profile)
	local u = refs.UpgradeRefs
	showRobux(u.Confirm, nil) -- back to the normal text; the Infinite Bag view below turns it on again
	-- ladder: shop bags (coins) + Bottomless at the end (Infinite Bag pass, a separate Robux purchase); next step = sky ring
	for i = 1, 6 do
		local tier = u.Ladder:FindFirstChild("Tier" .. i)
		if tier then
			local id = ladder[i]
			local isLast = id == nil and i == #ladder + 1
			tier.Visible = id ~= nil or isLast
			local ring = tier.Tile:FindFirstChild("Ring")
			if id then
				New.SetImageKey(tier.Icon, `equipment/{id}`, T.PanelLight)
				tier.Cap.Text = tostring(Inventory.BagCapacity(id))
				local reached = Inventory.BagCapacity(id) <= curCap
				tier.Icon.ImageTransparency = if reached then 0 else 0.35
				if ring then
					ring.Color = if id == nextId then T.SkyLip elseif reached then T.Good else T.Track
				end
			elseif isLast then
				New.SetImageKey(tier.Icon, "equipment/BottomlessBag", T.Gem)
				tier.Cap.Text = "Inf"
				if ring then
					ring.Color = if owned then T.Good else T.Track
				end
			end
		end
	end
	-- Two buttons only (Cancel / Upgrade). The Infinite Bag pass is sold in the Store, not here:
	-- owning it, or reaching the top of the coin ladder, turns UPGRADE into a disabled MAX.
	if nextId and not owned then
		local bag = Registry.Equipment.Bags.Items[nextId]
		u.Slots.Text = `{curCap} slots  ->  {New.Highlight(tostring(bag.Capacity) .. " slots", T.GoodLip)}`
		New.SetImageKey(u.Icon, `equipment/{nextId}`, T.Gold)
		local locked = bag.RequiredLevel and profile.Level < bag.RequiredLevel
		u.Note.Text = if locked
			then `{bag.Name} needs level {bag.RequiredLevel}.`
			else "Bags are upgrades: each one replaces the last, you never go back to a smaller bag."
		u.Confirm.Text = `UPGRADE  {Format.Number(bag.Price)}`
		local afford = profile[bag.Currency] >= bag.Price and not locked
		New.SetButtonColor(u.Confirm, if afford then T.Gold else T.Disabled, if afford then nil else T.DisabledText)
		refs.UpgradeAction = function()
			local ok, msg = call("Buy", "Bags", nextId)
			if msg then
				HUD.Notify(tostring(msg), if ok then T.Good else T.Bad)
			end
			if ok then
				closeUpgrade()
			end
		end
	else
		New.SetImageKey(u.Icon, if owned then "equipment/BottomlessBag" else `equipment/{profile.Equipped.Bags}`, if owned then T.Gem else T.Gold)
		u.Slots.Text = if owned then New.Highlight("Unlimited slots", T.GoodLip) else `{curCap} slots  (max)`
		u.Note.Text = if owned
			then "Max bag reached. Your bag will never fill up again."
			else "This is the biggest bag coins can buy. The Infinite Bag removes the limit for good."
		if owned then
			u.Confirm.Text = "MAX"
			New.SetButtonColor(u.Confirm, T.Disabled, T.DisabledText)
			refs.UpgradeAction = nil
		else
			-- top of the coin ladder: the button sells the Infinite Bag pass, priced in Robux
			local pass = Registry.Products.Passes.InfiniteBag
			New.SetButtonColor(u.Confirm, T.Good)
			showRobux(u.Confirm, infiniteBagPrice or pass.Price)
			local action
			action = function()
				closeUpgrade()
				Remotes.Event("PromptPass"):FireServer("InfiniteBag")
			end
			refs.UpgradeAction = action
			if not infiniteBagPrice and pass.PassId > 0 then
				task.spawn(function()
					local ok, info = pcall(function()
						return MarketplaceService:GetProductInfo(pass.PassId, Enum.InfoType.GamePass)
					end)
					if ok and info and type(info.PriceInRobux) == "number" then
						infiniteBagPrice = info.PriceInRobux
						if refs.UpgradeAction == action then -- dialog still showing this state
							showRobux(u.Confirm, infiniteBagPrice)
						end
					end
				end)
			end
		end
	end
	refs.Upgrade.Visible = true
end

-- Window -------------------------------------------------------------------------------------------

local function selectEntry(e: any, view: GuiObject)
	if selected == e.Key then
		selected = nil
		ItemDetail.Hide()
	else
		selected = e.Key
		ItemDetail.Show({ Kind = e.Kind, Id = e.Id, UUID = e.UUID }, view)
	end
	grid:Refresh()
end

-- Scrolls the grid to an entry and opens its card (Highlights shelf).
local function focusEntry(e: any, index: number)
	grid:ScrollToIndex(index, "center")
	task.defer(function()
		RunService.Heartbeat:Wait()
		RunService.Heartbeat:Wait()
		local found = nil
		grid:ForEachVisible(function(view, item)
			if item.Key == e.Key then
				found = view
			end
		end)
		if found and selected ~= e.Key then
			selectEntry(e, found)
		end
	end)
end

-- Up to 6 notable items above the grid: tap one to jump to it. Hidden when nothing is notable.
local SHELF_H = 56
local SHELF_ENABLED = false
local function updateShelf(entries: { any })
	local list = {}
	-- Highlights shelf removed by request; flip SHELF_ENABLED to bring it back.
	if SHELF_ENABLED and (tab == "All" or tab == "Fish" or tab == "Rods" or tab == "Lines" or tab == "Treasure") then
		for i, e in entries do
			if e.Kind ~= "Bait" and e.Kind ~= "Aura" then
				local p = ItemSlots.NotablePriority(e, newToken(e.Stack) ~= nil)
				if p > 0 then
					table.insert(list, { E = e, P = p, I = i })
				end
			end
		end
		table.sort(list, function(a, b)
			if a.P ~= b.P then
				return a.P > b.P
			end
			return a.I < b.I
		end)
	end
	local shown = math.min(#list, 6)
	shelfH = if shown > 0 then SHELF_H else 0
	local shelf = refs.Shelf
	shelf.Visible = shown > 0
	for _, c in shelf.Row:GetChildren() do
		if c:IsA("GuiButton") then
			c:Destroy()
		end
	end
	for k = 1, shown do
		local item = list[k]
		local rarity = item.E.Rarity and Registry.Rarities[item.E.Rarity]
		local b = New("TextButton", {
			Name = "Pick" .. k,
			Size = UDim2.fromOffset(44, 44),
			BackgroundColor3 = Color3.new(1, 1, 1),
			Text = "",
			AutoButtonColor = false,
			LayoutOrder = k,
			Parent = shelf.Row,
			[New.Children] = { New.Corner(12), New.Stroke(if rarity then rarity.Color else T.Track, 2) },
		})
		New.Image({ Key = item.E.Icon, Fallback = T.PanelLight, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(36, 36), Parent = b })
		New.ApplyImages(b)
		b.Activated:Connect(function()
			focusEntry(item.E, item.I)
		end)
	end
end

local function setTab(name: string)
	if tab == name then
		return
	end
	tab = name
	SoundController.Play("ui_click")
	table.clear(visibleSince)
	selected = nil
	ItemDetail.Hide()
	refs.Grid.CanvasPosition = Vector2.zero
	InventoryController.Refresh()
end

local function sellAll()
	local profile = DataController.Profile
	if not profile then
		return
	end
	local total, count, mutated = Inventory.SellAllPreview(profile, sellMultiplier())
	if count == 0 then
		HUD.Notify("No fish to sell", T.Bad)
		return
	end
	ItemDetail.Hide()
	Modal.Confirm({
		Title = `Sell all {count} fish?`,
		Message = `You'll get {New.Highlight(Format.Number(total) .. " coins")}.`
			.. (if mutated > 0 then ` {mutated} fish with mutations are included.` else "")
			.. (function()
				local bonus = Inventory.HotBonus(profile, sellMultiplier())
				return if bonus > 0 then ` Hot fish bonus {New.Highlight("+" .. Format.Number(bonus), T.BadLip)}.` else ""
			end)()
			.. " Treasure chests stay in your bag.",
		ConfirmText = "Sell",
		ConfirmColor = T.Gold,
		Icon = "ui/status/sell_bag",
		IconColor = T.Gold,
	}, function()
		local ok, msg = call("SellAll")
		if msg then
			HUD.Notify(tostring(msg), if ok then T.Gold else T.Bad)
		end
		InventoryController.Refresh()
	end)
end

local function ensure()
	if gui then
		return
	end
	gui = Baked.Get("Inventory")
	gui.Enabled = false
	local root = Baked.Find(gui, "Root")
	local w = Baked.Find(root, "Window")
	local up = Baked.Find(gui, "BagUpgrade")
	up.BackgroundTransparency = 1 -- no black overlay (older bakes still have it)
	New.FitToScreen(Baked.Find(up, "Panel"), 24)
	refs = {
		Root = root,
		Window = w,
		Tabs = Baked.Find(root, "Tabs"),
		Used = Baked.Find(w, "Header/Capacity/Used"),
		Max = Baked.Find(w, "Header/Capacity/Max"),
		UpgradeButton = Baked.Find(w, "Header/Capacity/Upgrade"),
		Category = Baked.Find(w, "SubHeader/Category"),
		CountLabel = Baked.Find(w, "SubHeader/CountPill/Label"),
		Sort = Baked.Find(w, "SubHeader/Sort"),
		SortLabel = Baked.Find(w, "SubHeader/Sort/Label"),
		Grid = Baked.Find(w, "Grid"),
		Footer = Baked.Find(w, "Footer"),
		FooterInfo = Baked.Find(w, "Footer/Info"),
		FooterAction = Baked.Find(w, "Footer/Action"),
		FooterSecondary = Baked.Find(w, "Footer"):FindFirstChild("Secondary"), -- nil on an older bake
		Upgrade = up,
		UpgradeRefs = {
			Icon = Baked.Find(up, "Panel/Icon"),
			Slots = Baked.Find(up, "Panel/Slots"),
			Ladder = Baked.Find(up, "Panel/Ladder"),
			Note = Baked.Find(up, "Panel/Note"),
			Confirm = Baked.Find(up, "Panel/Buttons/Upgrade"),
		},
	}
	refs.MaxColor = refs.Max.TextColor3
	New.FitWindow(root, Vector2.new(600, 480))
	for _, c in refs.Grid:GetChildren() do
		if c:IsA("GuiObject") then
			c:Destroy() -- Figma sample slots
		end
	end
	Baked.Find(w, "Header/Close").Activated:Connect(InventoryController.Close)
	for _, t in InventoryScreen.Tabs do
		local name = t[1]
		Baked.Find(refs.Tabs, name).Activated:Connect(function()
			setTab(name)
		end)
	end
	refs.Sort.Activated:Connect(function()
		local list, key = sorts()
		sortIndex[key] = sortIndex[key] % #list + 1
		InventoryController.Refresh()
	end)
	if refs.FooterSecondary then
		refs.FooterSecondary.Activated:Connect(function()
			HUD.MenuRequested:Fire("Auras") -- stacks on the bag (MenuManager StackOn) -- the old Auras window = Aura Dex (every aura, found or not)
		end)
	end
	refs.FooterAction.Activated:Connect(function()
		local h = footerAction
		if h and not busy then
			h()
		end
	end)
	refs.UpgradeButton.Activated:Connect(openUpgrade)
	-- "NEW n" pill over the grid: one tap scrolls to the first item you have not looked at yet
	refs.GridY0 = refs.Grid.Position.Y.Offset
	refs.Shelf = New("Frame", {
		Name = "Shelf",
		Position = UDim2.fromOffset(refs.Grid.Position.X.Offset, refs.GridY0),
		Size = UDim2.fromOffset(refs.Grid.Size.X.Offset, SHELF_H - 6),
		BackgroundTransparency = 1,
		Visible = false,
		ZIndex = 5,
		Parent = refs.Window,
	})
	local shelfLabel = New.Text({ Name = "Label", Size = UDim2.fromOffset(78, 44), Text = "Highlights", TextSize = 12, TextColor3 = T.SubText, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 5, Parent = refs.Shelf })
	shelfLabel.TextScaled = false
	New("Frame", {
		Name = "Row",
		Position = UDim2.fromOffset(84, 0),
		Size = UDim2.new(1, -84, 0, 44),
		BackgroundTransparency = 1,
		ZIndex = 5,
		Parent = refs.Shelf,
		[New.Children] = { New("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), VerticalAlignment = Enum.VerticalAlignment.Center, SortOrder = Enum.SortOrder.LayoutOrder }) },
	})
	refs.NewJump = New.Button({
		Name = "NewJump",
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.fromOffset(refs.Grid.Position.X.Offset + refs.Grid.Size.X.Offset / 2, refs.Grid.Position.Y.Offset + 4),
		Size = UDim2.fromOffset(104, 30),
		Text = "NEW",
		TextSize = 14,
		BackgroundColor3 = T.Sky,
		Visible = false,
		ZIndex = 30,
		Parent = refs.Window,
	})
	refs.NewJump.Activated:Connect(function()
		if firstNewIndex and grid then
			grid:ScrollToIndex(firstNewIndex, "center")
		end
	end)
	Baked.Find(up, "Panel/Buttons/Cancel").Activated:Connect(closeUpgrade)
	refs.UpgradeRefs.Confirm.Activated:Connect(function()
		local h = refs.UpgradeAction
		if h and not busy then
			h()
		end
	end)

	grid = VirtualGrid.new(refs.Grid, {
		Create = function()
			return ItemSlots.NewCell(function(holder)
				local e = grid:ItemOf(holder)
				if e and e.Kind ~= "Empty" then
					local token = newToken(e.Stack)
					if token then
						acknowledged[token] = true
						Remotes.Event("BagSeen"):FireServer({ token })
					end
					selectEntry(e, holder)
				end
			end)
		end,
		Bind = function(holder, e)
			ItemSlots.Bind(holder, e, selected, newToken(e.Stack) ~= nil)
		end,
	})

	ItemDetail.Init({
		Profile = function()
			return DataController.Profile
		end,
		Stats = function()
			return DataController.Stats
		end,
		Notify = HUD.Notify,
		OpenTankPicker = function(id, mutation)
			require(script.Parent.EconomyController).OpenTankPicker(id, mutation)
		end,
		Changed = function()
			InventoryController.Refresh()
		end,
		Hidden = function()
			if selected then
				selected = nil
				if grid then
					grid:Refresh()
				end
			end
		end,
	})
end

local function updateTabs(profile: any)
	local newFish = 0
	for _, s in profile.Bag do
		if s.Kind == "Fish" and newToken(s) then
			newFish += 1
		end
	end
	for i, t in InventoryScreen.Tabs do
		local b = refs.Tabs[t[1]]
		local on = t[1] == tab
		local width = if on then TAB_W + 8 else TAB_W
		b.Size = UDim2.fromOffset(width, b.Size.Y.Offset)
		b.Position = UDim2.fromOffset(-width + 8, b.Position.Y.Offset)
		b.BackgroundColor3 = if on then T.Panel else T.PanelLight
		b.Dot.Visible = t[1] == "Fish" and newFish > 0 and not on
		b.Dot.Text = tostring(newFish)
		local _ = i
	end
end

local function updateFooter(profile: any, entries: { any })
	local show = tab == "Fish" or tab == "Auras"
	refs.Footer.Visible = show
	local h = if show then InventoryScreen.GridH.WithFooter else InventoryScreen.GridH.Full
	refs.Grid.Size = UDim2.fromOffset(refs.Grid.Size.X.Offset, h - shelfH)
	refs.Grid.Position = UDim2.new(refs.Grid.Position.X.Scale, refs.Grid.Position.X.Offset, 0, refs.GridY0 + shelfH)
	footerAction = nil
	if refs.FooterSecondary then
		refs.FooterSecondary.Visible = tab == "Auras"
	end
	if tab == "Fish" then
		local total, count = Inventory.SellAllPreview(profile, sellMultiplier())
		refs.FooterInfo.Text = `Total {Format.Number(total)}`
		refs.FooterAction.Text = "SELL ALL"
		New.SetButtonColor(refs.FooterAction, if count > 0 then T.Gold else T.Disabled, if count > 0 then nil else T.DisabledText)
		footerAction = sellAll
	elseif tab == "Auras" then
		refs.FooterInfo.Text = `{#entries} / {#Registry.SortedAuras()} found`
		refs.FooterAction.Text = "ROLL AURA"
		New.SetButtonColor(refs.FooterAction, T.Sky)
		footerAction = function()
			GachaPageController.Open("Altar") -- stacks on the bag (MenuManager StackOn)
		end
	end
end

function InventoryController.Refresh()
	if not isOpen or not gui then
		return
	end
	local profile = DataController.Profile
	if not profile then
		return
	end

	local used, cap = Inventory.Used(profile), Inventory.Capacity(profile)
	local infinite = Inventory.IsInfinite(profile)
	local full = used >= cap
	refs.Used.Text = tostring(used)
	refs.Max.Text = if infinite then "/ Inf" else `/ {cap}`
	refs.Used.TextColor3 = if full then T.Bad else T.Text
	refs.Max.TextColor3 = if full then T.Bad else refs.MaxColor
	refs.UpgradeButton.Visible = true -- also at the top: opens the "MAX" view

	updateTabs(profile)
	local entries = entriesFor(profile, tab)
	-- unseen items: the NEW pill jumps to the first one
	local newCount = 0
	firstNewIndex = nil
	for i, e in entries do
		if newToken(e.Stack) then
			newCount += 1
			firstNewIndex = firstNewIndex or i
		end
	end
	refs.NewJump.Visible = newCount > 0
	refs.NewJump.Text = `NEW {newCount}`
	refs.Category.Text = tab
	local isBag = tab == "All" or tab == "Fish" or tab == "Treasure"
	refs.CountLabel.Text = if tab == "All" or isBag
		then `{#entries} item{if #entries == 1 then "" else "s"}`
		else `{#entries} owned`
	refs.SortLabel.Text = `Sort: {sortMode()}`

	-- selection survives refreshes only while its entry still exists
	if selected then
		local found = false
		for _, e in entries do
			if e.Key == selected then
				found = true
				break
			end
		end
		if not found then
			selected = nil
			ItemDetail.Hide()
		end
	end

	updateShelf(entries)
	updateFooter(profile, entries)
	refs.NewJump.Position = UDim2.fromOffset(refs.Grid.Position.X.Offset + refs.Grid.Size.X.Offset / 2, refs.GridY0 + shelfH + 4)
	local viewportSlots = grid:CountFitting(refs.Grid.Size.Y.Offset)
	local emptySlots = if infinite then viewportSlots - #entries else cap - used
	for _ = 1, emptySlots do
		table.insert(entries, EMPTY)
	end
	-- always finish the last row with bubble placeholders (also when the bag is full or the list is longer than one viewport)
	local cols = grid:_columns()
	local partial = #entries % cols
	if partial > 0 then
		for _ = 1, cols - partial do
			table.insert(entries, EMPTY)
		end
	end
	grid:SetItems(entries)
	local canScroll = #entries > viewportSlots
	refs.Grid.ScrollingEnabled = canScroll
	if not canScroll then
		grid:ScrollToTop()
	end
	ItemDetail.Refresh()
	if refs.Upgrade.Visible then
		openUpgrade() -- prices / ladder after a purchase
	end
end

function InventoryController.IsOpen(): boolean
	return isOpen
end

function InventoryController.Open(tabName: string?)
	ensure()
	if tabName and refs.Tabs:FindFirstChild(tabName) and tab ~= tabName then
		tab = tabName
		table.clear(visibleSince)
		selected = nil
	end
	MenuManager.WillOpen("Inventory") -- also brings it back on top when already open
	if isOpen then
		InventoryController.Refresh()
		return
	end
	isOpen = true
	selected = nil
	table.clear(visibleSince)
	gui.Enabled = true
	refs.Grid.CanvasPosition = Vector2.zero
	InventoryController.Refresh()
end

function InventoryController.Close()
	if not isOpen then
		return
	end
	isOpen = false
	table.clear(visibleSince)
	selected = nil
	ItemDetail.Hide()
	closeUpgrade()
	if gui then
		gui.Enabled = false
	end
	MenuManager.Closed("Inventory")
end

function InventoryController.Toggle(tabName: string?)
	if isOpen and (tabName == nil or tabName == tab) then
		InventoryController.Close()
	else
		InventoryController.Open(tabName)
	end
end

function InventoryController.Init()
	HUD.InventoryRequested:Connect(InventoryController.Toggle)
	DataController.Changed:Connect(function(profile)
		if next(acknowledged) then
			local pending = {}
			for _, stack in profile.Bag do
				if stack.New and acknowledged[stack.New] then
					pending[stack.New] = true
				end
			end
			acknowledged = pending
		end
		InventoryController.Refresh()
	end)
	RunService.Heartbeat:Connect(observeNewSlots)
	task.spawn(ensure) -- find the baked screen early so the first open is instant
end

MenuManager.Register("Inventory", { Layer = "Main", Open = InventoryController.Open, Close = InventoryController.Close, IsOpen = InventoryController.IsOpen, Gui = function()
	return gui
end })

return InventoryController
