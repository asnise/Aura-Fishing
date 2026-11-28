--!strict
-- Timeline and atlas coordinates shared by the Roblox aura layer renderers.

local Playback = {}

export type Rect = { x: number, y: number, width: number, height: number }
export type Sheet = {
	columns: number, rows: number, margin: number, gap: number, crop: Rect?,
	first: number, last: number, fps: number, mode: string, reverse: boolean, normalize: boolean,
}
export type Timing = {
	start: number, duration: number, speed: number, offset: number,
	fadeIn: number, fadeOut: number,
}
export type Key = { time: number, value: number, mode: string, inSlope: number, outSlope: number, broken: boolean }
export type Track = { property: string, keys: { Key } }
export type Grid = {
	columns: number, rows: number, left: number, top: number,
	cellWidth: number, cellHeight: number, gap: number,
}

local function autoSlope(keys: { Key }, index: number): number
	local previous, key, following = keys[index - 1], keys[index], keys[index + 1]
	if not previous or not following then
		return 0
	end
	if (key.value - previous.value) * (following.value - key.value) <= 0 then
		return 0
	end
	return (following.value - previous.value) / math.max(1e-6, following.time - previous.time)
end

local function outSlope(keys: { Key }, index: number): number
	local key, following = keys[index], keys[index + 1]
	if key.mode == "free" then
		return key.outSlope
	elseif key.mode == "linear" and following then
		return (following.value - key.value) / math.max(1e-6, following.time - key.time)
	end
	return autoSlope(keys, index)
end

local function inSlope(keys: { Key }, index: number): number
	local key, previous = keys[index], keys[index - 1]
	if key.mode == "free" then
		return if key.broken then key.inSlope else key.outSlope
	elseif key.mode == "linear" and previous then
		return (key.value - previous.value) / math.max(1e-6, key.time - previous.time)
	end
	return autoSlope(keys, index)
end

-- Value of a keyframe track at a project time (auto / linear / step / free Hermite tangents).
function Playback.evalTrack(track: Track, time: number): number
	local keys = track.keys
	local count = #keys
	if count == 0 then
		return 0
	elseif time <= keys[1].time then
		return keys[1].value
	elseif time >= keys[count].time then
		return keys[count].value
	end
	local low, high = 1, count
	while high - low > 1 do
		local middle = (low + high) // 2
		if keys[middle].time <= time then
			low = middle
		else
			high = middle
		end
	end
	local first, second = keys[low], keys[high]
	if first.mode == "step" then
		return first.value
	end
	local span = second.time - first.time
	local s = (time - first.time) / span
	local m0, m1 = outSlope(keys, low) * span, inSlope(keys, high) * span
	local s2 = s * s
	local s3 = s2 * s
	return (2 * s3 - 3 * s2 + 1) * first.value + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * second.value + (s3 - s2) * m1
end

function Playback.findTrack(tracks: { Track }?, property: string): Track?
	if type(tracks) ~= "table" then
		return nil
	end
	for _, track in tracks do
		if track.property == property then
			return track
		end
	end
	return nil
end

