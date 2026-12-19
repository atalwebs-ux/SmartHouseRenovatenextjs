export const imagery = {
  hero: 'Sunlit living room with timber beams, a linen sofa and a stone fireplace',
  kitchen: 'Warm sage kitchen with an oak island and brass pendants',
  entryway: 'Oak entryway bench, woven baskets and wall hooks',
  bathroom: 'Freestanding bath with brass fittings and warm stone tile',
  bedroom: 'Airy bedroom with olive linen and natural oak',
  living: 'Neutral living room with soft upholstery and an arched doorway',
  backyard: 'Leafy garden patio with limestone paving and inviting chairs',
  'renovation-before-after': 'Before and after kitchen remodel with white cabinetry, pendant lights and island seating',
} as const

export type ImageKey = keyof typeof imagery

export type Article = {
  id: string
  title: string
  category: string
  room: string
  image: ImageKey
  time: number
  reads: number
  author: string
  date: string
  intro: string
  tips: string[]
}

export const categories = [
  { label: 'DIY Projects', nav: 'DIY Projects', icon: 'diy', slug: 'diy-projects' },
  { label: 'Renovation', nav: 'Renovation', icon: 'renovation', slug: 'renovation' },
  { label: 'Kitchen Remodeling', nav: 'Kitchen Remodeling', icon: 'kitchen', slug: 'kitchen-remodeling' },
  { label: 'Home Decor', nav: 'Home Decor', icon: 'decor', slug: 'home-decor' },
  { label: 'Home Improvement', nav: 'Home Improvement', icon: 'improvement', slug: 'home-improvement' },
  { label: 'Smart Home', nav: 'Smart Home', icon: 'smart', slug: 'smart-home' },
] as const

export const navigation = [
  categories[4],
  categories[1],
  categories[0],
  categories[2],
  categories[3],
  categories[5],
]

export function categorySlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export const featured: Article = {
  id: 'timeless-kitchen',
  title: 'How to Design a Kitchen That Never Goes Out of Style',
  category: 'Kitchen Remodeling',
  room: 'Kitchen',
  image: 'kitchen',
  time: 8,
  reads: 4820,
  author: 'Clara Bennett',
  date: 'Dec 12, 2026',
  intro:
    'From natural materials to a layout that really works, here’s how to create a kitchen that feels just as good years from now as it does today.',
  tips: [
    'Start with how you actually cook. Sketch the path between your sink, prep surface, and stove before choosing cabinetry. Keep the space between them clear.',
    'Put your budget into surfaces you touch every day. Solid hardware, a good faucet, and a countertop you can comfortably maintain will matter more than a trend-led finish.',
    'Layer your lighting. Add task light over prep areas and softer, dimmable light over the island so the kitchen works from breakfast to dinner.',
  ],
}

export const articles: Article[] = [
  {
    id: 'weekend-entryway',
    title: 'A Weekend Entryway Makeover That Actually Works',
    category: 'DIY Projects',
    room: 'Entryway',
    image: 'entryway',
    time: 5,
    reads: 3910,
    author: 'Daniel Brooks',
    date: 'Dec 10, 2026',
    intro: 'Create a welcoming landing spot for the things you carry in and out every day.',
    tips: [
      'Empty the entry and notice what piles up during a typical week.',
      'Use a narrow bench with baskets for shoes and low hooks children can reach.',
      'Finish with a washable runner and a small tray for keys.',
    ],
  },
  {
    id: 'bathroom-refresh',
    title: 'Small Bathroom Updates With a Big Impact',
    category: 'Renovation',
    room: 'Bathroom',
    image: 'bathroom',
    time: 7,
    reads: 4350,
    author: 'Hannah Patel',
    date: 'Dec 8, 2026',
    intro: 'Give a tired bathroom a fresher feel without tearing everything out.',
    tips: [
      'Start with small repairs: clean or renew tired grout and replace worn seals.',
      'Test warm-neutral paint in daylight and artificial light before committing.',
      'Coordinate your mirror, towel hooks, and cabinet pulls instead of replacing the entire vanity.',
    ],
  },
  {
    id: 'warmer-living-room',
    title: 'Simple Ways to Make Your Living Room Feel Warmer',
    category: 'Home Decor',
    room: 'Living Room',
    image: 'living',
    time: 6,
    reads: 3180,
    author: 'Clara Bennett',
    date: 'Dec 5, 2026',
    intro: 'Texture, lighting, and a few well-chosen accents can make a room feel more welcoming.',
    tips: [
      'Anchor seating with a rug large enough for the front legs of each chair.',
      'Mix matte ceramics, linen, and wood to add texture without adding visual clutter.',
      'Use two or three lamps at different heights instead of relying on one overhead light.',
    ],
  },
  {
    id: 'bedroom-reset',
    title: 'A Calmer Bedroom, One Small Change at a Time',
    category: 'Home Decor',
    room: 'Bedroom',
    image: 'bedroom',
    time: 5,
    reads: 2740,
    author: 'Maya Lin',
    date: 'Dec 2, 2026',
    intro: 'Use a few small design choices to make the end of the day feel calmer.',
    tips: [
      'Clear the bedside surface and keep only the items you use at night.',
      'Layer breathable bedding with one easy-to-wash blanket.',
      'Choose a warm reading lamp and curtains that suit how much morning light you like.',
    ],
  },
  {
    id: 'backyard-nook',
    title: 'Make a Backyard Nook You’ll Use All Summer',
    category: 'Home Improvement',
    room: 'Backyard',
    image: 'backyard',
    time: 6,
    reads: 2490,
    author: 'Daniel Brooks',
    date: 'Nov 28, 2026',
    intro: 'Turn an overlooked outdoor corner into a comfortable place to sit.',
    tips: [
      'Look for a spot with shade when you usually spend time outside.',
      'Arrange two chairs around a small table and leave a clear walking route.',
      'Group planters of different heights and pick plants suited to the available light.',
    ],
  },
  featured,
]

