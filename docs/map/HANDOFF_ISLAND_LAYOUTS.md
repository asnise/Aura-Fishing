# Aura Fishing World Layout Handoff

Use this handoff to block out the six C9 locations and understand where players arrive, walk, fish, and interact. The tables describe the placement and connections of the spaces shown in the concept images. The optional Naga Tide scene shows an encounter on the voyage between locations. [Concept image index](ISLAND_CONCEPT_PROMPTS.md)

In the world plan, north is `-Z`, east is `+X`, and up is `+Y`. Local directions in each section follow the layout drawn in its A image, with the forward edge of the view treated as south. Use the A views for footprint and adjacency. Use the B views to check what a player sees from the dock, bridge, or platform. Set exact module sizes and positions in the Studio blockout.

## World placement

| Area | Ring and direction from the hub | Planned center `(X, Z)` in studs | Suggested level | Planned fishing depth |
| --- | --- | --- | --- | --- |
| Driftwood Haven | Ring 0, center | `(0, 0)` | 1–12 | 0–50 m |
| Coral Atoll | Ring 1, northeast | `(1750, -1070)` | 8–20 | 20–150 m |
| Bamboo Drift Market | Ring 1, southwest | `(-1700, 1230)` | 12–25 | 50–250 m |
| Sky Lantern Sanctum | Ring 2, northwest | `(-3200, -2560)` | 20–35 | 200–600 m |
| Basalt Storm Spire | Ring 2, southeast | `(3450, 2390)` | 30–45 | 250–800 m |
| Abyssal Trench & Void Maw | Ring 3, north | `(0, -6400)` | 40–50+ | 801–2,000+ m |

The eastern sea route runs from Driftwood Haven through Coral Atoll and Basalt Storm Spire. The western route runs through Bamboo Drift Market and Sky Lantern Sanctum. Both Ring 2 locations have planned routes toward Abyssal Trench & Void Maw. World pins and sea lanes come from the [world plan](starter_raft_and_world_plan.html). Level bands come from the [location briefs](ISLAND_CONCEPT_PROMPTS.md).

Driftwood Haven uses `StarterBay`. Its active `MaxDepth` is `1000` m. Use the planned depth bands above for world progression and the location config for depth caps in the current build. [Location config](../../src/shared/Config/Locations.luau)

Keep arrival routes and gathering spaces easy to see from player height. Put furniture at the edges of large walking surfaces and keep casting edges low and open. Use irregular silhouettes and staggered service areas where shown. Keep floor surfaces plain, including the open timber plaza of Driftwood Haven v2.

## 1 Driftwood Haven

A low cedar raft hub in a bright turquoise lagoon. The v2 footprint is a broad main deck with offset annexes and water inlets. The largest uninterrupted surface is the center plaza, extending farther west than east.

| Space | Local position | Placement and connection |
| --- | --- | --- |
| Boat harbor | Southeast, below the main deck | A broad landing meets the plaza through shallow steps. A teal rowboat ties up on the outer east side, with the boat approach open to the south. |
| Spawn and gathering plaza | Center, stretching west | From the harbor steps, the plain timber floor opens in several directions. Keep the center clear and use the deck edges for benches, crates, and lantern posts. |
| Waterfront walk and lookout | South edge and southwest extension | A wide promenade continues directly from the plaza to the open southwest lookout. Its stepped outline makes several clear edges for casting. |
| Moonpool Aura Altar and lounge | Northwest | The circular cyan and lavender Moonpool sits on the upper-left deck, with the umbrella lounge beside it toward the outer west edge. A broad apron connects both to the plaza. |
| Fish market and forge | East edge | The coral-and-cream fish stall sits above the stone forge and anvil along the east side. Their service fronts open onto the clear plaza. |
| Aquarium and Rebirth Shrine | Northeast, at two distances | The rectangular Aquarium is an opening into the lagoon, framed by a walkable deck. A short offset connection at its far northeast corner reaches the lotus-framed Rebirth Shrine. |

Use the floating-raft schematic as a scale baseline. It specifies a `174 × 142` stud footprint, main deck at `Y=+1.2`, harbor at `Y=+0.5`, and `0.25` stud casting lips relative to water at `Y=0`. Fit the module widths and offsets to the v2 scene. The sunny lagoon palette has a separate water spec. [Raft schematic](starter_raft_and_world_plan.html) · [Tile Water](tile_water_design.html)

