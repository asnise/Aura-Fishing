--!strict
-- Robux purchases (C13). Ids come from the Roblox website (Creator Hub → Monetization).
-- 0 = not created yet: the item still works through Dev commands (`grant pass <id>`,
-- `receipt <product>`), but cannot be bought for real.
--
-- Passes   : one-time Game Passes. Owned passes are a stat source (Stats.Collect), so
--            server and client compute the same stats. `Price` is display only (set it on the site).
-- Products : Developer Products (can be bought many times unless `OncePerPlayer`).
--            Rewards are granted by MonetizationService.ProcessReceipt, exactly once per receipt.
--   Reward Kind = "Gems" | "Coins" : Amount
--   Reward Kind = "Bait"           : Id (Equipment.Baits) x Amount
--   Reward Kind = "Item"           : Category + Id (permanent Equipment item, owned forever)
--   Reward Kind = "Boost"          : Id (GameConfig.Boosts) for Amount seconds (stacks on what is left)
-- Add a product: add an entry, create it on the site, paste the id.

export type Reward = { Kind: string, Amount: number?, Id: string?, Category: string? }

export type Pass = {
	Name: string,
	PassId: number,
	Price: number, -- Robux, display only
	Order: number,
	Description: string,
	Stats: { [string]: number }?,
	Mutations: { [string]: number }?,
}

export type Product = {
	Name: string,
	ProductId: number,
	Price: number, -- Robux, display only
	Order: number,
	Description: string?,
	OncePerPlayer: boolean?,
	Rewards: { Reward },
}