export const guides: Article[] = [
  {
    id: 'paint',
    title: 'How to Paint a Room Like a Pro',
    category: 'DIY Projects',
    room: 'Living Room',
    image: 'living',
    time: 7,
    reads: 3680,
    author: 'Daniel Brooks',
    date: 'Nov 24, 2026',
    intro: 'A weekend-friendly walkthrough for a cleaner, more even finish.',
    tips: [
      'Move furniture clear of the walls and protect the floor.',
      'Clean the walls, patch small holes, and prime any repaired areas.',
      'Cut in around edges, then roll in overlapping passes while the paint is still wet. Follow the label for drying and ventilation.',
    ],
  },
  {
    id: 'planning',
    title: 'Where to Start With a Home Renovation',
    category: 'Renovation',
    room: 'Kitchen',
    image: 'kitchen',
    time: 9,
    reads: 4610,
    author: 'Hannah Patel',
    date: 'Nov 19, 2026',
    intro: 'Build a clear project plan before you choose a single finish.',
    tips: [
      'List what needs repair separately from what you would like to change.',
      'Set a spending limit and reserve a portion for surprises.',
      'Check local requirements early and schedule disruptive work before decorating.',
    ],
  },
  {
    id: 'budget',
    title: 'A Practical Guide to Renovating on a Budget',
    category: 'Home Improvement',
    room: 'Bathroom',
    image: 'bathroom',
    time: 8,
    reads: 4120,
    author: 'Maya Lin',
    date: 'Nov 14, 2026',
    intro: 'Make the most of your budget by working with what you already have.',
    tips: [
      'Keep functioning fixtures and layouts where possible.',
      'Price materials and labor before making purchases.',
      'Spend first on fixes that prevent further damage, then plan cosmetic upgrades in stages.',
    ],
  },
]

export const renovationFeature: Article = {
  id: 'kitchen-before-after',
  title: 'Before & After: Planning a Complete Kitchen & Home Upgrade',
  category: 'Renovation',
  room: 'Kitchen',
  image: 'renovation-before-after',
  time: 10,
  reads: 4490,
  author: 'Hannah Patel',
  date: 'Dec 11, 2026',
  intro:
    'See how smart layout planning, realistic budgeting, and targeted surface upgrades turn an outdated space into a bright, functional heart of the home.',
  tips: [
    'Audit wiring, plumbing, and subfloors before ordering cabinets or finishes.',
    'Keep major appliance and sink locations where possible to stretch your renovation budget.',
    'Balance statement lighting with durable counters and timeless cabinetry.',
  ],
}

export const repairsGuide: Article = {
  id: 'repairs-upgrades',
  title: 'Essential Home Repairs & Upgrades Before You Remodel',
  category: 'Home Improvement',
  room: 'Living Room',
  image: 'entryway',
  time: 6,
  reads: 2950,
  author: 'Daniel Brooks',
  date: 'Nov 10, 2026',
  intro: 'Tackle moisture, insulation, and structural maintenance first so cosmetic upgrades last longer.',
  tips: [
    'Inspect caulk, flashing, and weatherstripping before painting or laying new flooring.',
    'Prioritize electrical capacity and ventilation upgrades in kitchens and baths.',
    'Create a phased checklist separating urgent repairs from wish-list upgrades.',
  ],
}