Existing model references include the [boardwalk kit](../../assets/models/BoardwalkKit/Kit_Boardwalk.bbmodel), [rowboat](../../assets/models/Rowboat/Prop_Rowboat.bbmodel), [Moonpool altar](../../assets/models/AltarHub/Prop_Altar_Moonpool.bbmodel), [fish counter](../../assets/models/FishMarket/Prop_FishCounter.bbmodel), and [forge station](../../assets/models/ForgeStation/Prop_ForgeStation.bbmodel).

The player view starts just off the southeast landing and looks across the clear plaza toward the Moonpool and the Aquarium. [1A v2 overview](driftwood_haven_1a_overview_v2.png) · [1B v2 harbor view](driftwood_haven_1b_environment_v2.png)

## 2 Coral Atoll

A continuous, seabed-grounded crescent of pale sand around a shallow turquoise lagoon. A long low arm tapers toward the southwest. The shorter eastern headland rises into pale limestone and carries the lighthouse.

| Space | Local position | Placement and connection |
| --- | --- | --- |
| Boat channel and coral gardens | South opening and inner shallows | Coral clusters border both sides of the lagoon approach. The central water route leads north to the pier. Keep the channel clear and concentrate peach, mint, and lavender coral in patches beside it. |
| Expedition pier | West of center on the inner beach | The low cedar pier projects diagonally southeast into the lagoon. The teal tender moors on the right side of the pier when seen from the south. |
| Explorer camp and shell beach | Inner west and north shore | Two sage-and-cream tents, supply crates, and ropes sit behind the pier on dry sand. The broad foreground beach has shell pickups and connects the low west spit to the east headland trail. |
| Lighthouse and approach | East headland | Follow the sandy trail from the beach onto the grassy shoulder. A short stone stair reaches the cream-and-teal lighthouse on the limestone terrace. Its teal cap and amber lantern define the horizon landmark. |

The pier view looks across translucent water past the shell beach and camp toward the lighthouse on the right. [2A overview](coral_atoll_2a_overview.png) · [2B expedition pier view](coral_atoll_2b_environment.png)

## 3 Bamboo Drift Market

A surface-floating bazaar in open cobalt-teal sea. Tightly packed golden bamboo flooring, rope lashings, and weathered cedar floats make the leveled deck modules distinct from Driftwood Haven's timber planks.

| Space | Local position | Placement and connection |
| --- | --- | --- |
| Two-boat slip | Southeast | Two short dock fingers flank the south-facing slip. A low landing at its head connects to the main deck. The teal and natural-wood boats sit side by side. |
| Walking and trade plaza | Broad central deck | Enter from the slip into clear, flat bamboo flooring with room to walk between all three stalls and gather in the center. |
| Fish stall and drying rack | Northwest edge | The coral-and-cream canopy faces the plaza. Woven fish baskets sit at the counter and the drying rack occupies the outer west edge. |
| Bait stall | Far north, set back from the fish stall | The blue-and-cream canopy and wooden bait boxes sit on a shallow rear module reached directly from the central deck. |
| Exchange stall | East edge | The ochre-and-cream canopy shelters an exchange counter. Crates and rope coils stay along the outside of the stall apron. |
| Fishing raft | Southwest | A short, broad bamboo connector leads from the plaza to an open octagonal deck with low casting edges. |

The sunset view looks inland from the slip, with the octagonal raft on the left, the boats on the right, and amber glass lanterns near the stalls. [3A overview](bamboo_drift_market_3a_overview.png) · [3B sunset harbor view](bamboo_drift_market_3b_environment.png)

## 4 Sky Lantern Sanctum

A floating slab of faceted slate above deep blue sea. The upper terrace carries a mint pond and flowering trees. Cyan and lavender crystals hang from the tapering underside. The outline of the island and its waterfall form the distant landmark.

| Space | Local position | Placement and connection |
| --- | --- | --- |
| Crystal spring and stone watercourse | Northwest high point | A large cyan crystal marks the source. Stepped stone troughs carry water down the left slope into the pond. |
| Celestial pond and bridges | Center-left, with bridges at southwest and north | The near wooden bridge spans the front-left inlet. The shorter back bridge crosses the feed channel and connects the lakeside walk with the right terrace. |
| Open alchemy pavilion | Northeast terrace | The mint-roof timber pavilion faces the pond. Potion flasks sit at the counter. Broad pale-stone paving leads past its front toward the forge. |
| Advanced forge | East terrace, nearer the viewer than the pavilion | A dark anvil sits under a lavender stone arch with cyan crystals. An open apron joins the forge to the same right-hand terrace. |
| Waterfall spillway | Southeast rim | The pond drains through a stone outlet that cuts the front-right rim. The water falls past the crystal underside into clouds below. The play route to the right terrace follows the pond's back side. |

