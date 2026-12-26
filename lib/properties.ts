export type House = "aframe" | "keeper" | "boathouse" | "modern" | "shingle" | "trailer" | "farmhouse" | "tower";
export type Light = "dawn" | "noon" | "dusk" | "night";

export type Property = {
  slug: string; name: string; town: string; lat: number; lng: number;
  house: House; light: Light;
  guests: number; bedrooms: number; beds: number; baths: number;
  nightlyCents: number; cleaningCents: number; minNights: number; pets: boolean;
  summary: string; description: string; nearby: string; amenities: string[];
};

/** Fictional homes placed in real Oregon coast towns. */
export const PROPERTIES: Property[] = [
  { slug: "pilot-house", name: "The Pilot House", town: "Astoria", lat: 46.186, lng: -123.834, house: "tower", light: "dawn",
    guests: 6, bedrooms: 3, beds: 4, baths: 2, nightlyCents: 24500, cleaningCents: 14000, minNights: 2, pets: false,
    summary: "A turreted Victorian in the hills above the Columbia River.",
    description: "Three floors, a stone porch wide enough for everyone and a round reading room in the turret. Walk down the hill to watch the ships come in. The stairs are steep, so it suits steady walkers best.",
    nearby: "Climb the 164 steps inside the Astoria Column.",
    amenities: ["Wraparound porch", "Turret reading room", "Gas fireplace", "Washer and dryer", "Fast Wi-Fi", "Street parking"] },
  { slug: "haystack-cottage", name: "Haystack Cottage", town: "Cannon Beach", lat: 45.886, lng: -123.962, house: "shingle", light: "dusk",
    guests: 4, bedrooms: 2, beds: 2, baths: 1, nightlyCents: 31000, cleaningCents: 12500, minNights: 2, pets: true,
    summary: "White shingles, a wood stove and a picket fence beside the sand.",
    description: "A two-bedroom cottage right beside the beach. Walk out at low tide for the pools, then come back to a hot outdoor shower and the wood stove. Dogs are welcome on the beach and in the house.",
    nearby: "Explore the tide pools at Haystack Rock when the water is low.",
    amenities: ["Beside the beach", "Wood stove", "Outdoor shower", "Dog friendly", "Full kitchen", "Fast Wi-Fi"] },
  { slug: "neahkahnie-aframe", name: "Neahkahnie A-Frame", town: "Manzanita", lat: 45.724, lng: -123.934, house: "aframe", light: "noon",
    guests: 4, bedrooms: 2, beds: 3, baths: 1, nightlyCents: 22500, cleaningCents: 11000, minNights: 2, pets: true,
    summary: "A dark green A-frame in the trees, below the mountain.",
    description: "One big triangle of glass, a sleeping loft under the peak and a fire pit strung with lights. The trailhead is close enough to walk to and the beach is a short bike ride. Two bikes hang in the shed.",
    nearby: "Hike Neahkahnie Mountain for a view down the whole beach.",
    amenities: ["Sleeping loft", "Two bikes", "Fire pit", "Dog friendly", "Record player", "Fast Wi-Fi"] },
  { slug: "netarts-boathouse", name: "Netarts Boathouse", town: "Netarts", lat: 45.434, lng: -123.944, house: "boathouse", light: "dawn",
    guests: 2, bedrooms: 1, beds: 1, baths: 1, nightlyCents: 18900, cleaningCents: 8500, minNights: 2, pets: false,
    summary: "A quiet stay on pilings, at the end of its own dock.",
    description: "The tide comes in under the floor. Walk out along the dock to one bedroom, one long table and a deck with water on every side. Two kayaks and a crab ring are ready to use.",
    nearby: "Walk the forest trail to the tip of Cape Lookout.",
    amenities: ["Over the water", "Two kayaks", "Crab ring", "Deck", "Kitchenette", "Heated floor"] },
  { slug: "dory-modern", name: "Dory Modern", town: "Pacific City", lat: 45.203, lng: -123.962, house: "modern", light: "dusk",
    guests: 8, bedrooms: 4, beds: 5, baths: 3, nightlyCents: 46500, cleaningCents: 22500, minNights: 3, pets: false,
    summary: "Glass walls and warm light for a crowd, near the cape.",
    description: "Four bedrooms around one long living space, with glass walls on both floors. The hot tub sits out of the wind. Surfboards rinse off at the side door.",
    nearby: "Climb the big dune at Cape Kiwanda and watch the dories land.",
    amenities: ["Hot tub", "Glass walls", "EV charger", "Board rinse", "Two living rooms", "Fast Wi-Fi"] },
  { slug: "yaquina-keepers", name: "Yaquina Keeper's Cottage", town: "Newport", lat: 44.654, lng: -124.056, house: "keeper", light: "night",
    guests: 5, bedrooms: 2, beds: 3, baths: 2, nightlyCents: 27500, cleaningCents: 13000, minNights: 2, pets: false,
    summary: "A white cottage beside a light, with storms on schedule.",
    description: "A keeper-style cottage built for watching weather. Window seats face the water on two sides, there is a shelf of paperbacks, and the kettle is loud enough to hear over the wind.",
    nearby: "Visit Yaquina Head, home of Oregon's tallest lighthouse.",
    amenities: ["Storm-watching seats", "Telescope", "Gas fireplace", "Library", "Full kitchen", "Fast Wi-Fi"] },
  { slug: "silver-trailer", name: "The Silver Trailer", town: "Yachats", lat: 44.314, lng: -124.099, house: "trailer", light: "noon",
    guests: 2, bedrooms: 1, beds: 1, baths: 1, nightlyCents: 12900, cleaningCents: 6000, minNights: 1, pets: true,
    summary: "A polished silver trailer on an ocean bluff.",
    description: "Small, shiny and parked in the right spot. Inside there is a proper mattress, a two-burner stove and a working heater. Outside there is a picnic table and most of the Pacific.",
    nearby: "Watch the surf surge at Thor's Well, near Cape Perpetua.",
    amenities: ["Bluff view", "Picnic table", "Fire pit", "Dog friendly", "Two-burner stove", "Heater"] },
  { slug: "cranberry-farmhouse", name: "Cranberry Farmhouse", town: "Bandon", lat: 43.11, lng: -124.4, house: "farmhouse", light: "dusk",
    guests: 10, bedrooms: 5, beds: 7, baths: 3, nightlyCents: 38500, cleaningCents: 21000, minNights: 3, pets: true,
    summary: "Five bedrooms near the bogs, ten minutes from the stacks.",
    description: "A big red house with a table for twelve and a covered front porch. The bogs nearby flood crimson in autumn. The beach and its sea stacks are a short drive away.",
    nearby: "See Face Rock and the sea stacks at sunset.",
    amenities: ["Table for twelve", "Front porch", "Dog friendly", "Barn games", "Washer and dryer", "Fast Wi-Fi"] },
];

export const getProperty = (slug: string) => PROPERTIES.find((p) => p.slug === slug);