export const toolsGuide: Article = {
  id: 'diy-tools-materials',
  title: 'Essential DIY Tools & Materials Every Homeowner Needs',
  category: 'DIY Projects',
  room: 'Entryway',
  image: 'backyard',
  time: 6,
  reads: 3120,
  author: 'Daniel Brooks',
  date: 'Nov 6, 2026',
  intro: 'Build a reliable starter toolkit and pick durable hardware and finishes for step-by-step weekend projects.',
  tips: [
    'Invest in a cordless drill, stud finder, spirit level, and quality measuring tape first.',
    'Keep spare wall anchors, wood filler, sandpaper, and painter’s tape stocked for quick fixes.',
    'Read material labels carefully so primers, adhesives, and sealants match your surface.',
  ],
}

export const smartHomeArticles: Article[] = [
  {
    id: 'smart-lighting',
    title: 'Smart Lighting Scenes That Adapt to Your Day',
    category: 'Smart Home',
    room: 'Living Room',
    image: 'living',
    time: 5,
    reads: 2890,
    author: 'Clara Bennett',
    date: 'Dec 9, 2026',
    intro: 'Use dimmers, warm-to-cool bulbs, and simple schedules to cut glare and save energy.',
    tips: [
      'Start with smart dimmers in main living spaces rather than replacing every bulb.',
      'Set warm evening scenes to wind down and bright daylight presets for tasks.',
      'Pair hallway motion sensors with low nightlight levels for safety.',
    ],
  },
  {
    id: 'home-security',
    title: 'Practical Smart Home Security Without the Clutter',
    category: 'Smart Home',
    room: 'Entryway',
    image: 'entryway',
    time: 6,
    reads: 3040,
    author: 'Daniel Brooks',
    date: 'Dec 6, 2026',
    intro: 'Smart locks, video doorbells, and entry sensors that work reliably for everyday routines.',
    tips: [
      'Choose a smart deadbolt with a physical key backup for peace of mind.',
      'Position entryway cameras for clear package and porch coverage without blind spots.',
      'Enable two-factor authentication and keep device firmware updated.',
    ],
  },
  {
    id: 'home-automation',
    title: 'Everyday Automation & Smart Devices Worth Setting Up',
    category: 'Smart Home',
    room: 'Kitchen',
    image: 'kitchen',
    time: 6,
    reads: 2610,
    author: 'Maya Lin',
    date: 'Dec 3, 2026',
    intro: 'Connect lights, shades, and routines so your home responds quietly in the background.',
    tips: [
      'Stick to one ecosystem or Matter-compatible hubs so devices stay reliable.',
      'Automate repetitive tasks like porch lights at dusk and away-mode shutoffs.',
      'Keep manual wall switches intuitive for guests and family members.',
    ],
  },
  {
    id: 'energy-efficiency',
    title: 'Smart Thermostats & Energy Efficiency Upgrades',
    category: 'Smart Home',
    room: 'Bedroom',
    image: 'bedroom',
    time: 7,
    reads: 3340,
    author: 'Hannah Patel',
    date: 'Nov 29, 2026',
    intro: 'Trim heating and cooling waste with smart thermostats, room sensors, and energy monitors.',
    tips: [
      'Use room sensors so bedrooms stay comfortable overnight without overheating the whole house.',
      'Pair smart plugs with standby electronics to eliminate phantom power draw.',
      'Track monthly usage trends before and after sealing drafts.',
    ],
  },
]

export const library = [...articles, ...guides, renovationFeature, repairsGuide, toolsGuide, ...smartHomeArticles]
export const uniqueLibrary = Array.from(new Map(library.map((item) => [item.id, item])).values())

export const roomInspiration: { name: string; image: ImageKey; links: Article[] }[] = [
  { name: 'Living Room', image: 'living', links: [articles[2], guides[0]] },
  { name: 'Bedroom', image: 'bedroom', links: [articles[3], smartHomeArticles[3]] },
  { name: 'Kitchen', image: 'kitchen', links: [featured, guides[1]] },
  { name: 'Bathroom', image: 'bathroom', links: [articles[1], guides[2]] },
]

export function getArticleById(id: string): Article | undefined {
  return uniqueLibrary.find((item) => item.id === id)
}

export function getCategoryBySlug(slug: string): string | undefined {
  if (slug === 'all') return 'All Articles'
  const found = categories.find((c) => c.slug === slug)
  return found?.label
}

export function getArticlesByCategorySlug(slug: string): Article[] {
  if (slug === 'all') return uniqueLibrary
  const label = getCategoryBySlug(slug)
  if (!label) return []
  return uniqueLibrary.filter((item) => item.category === label)
}