-- Rotate a vector about the Y axis (same convention as the editor's parent / child layers).
function Playback.rotateY(vector: Vector3, degrees: number): Vector3
	local radians = math.rad(degrees)
	local cosine, sine = math.cos(radians), math.sin(radians)
	return Vector3.new(vector.X * cosine - vector.Z * sine, vector.Y, vector.X * sine + vector.Z * cosine)
end

function Playback.frameGrid(sheet: Sheet, width: number, height: number): Grid?
	local columns, rows = sheet.columns, sheet.rows
	if columns < 1 or rows < 1 then
		return nil
	end
	local crop, margin, gap = sheet.crop, sheet.margin, sheet.gap
	local left = (if crop then math.max(0, crop.x) else 0) + margin
	local top = (if crop then math.max(0, crop.y) else 0) + margin
	local right = (if crop then math.min(width, crop.x + crop.width) else width) - margin
	local bottom = (if crop then math.min(height, crop.y + crop.height) else height) - margin
	local cellWidth = (right - left - (columns - 1) * gap) / columns
	local cellHeight = (bottom - top - (rows - 1) * gap) / rows
	if not (cellWidth >= 1 and cellHeight >= 1) then
		return nil
	end
	return {
		columns = columns, rows = rows, left = left, top = top,
		cellWidth = cellWidth, cellHeight = cellHeight, gap = gap,
	}
end

function Playback.frameRect(grid: Grid, index: number): Rect?
	if index < 0 or index >= grid.columns * grid.rows or index % 1 ~= 0 then
		return nil
	end
	local column, row = index % grid.columns, math.floor(index / grid.columns)
	local left = grid.left + column * (grid.cellWidth + grid.gap)
	local top = grid.top + row * (grid.cellHeight + grid.gap)
	local x, y = math.round(left), math.round(top)
	return { x = x, y = y, width = math.round(left + grid.cellWidth) - x, height = math.round(top + grid.cellHeight) - y }
end

function Playback.framePlacement(rect: Rect, bounds: Rect?, maxHeight: number, anchorX: number, anchorY: number): (Rect, number, number, number)
	if type(bounds) ~= "table" or type(bounds.x) ~= "number" or type(bounds.y) ~= "number"
		or type(bounds.width) ~= "number" or type(bounds.height) ~= "number" or bounds.width <= 0 or bounds.height <= 0
		or bounds.x < rect.x or bounds.y < rect.y or bounds.x + bounds.width > rect.x + rect.width
		or bounds.y + bounds.height > rect.y + rect.height then
		return rect, anchorX, anchorY, 1
	end
	return bounds, (bounds.x - rect.x + bounds.width * anchorX) / rect.width,
		(bounds.y - rect.y + bounds.height * anchorY) / rect.height, math.clamp(maxHeight / bounds.height, 1, 1.65)
end

function Playback.frameIndex(sheet: Sheet, clock: number): number
	local length = sheet.last - sheet.first + 1
	local step = math.floor(clock * sheet.fps)
	local offset = 0
	if sheet.mode == "once" then
		offset = math.clamp(step, 0, length - 1)
	elseif sheet.mode == "loop" then
		offset = step % length
	elseif sheet.mode == "pingpong" and length > 1 then
		local period = 2 * (length - 1)
		local phase = step % period
		offset = math.min(phase, period - phase)
	end
	return if sheet.reverse then sheet.last - offset else sheet.first + offset
end

function Playback.scaleProgress(sheet: Sheet, duration: number, clock: number, elapsed: number): number
	local length = sheet.last - sheet.first + 1
	if length > 1 and sheet.mode == "loop" then
		return (clock * sheet.fps % length) / length
	elseif length > 1 and sheet.mode == "pingpong" then
		local period = 2 * (length - 1)
		local phase = clock * sheet.fps % period
		return math.min(phase, period - phase) / (length - 1)
	end
	return elapsed / duration
end

function Playback.timingState(timing: Timing, time: number): (number?, number, number)
	local elapsed = time - timing.start
	if elapsed < 0 or elapsed > timing.duration then
		return nil, 0, elapsed
	end
	local fadeIn = if timing.fadeIn > 0 then elapsed / timing.fadeIn else 1
	local fadeOut = if timing.fadeOut > 0 then (timing.duration - elapsed) / timing.fadeOut else 1
	local opacity = math.min(1, fadeIn, fadeOut)
	if opacity <= 0 then
		return nil, 0, elapsed
	end
	return elapsed * timing.speed + timing.offset, opacity, elapsed
end

function Playback.playhead(duration: number, loop: boolean, elapsed: number): number
	local time = math.max(0, elapsed)
	return if loop then time % duration else math.min(duration, time)
end

function Playback.particleRange(rate: number, lifetime: number, burstSize: number, clock: number, limit: number, prewarm: boolean?): (number, number, number)
	if clock < 0 then
		return 0, 1, 0
	end
	local burst = if clock < lifetime then math.min(burstSize, limit) else 0
	local last = math.floor(clock * rate)
	local first = math.max(if prewarm then -math.huge else 1, math.floor((clock - lifetime) * rate) + 1, last - limit + burst + 1)
	return burst, first, last
end

function Playback.particleTravel(age: number, drag: number): (number, number)
	if drag > .0001 then
		local travel = (1 - math.exp(-age * drag)) / drag
		return travel, (age - travel) / drag
	end
	return age, age * age / 2
end

return Playback
