import type { RoomTypeId } from "./pricing";

// Every fact on the site comes from @springinnhotelph on Instagram (bio, captions and reel voice-overs,
// Nov–Dec 2025) or the hotel's Google Maps listing and its guest reviews (checked Dec 2026).
// Nothing here is invented; anything unknown is left as an enquiry.

export const HOTEL = {
  name: "Spring Inn Hotel & Lounge",
  short: "Spring Inn",
  monogram: "SIHL",
  services: "Lodge · VIP Lounge · Restaurant & Bar",
  addressLines: ["No. 12 Mike Amadi Street", "Off Airport Road, Rukpokwu", "Port Harcourt 500102, Rivers State"],
  addressOneLine: "No. 12 Mike Amadi Street, off Airport Road, Rukpokwu, Port Harcourt",
  landmark: "Behind NNPC Mega Filling Station",
  rating: { score: "4.6", count: 20 },
  googleListing: "https://www.google.com/maps/search/?api=1&query=SPRING%20INN%20HOTEL%20%26%20LOUNGE%2C%20Rukpokwu%2C%20Port%20Harcourt",
  phoneDisplay: "0813 922 1244",
  phoneIntl: "+2348139221244",
  instagram: "https://www.instagram.com/springinnhotelph/",
  instagramHandle: "@springinnhotelph",
  instagramDM: "https://ig.me/m/springinnhotelph",
  /** Pin from the hotel's Google Maps listing. */
  coords: "4.8982202,7.0044196",
};

export const mapsEmbed = `https://maps.google.com/maps?q=${HOTEL.coords}&z=16&output=embed`;
export const mapsDirections = `https://www.google.com/maps/dir/?api=1&destination=${HOTEL.coords}`;

const A = "/assets/hotel";
export const img = {
  heroExterior: `${A}/hero/exterior.webp`,
  heroFilm: `${A}/videos/hero-film.mp4`,
  heroPoster: `${A}/videos/hero-film-poster.webp`,
  crest: `${A}/logo/crest.webp`,
};

export type Room = {
  id: RoomTypeId;
  title: string;
  note: string;
  description: string;
  details: string[];
  images: { src: string; alt: string }[];
};

// Two room types with nightly rates from the hotel (see src/pricing.ts). Photos: the two room styles seen in its reels.
export const ROOMS: Room[] = [
  {
    id: "standard",
    title: "Standard",
    note: "Rate per room, per night",
    description:
      "Black upholstered headboards inlaid with brass, crisp white linen and a crimson runner. Quiet, bright and finished in the colours of the house.",
    details: ["Soft beds & crisp white linen", "Wall-mounted flat-screen TV", "Wardrobe and dressing table", "Marble-finish bathroom, glass shower"],
    images: [
      { src: `${A}/rooms/black-gold-red-front.webp`, alt: "Bed with black and brass headboard, white linen and red cushions" },
      { src: `${A}/rooms/black-gold-wardrobe.webp`, alt: "Black and gold room with wardrobe and bedside lamp" },
      { src: `${A}/rooms/room-tv.webp`, alt: "Wall-mounted television opposite the bed" },
      { src: `${A}/rooms/bathroom.webp`, alt: "Marble-finish bathroom with glass shower screen" },
    ],
  },
  {
    id: "deluxe",
    title: "Deluxe",
    note: "Rate per room, per night",
    description:
      "A tall tufted headboard in deep walnut velvet, gold silk cushions and a writing desk. Warm, layered and made for slow mornings.",
    details: ["Tufted velvet headboard", "Reading table & chair", "Big wardrobe", "Electric kettle, cups & tea"],
    images: [
      { src: `${A}/rooms/walnut-headboard.webp`, alt: "Walnut velvet tufted headboard with a gold silk cushion" },
      { src: `${A}/rooms/walnut-suite.webp`, alt: "Walnut room with wardrobe and dressing area" },
      { src: `${A}/rooms/desk-mirror.webp`, alt: "Writing desk with framed mirror and wall light" },
      { src: `${A}/rooms/tea-tray.webp`, alt: "Tea tray with cup, saucer and kettle" },
    ],
  },
];

export type Experience = {
  id: string;
  kicker: string;
  title: string;
  body: string;
  quote?: string;
  images: { src: string; alt: string }[];
};

