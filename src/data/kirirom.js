// Kirirom Mountain Nature Resort & Camping content.
// Replace any `image` URL below with your own Cloudflare R2 URL or `/images/<file>` path once you upload your photos!

export const KIRIROM_HERO = {
  eyebrow: "KIRIROM NATIONAL PARK · KAMPONG SPEU, CAMBODIA",
  titleLine1: "Experience Nature.",
  titleLine2: "Stay Above the Pines.",
  subtitle:
    "A tranquil mountain sanctuary surrounded by cool pine forests—featuring Khmer-style bungalows, forest spa rituals, highland dining, and stargazing camping.",
  locationLabel: "Kirirom Mountain, Cambodia · 700m Elevation",
  image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-hero.webp",
};

export const KIRIROM_STORY = {
  eyebrow: "A SANCTUARY IN THE PINES",
  title: "Stay With Nature at Kirirom Mountain",
  description:
    "Nestled 700 meters above sea level in Preah Suramarit-Kossamak National Park, our retreat blends Khmer architectural warmth with misty pine trails, organic farm-to-table dining, and restorative spa care—whether you choose a private bungalow or a luxury forest camp.",
  highlights: [
    { label: "700m", detail: "Cool mountain elevation" },
    { label: "150+ ha", detail: "Pine forest & trails" },
    { label: "4 Pillars", detail: "Stay · Spa · Dine · Camp" },
  ],
};

export const KIRIROM_EXPERIENCES = [
  {
    id: "spa",
    category: "WELLNESS & RENEWAL",
    title: "Forest Sanctuary Spa",
    tag: "Spa & Herbal Steam",
    timing: "Daily · 09:00 – 21:00",
    description:
      "Unwind in open-air cedar and bamboo pavilions with traditional Khmer herbal compresses, warm pine-oil massages, and eucalyptus steam.",
    highlights: ["Khmer Herbal Compress", "Pine-Oil Aromatherapy", "Open-Air Forest Pavilion"],
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-spa.jpg",
  },
  {
    id: "dinner",
    category: "EVENING CULINARY",
    title: "Mountain Dinner & Campfire",
    tag: "Dinner & BBQ",
    timing: "Daily · 18:00 – 22:00",
    description:
      "Savor wood-fired Khmer specialties, organic highland vegetables, and lakeside campfire BBQ beneath a canopy of stars and crisp mountain air.",
    highlights: ["Farm-to-Table Khmer Menu", "Fireside BBQ Grill", "Stargazing Terrace"],
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-dinner.avif",
  },
  {
    id: "breakfast",
    category: "MORNING RITUALS",
    title: "Sunrise Highland Breakfast",
    tag: "Breakfast Included",
    timing: "Daily · 06:30 – 10:00",
    description:
      "Wake up to rolling pine-forest mist with freshly brewed Cambodian mountain coffee, warm pastries, tropical fruit, and traditional Nom Banh Chok.",
    highlights: ["Artisan Mountain Coffee", "Fresh Tropical Fruits", "Forest-View Deck"],
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-breakfast.jpg",
  },
  {
    id: "camping",
    category: "OUTDOOR LIVING",
    title: "Pine Forest Camping",
    tag: "Glamping & Tents",
    timing: "Check-in 14:00 · Campfire 19:00",
    description:
      "Sleep beneath towering Kirirom pines in weatherproof canvas glamping tents or private wooden decks—complete with cozy bedding, lanterns, and bonfire pits.",
    highlights: ["Luxury Canvas Tents", "Private Bonfire Deck", "Guided Night Stargazing"],
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-camping.jpg",
  },
];

export const KIRIROM_ATTRACTIONS = [
  {
    id: "chambok",
    name: "Chambok Waterfall",
    distance: "15 min drive",
    bestTime: "Morning · 08:00 – 11:30",
    category: "Waterfall & Trek",
    description:
      "A refreshing 40-meter cascade tucked inside bamboo and rainforest trails, famous for crystal-clear pools and community-guided nature walks.",
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-chambok.jpg",
  },
  {
    id: "treetop",
    name: "Tree Top Viewpoint",
    distance: "8 min drive",
    bestTime: "Sunrise · 05:45 – 07:30",
    category: "Viewpoint & Pine Trail",
    description:
      "Elevated forest canopy viewpoint overlooking Kirirom's pine ridges and misty mountain valleys.",
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-treetop.jpeg",
  },
  {
    id: "lake-pesce",
    name: "Lake Pesce",
    distance: "10 min drive",
    bestTime: "Afternoon · 15:00 – 17:30",
    category: "Highland Lake",
    description:
      "A tranquil pine-fringed mountain lake in Kirirom National Park—ideal for lakeside picnics and golden-hour photos.",
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-lake-pesce.jpg",
  },
  {
    id: "thmor-loy",
    name: "Thmor Loy",
    distance: "18 min drive",
    bestTime: "Sunset · 16:30 – 18:15",
    category: "Rock Cliff & Viewpoint",
    description:
      "Dramatic suspended rock formation overlooking endless green jungle canopies and mountain cliffs.",
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-thmor-loy.webp",
  },
  {
    id: "buddhist-center",
    name: "Cambodia Buddhist Culture Center",
    distance: "12 min drive",
    bestTime: "Morning · 08:30 – 11:00",
    category: "Culture & Sanctuary",
    description:
      "A serene highland Buddhist meditation sanctuary surrounded by pine trees and peaceful mountain air.",
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-buddhist-center.jpg",
  },
];

export const KIRIROM_REVIEWS = [
  {
    id: "rev-1",
    guest: "Sovann & Leakhena",
    guestKm: "សុវណ្ណ និង លក្ខិណា",
    origin: "Phnom Penh · Pine Camping",
    originKm: "ភ្នំពេញ · បោះតង់ព្រៃស្រល់",
    rating: "5.0",
    avatar: "/images/guest-khmer-1.jpg",
    quote:
      "Cool pine mist and hot coffee on the deck—just two hours from Phnom Penh.",
    quoteKm:
      "ខ្យល់ត្រជាក់កណ្តាលព្រៃស្រល់ និងកាហ្វេក្តៅៗពេលព្រឹក ធ្វើដំណើរត្រឹមតែ ២ ម៉ោងពីភ្នំពេញ។",
  },
  {
    id: "rev-2",
    guest: "Dara Sok",
    guestKm: "តារា សុខ",
    origin: "Kampot · Deluxe Bungalow",
    originKm: "កំពត · បឹងហ្គាឡូប្រណីត",
    rating: "4.9",
    avatar: "/images/guest-khmer-2.jpg",
    quote:
      "Herbal spa after Chambok Waterfall and campfire dinner under the stars.",
    quoteKm:
      "ស្ប៉ាបុរាណបន្ទាប់ពីដើរលេងទឹកជ្រោះចំបក់ និងអាហារពេលល្ងាចក្បែរភ្លើងគប់ក្រោមផ្កាយ។",
  },
  {
    id: "rev-3",
    guest: "Bopha Chen",
    guestKm: "បុប្ផា ចាន់",
    origin: "Siem Reap · Weekend Retreat",
    originKm: "សៀមរាប · ដំណើរកម្សាន្តចុងសប្តាហ៍",
    rating: "5.0",
    avatar: "/images/guest-khmer-3.jpg",
    quote:
      "Easy room booking, great sunrise breakfast, and smooth check-in.",
    quoteKm:
      "ការកក់បន្ទប់ងាយស្រួល អាហារពេលព្រឹកឆ្ងាញ់ និងការទទួលស្វាគមន៍រហ័សទាន់ចិត្ត។",
  },
];
