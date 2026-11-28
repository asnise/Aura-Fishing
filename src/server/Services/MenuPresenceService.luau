--!strict
-- Replicates "this player has a menu open" to everyone: the client reports it, the server sets the Player attribute
-- MenuOpen (read by Controllers/MenuPresenceController to draw the in-world screen and tilt the head).

local Players = game:GetService("Players")

local Remotes = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Remotes"))

local MenuPresenceService = {}

function MenuPresenceService.Init()
	Remotes.Event("MenuOpen").OnServerEvent:Connect(function(player, isOpen)
		if type(isOpen) == "boolean" and player:GetAttribute("MenuOpen") ~= isOpen then
			player:SetAttribute("MenuOpen", isOpen)
		end
	end)
	Players.PlayerRemoving:Connect(function(player)
		player:SetAttribute("MenuOpen", nil)
	end)
end

return MenuPresenceService