export const EXPERIENCES: Experience[] = [
  {
    id: "lounge",
    kicker: "VIP Lounge",
    title: "The lounge after dark",
    body:
      "Low light, deep seats and a screen for the big match. The lounge is where evenings stretch out, with friends, a drink and nowhere to be.",
    quote: "Perfect for chilling with friends, or just unwinding after a long day.",
    images: [
      { src: `${A}/facilities/vip-lounge-wide.webp`, alt: "VIP lounge with violet lighting, timber panelling and lounge tables" },
      { src: `${A}/facilities/mocktail.webp`, alt: "A chilled red drink with a slice of lime" },
    ],
  },
  {
    id: "garden",
    kicker: "Lounge & Games",
    title: "Under a canopy of green",
    body:
      "Cushioned sofas, timber slats and hanging greenery, with a pool table set on the green. A bright, easy corner to take your time in.",
    images: [
      { src: `${A}/facilities/garden-lounge.webp`, alt: "Lounge with hanging greenery, cushioned sofas and a pool table" },
      { src: `${A}/facilities/pool-table.webp`, alt: "Racked balls on the red baize of the pool table" },
    ],
  },
  {
    id: "dining",
    kicker: "Restaurant & Bar",
    title: "Dine. Chill. Repeat.",
    body:
      "Everything is freshly prepared, from a quiet breakfast to a relaxed dinner. Pull up a chair in the marble-topped dining room, order a plate and pour a glass.",
    quote: "Come for relaxation, stay for the food.",
    images: [
      { src: `${A}/facilities/dining-hall.webp`, alt: "Dining room with marble-topped tables set for service" },
      { src: `${A}/facilities/plated-meal.webp`, alt: "Plated meal with fresh salad and fried plantain" },
    ],
  },
  {
    id: "lobby",
    kicker: "Arrival",
    title: "The getaway begins at the door",
    body:
      "Our lobby is more than a check-in point. Gilded chairs, timber walls and a warm welcome at reception, then up the glass stair to your room.",
    images: [
      { src: `${A}/gallery/lobby-gold.webp`, alt: "Lobby with gilded chairs and timber panelled wall" },
      { src: `${A}/facilities/reception.webp`, alt: "Reception desk with the Spring Inn crest" },
    ],
  },
];

export type GalleryItem = {
  src: string;
  alt: string;
  tag: "Rooms" | "Lounge" | "Dining" | "Spaces";
  video?: string;
  shape?: "tall" | "wide" | "square";
};

export const GALLERY: GalleryItem[] = [
  { src: `${A}/gallery/exterior-sky.webp`, alt: "Spring Inn's white facade against a blue sky", tag: "Spaces", shape: "tall" },
  { src: `${A}/facilities/dining-hall-2.webp`, alt: "Dining room laid for service", tag: "Dining", shape: "square" },
  { src: `${A}/videos/reel-tour-poster.webp`, video: `${A}/videos/reel-tour.mp4`, alt: "Reel: a walk through Spring Inn", tag: "Spaces", shape: "tall" },
  { src: `${A}/rooms/black-gold-red.webp`, alt: "Black and gold bedroom with red cushions", tag: "Rooms", shape: "tall" },
  { src: `${A}/gallery/chandelier.webp`, alt: "Crystal and gold chandelier", tag: "Spaces", shape: "tall" },
  { src: `${A}/gallery/lobby-lounge.webp`, alt: "Teal velvet sofa beneath the glass staircase", tag: "Spaces", shape: "square" },
  { src: `${A}/facilities/mocktail.webp`, alt: "A chilled red drink against green foliage", tag: "Dining", shape: "tall" },
  { src: `${A}/videos/reel-stay-poster.webp`, video: `${A}/videos/reel-stay.mp4`, alt: "Reel: a weekend staycation", tag: "Rooms", shape: "tall" },
  { src: `${A}/gallery/corridor-warm.webp`, alt: "Warm-lit corridor of guest rooms", tag: "Spaces", shape: "tall" },
  { src: `${A}/facilities/garden-lounge-wide.webp`, alt: "Green-canopied lounge with pool table", tag: "Lounge", shape: "tall" },
  { src: `${A}/rooms/walnut-detail.webp`, alt: "Gold silk cushion against walnut velvet", tag: "Rooms", shape: "tall" },
  { src: `${A}/facilities/vip-lounge-seats.webp`, alt: "Lounge seating in violet light", tag: "Lounge", shape: "tall" },
  { src: `${A}/videos/reel-solo-poster.webp`, video: `${A}/videos/reel-solo.mp4`, alt: "Reel: a quiet solo date", tag: "Dining", shape: "tall" },
  { src: `${A}/rooms/bathroom-shower.webp`, alt: "Marble bathroom with glass shower", tag: "Rooms", shape: "tall" },
  { src: `${A}/facilities/plated-meal-served.webp`, alt: "A freshly prepared plate being served", tag: "Dining", shape: "tall" },
  { src: `${A}/gallery/crest-wall.webp`, alt: "The SIHL crest at the entrance", tag: "Spaces", shape: "tall" },
  { src: `${A}/rooms/room-203.webp`, alt: "Room 203 door plate in gold", tag: "Rooms", shape: "tall" },
  { src: `${A}/videos/reel-xmas-poster.webp`, video: `${A}/videos/reel-xmas.mp4`, alt: "Reel: the festive season at Spring Inn", tag: "Lounge", shape: "tall" },
  { src: `${A}/gallery/staircase.webp`, alt: "Glass-balustraded staircase", tag: "Spaces", shape: "tall" },
  { src: `${A}/gallery/entrance.webp`, alt: "Entrance canopy with palm", tag: "Spaces", shape: "tall" },
];