The illustrated walking route starts at the southwest bridge and follows the pond toward the pavilion and forge. The connection from the wider world to the upper terrace is a travel-system design point. [4A overview](sky_lantern_sanctum_4a_overview.png) · [4B bridge view](sky_lantern_sanctum_4b_environment.png)

## 5 Basalt Storm Spire

A grounded volcanic horseshoe around a mint geothermal cove. The taller jagged ridge rises to the northwest. A lower rock spur to the east carries the copper storm beacon. Amber mineral shelves and steam sit along the inside of the cove.

| Space | Local position | Placement and connection |
| --- | --- | --- |
| Cove mouth | South, slightly west of center | Basalt shelves flank a sea-level opening into the caldera. The water approach bends toward the large landing on the near right. |
| Fishing and arrival deck | Southeast inner shore | A broad clear dark-oak platform sits above the quiet water. It faces across the caldera and meets the first flight of stairs on the east side. |
| Inner fishing walks | West and north shore | Stepped dark-oak walks trace the foot of the tall cliff, close to the water. Amber storm lanterns make the route legible around the mineral pools. Use the inner bank to resolve the connection back to the arrival deck in blockout. |
| Geothermal shelves | Pockets along the inner rim | The gold mineral terraces sit beside the teal water and release localized steam. Leave the central fishing water and boardwalk sightlines open. |
| Storm beacon | On the lower eastern spire | Broad staged stairs climb from the landing to a copper-and-brass beacon terrace. A cyan crystal over the metal structure stands out against the storm sky. |

From the arrival deck, the tall ridge is to the left across the steamy water and the lit stairs climb on the right. [5A overview](basalt_storm_spire_5a_overview.png) · [5B fishing deck view](basalt_storm_spire_5b_environment.png)

## 6 Abyssal Trench & Void Maw

A broken oval of sea-worn slate platforms, pillar ruins, and timber piers surrounding the deep-indigo co-op fishing arena. The west stone arm is long and uneven. The east arm is shorter and has a projecting arrival platform.

| Space | Local position | Placement and connection |
| --- | --- | --- |
| Sea approach and arrival | Southern opening, landing on the southeast | Keep a broad opening between the stone ends of the ring. The low squared timber landing on the east side opens onto the inner pier walk. |
| Fishing piers | Along the inner west and east arcs | Salvaged timber decks give players open casting space beside the water. Follow the stone rim north on either side toward the altar area. Tall pillars and arches stand along the outside edge. |
| Central trench | Open center of the ring | The swirling emerald light reads through a dark water surface. The whole center remains open for fishing and views across the arena. |
| Summoning Altar | Elevated north terrace | Broad semicircular steps approach a round mint-lit altar. Twin dragon-horn braziers flank it and a high rectangular stone lintel frames it from behind. |

The southeast pier view looks straight across the trench toward the altar, with mint and violet light in the vertical stone grooves. [6A overview](abyssal_trench_void_maw_6a_overview.png) · [6B fishing pier view](abyssal_trench_void_maw_6b_environment.png)

## 7 Naga Tide and Boat Fishing

The offshore scene shows a small teal-and-oak rowboat anchored beside an emerald patch on deep blue water. The boat sits low in the near-left foreground with its anchor rope dropping from a bow cleat, a brass lantern at the bow, and an open bench and oars inside. A fishing line leads from the rod to a red float inside the glowing patch.

The patch sits at the water surface ahead and to the right of the boat. It has soft mint ripples and a slender vertical aurora ribbon. The image places Sky Lantern Sanctum's waterfall on the left horizon and Coral Atoll's lighthouse on the right horizon as distant landmarks. Their world centers follow the world placement table.

Use the active tide patch as the location of the encounter. The game event uses the bobber position inside the active area. The boat and camera arrangement in this image describe the offshore fishing concept. [7 boat fishing concept](naga_tide_7_boat_fishing.png) · [Naga Tide config](../../src/shared/Config/Events.luau)