local Products: { Passes: { [string]: Pass }, Products: { [string]: Product } } = {
	Passes = {
		VIP = {
			Name = "VIP",
			PassId = 2094074714,
			Price = 149,
			Order = 1,
			Description = "+15% Luck, gold name tag, 12h offline Aquarium cap",
			Stats = { Luck = 0.15, OfflineCapHours = 8 },
		},
		AutoFishPro = {
			Name = "Auto-Fish Pro",
			PassId = 2094398695,
			Price = 249,
			Order = 2,
			Description = "-25% Auto Wait and x1.25 Auto value (still below Manual x1.5)",
			Stats = { AutoSpeed = 0.25, AutoMultiplier = 0.25 },
		},
		InfiniteBag = {
			Name = "Infinite Bag",
			PassId = 2094482688,
			Price = 349,
			Order = 3,
			Description = "Never fill your bag again", -- effect: C6
		},
		ExtraCast = {
			Name = "Extra Cast",
			PassId = 0,
			Price = 199,
			Order = 4,
			Description = "Fish with two lines at once.",
		},
		TradeLicense = {
			Name = "Trade License",
			PassId = 2092411225,
			Price = 75,
			Order = 5,
			Description = "Send trade requests to other players.",
		},
	},
	Products = {
		GemsSmall = {
			Name = "25 Gems",
			ProductId = 3732771844,
			Price = 25,
			Order = 1,
			Rewards = { { Kind = "Gems", Amount = 25 } },
		},
		GemsMedium = {
			Name = "110 Gems",
			ProductId = 3732772008,
			Price = 99,
			Order = 2,
			Rewards = { { Kind = "Gems", Amount = 110 } },
		},
		GemsLarge = {
			Name = "300 Gems",
			ProductId = 3732772134,
			Price = 249,
			Order = 3,
			Rewards = { { Kind = "Gems", Amount = 300 } },
		},
		StarterPack = {
			Name = "Starter Pack",
			ProductId = 3733362354,
			Price = 49,
			Order = 4,
			OncePerPlayer = true,
			Description = "100 Gems, 50 Shrimp and the Sweetheart Rod",
			Rewards = {
				{ Kind = "Gems", Amount = 100 },
				{ Kind = "Bait", Id = "Shrimp", Amount = 50 },
				{ Kind = "Item", Category = "Rods", Id = "SweetheartRod" },
			},
		},
		BoostCoins = {
			Name = "2x Coins",
			ProductId = 3733362467,
			Price = 39,
			Order = 5,
			Rewards = { { Kind = "Boost", Id = "Coins", Amount = 7200 } },
		},
		BoostPearls = {
			Name = "2x Pearls",
			ProductId = 3733362542,
			Price = 39,
			Order = 6,
			Rewards = { { Kind = "Boost", Id = "Pearls", Amount = 7200 } },
		},
		-- Big-spender packs. ProductId = 0 until created on the site (shows "coming soon").
		-- Gem rate gets better with size: 1.3 / 1.4 / 1.5 gems per Robux (small packs above: 1.0-1.2).
		GemsXL = {
			Name = "650 Gems",
			ProductId = 3736108713,
			Price = 499,
			Order = 7,
			Rewards = { { Kind = "Gems", Amount = 650 } },
		},
		GemsMega = {
			Name = "2,100 Gems",
			ProductId = 3736108818,
			Price = 1499,
			Order = 8,
			Rewards = { { Kind = "Gems", Amount = 2100 } },
		},
		GemsUltra = {
			Name = "6,000 Gems",
			ProductId = 3736108893,
			Price = 3999,
			Order = 9,
			Rewards = { { Kind = "Gems", Amount = 6000 } },
		},
		BoostDaily = {
			Name = "Daily Boost Pack",
			ProductId = 3736108975,
			Price = 149,
			Order = 10,
			Description = "8h of 2x Coins and 2x Pearls",
			Rewards = {
				{ Kind = "Boost", Id = "Coins", Amount = 28800 },
				{ Kind = "Boost", Id = "Pearls", Amount = 28800 },
			},
		},
		DeepSeaPack = {
			Name = "Deep Sea Pack",
			ProductId = 3736109379,
			Price = 449,
			Order = 11,
			OncePerPlayer = true,
			Description = "300 Gems, 20 Squid Bait, 50 Pearl Bait and 4h of both 2x boosts",
			Rewards = {
				{ Kind = "Gems", Amount = 300 },
				{ Kind = "Bait", Id = "SquidBait", Amount = 20 },
				{ Kind = "Bait", Id = "PearlBait", Amount = 50 },
				{ Kind = "Boost", Id = "Coins", Amount = 14400 },
				{ Kind = "Boost", Id = "Pearls", Amount = 14400 },
			},
		},
		WhalePack = {
			Name = "Whale Pack",
			ProductId = 3736109425,
			Price = 999,
			Order = 12,
			OncePerPlayer = true,
			Description = "1,000 Gems, 100 Pearl Bait, 50 Storm Bait, 5 Summon Bait and 24h of both 2x boosts",
			Rewards = {
				{ Kind = "Gems", Amount = 1000 },
				{ Kind = "Bait", Id = "PearlBait", Amount = 100 },
				{ Kind = "Bait", Id = "StormBait", Amount = 50 },
				{ Kind = "Bait", Id = "SummonBait", Amount = 5 },
				{ Kind = "Boost", Id = "Coins", Amount = 86400 },
				{ Kind = "Boost", Id = "Pearls", Amount = 86400 },
			},
		},
		-- Starter-style one-time offers (contents are a first guess: tune after playtesting)
		AnglerPack = {
			Name = "Angler Pack",
			ProductId = 3736109748,
			Price = 99,
			Order = 13,
			OncePerPlayer = true,
			Description = "150 Gems, 100 Shrimp and 30 Glow Grub",
			Rewards = {
				{ Kind = "Gems", Amount = 150 },
				{ Kind = "Bait", Id = "Shrimp", Amount = 100 },
				{ Kind = "Bait", Id = "GlowGrub", Amount = 30 },
			},
		},
		LuckyPack = {
			Name = "Lucky Pack",
			ProductId = 3736109790,
			Price = 149,
			Order = 14,
			OncePerPlayer = true,
			Description = "200 Gems, 60 Glow Grub and 4h of 2x Coins",
			Rewards = {
				{ Kind = "Gems", Amount = 200 },
				{ Kind = "Bait", Id = "GlowGrub", Amount = 60 },
				{ Kind = "Boost", Id = "Coins", Amount = 14400 },
			},
		},
		AquariumPack = {
			Name = "Aquarium Pack",
			ProductId = 3736109910,
			Price = 199,
			Order = 15,
			OncePerPlayer = true,
			Description = "12h of 2x Pearls, 50,000 Coins and 100 Gems",
			Rewards = {
				{ Kind = "Boost", Id = "Pearls", Amount = 43200 },
				{ Kind = "Coins", Amount = 50000 },
				{ Kind = "Gems", Amount = 100 },
			},
		},
		AuraRoller = {
			Name = "Aura Roller",
			ProductId = 3736109845,
			Price = 249,
			Order = 16,
			OncePerPlayer = true,
			Description = "500 Gems and 3 Summon Bait",
			Rewards = {
				{ Kind = "Gems", Amount = 500 },
				{ Kind = "Bait", Id = "SummonBait", Amount = 3 },
			},
		},
	},
}

return Products
