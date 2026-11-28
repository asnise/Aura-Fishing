--!strict
-- Depth text for UI: whole metres up to 1099 ("80m", "1099m"), then kilometres with one decimal ("1.1km", "2km").

local DepthLabel = {}

local MAX_METRES = 1099

function DepthLabel.Format(metres: number): string
	local n = math.round(metres)
	if n <= MAX_METRES then
		return `{n}m`
	end
	local km = string.format("%.1f", n / 1000)
	return `{string.gsub(km, "%.0$", "")}km`
end

return DepthLabel