export const REASONS = [
  {
    title: "Calm, in the middle of the city",
    body: "Just off Airport Road, yet away from the noise. A serene place to land, whether you're home for family or passing through.",
    image: `${A}/gallery/corridor.webp`,
  },
  {
    title: "Power, all day and all night",
    body: "24/7 power, so the air stays cool, the lights stay warm and nothing interrupts your rest.",
    image: `${A}/rooms/black-gold-angle.webp`,
  },
  {
    title: "Everything in one place",
    body: "Your room, the VIP lounge, the restaurant and the bar, all under one roof. Arrive, drop your bags and stay put.",
    image: `${A}/facilities/vip-lounge-wide.webp`,
  },
  {
    title: "Food that's freshly made",
    body: "Plates prepared to order, from breakfast to dinner, served in a quiet, marble-topped dining room.",
    image: `${A}/facilities/plated-meal.webp`,
  },
  {
    title: "Safe, secure and private",
    body: "A secured estate, security staff on site and CCTV, so you can switch off completely, alone or with the people you choose.",
    image: `${A}/gallery/entrance.webp`,
  },
  {
    title: "Comfort at an honest price",
    body: "Clean, quiet rooms and real privacy, priced to make sense. Luxury, made affordable.",
    image: `${A}/rooms/walnut-headboard.webp`,
  },
];

export const NAV = [
  { href: "#about", label: "The Hotel" },
  { href: "#rooms", label: "Rooms" },
  { href: "#experiences", label: "Lounge & Dining" },
  { href: "#gallery", label: "Gallery" },
  { href: "#location", label: "Location" },
];

// Genuine Google reviews, quoted word for word (excerpts marked with an ellipsis). Names as shown on Google, shortened.
export const REVIEWS = [
  {
    name: "Belinda A.",
    when: "Google review",
    text: "My stay at Spring Inn Hotel & Lounge was really enjoyable. The staff were so friendly and welcoming, and the place was clean and neat. I had a great experience and would gladly stay again.",
  },
  {
    name: "Nnenna I.",
    when: "Local Guide · Google review",
    text: "My experience was a beautiful one. The hotel is well situated in a secured estate. … The receptionist is courteous and professional. The kitchen's service is beautiful and even my special orders were provided at short notice.",
  },
  {
    name: "Victor P.",
    when: "Google review",
    text: "Spring INN hotel is so calm and peaceful Nice rooms And active workers",
  },
  {
    name: "Praise O.",
    when: "Google review",
    text: "It's a very nice and chill place to relax . Good accomodation and lounge.",
  },
  {
    name: "Evidence H.",
    when: "Google review",
    text: "A nice place to be I enjoyed my stay there, their services are good, and they have good food",
  },
];
