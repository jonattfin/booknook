import type { BookTitle, Dispute, Listing, MarketplaceMetric, Member, Order } from "../types";

const memberSeeds = [
  ["Ana Popescu", "Bucuresti", "Fictiune literara, stiinta si carti de buzunar.", "buyerSeller"],
  ["Andrei Ionescu", "Cluj-Napoca", "Fictiune SF si literatura universala.", "seller"],
  ["Mara Dumitrescu", "Timisoara", "Roman grafice, memorii si cluburi de lectura.", "buyer"],
  ["Matei Stan", "Brasov", "Istorie, carti vechi si colectii de familia.", "buyerSeller"],
  ["Elena Radu", "Iasi", "Poezie, eseuri si nonfictiune.", "seller"],
  ["Ioana Marinescu", "Sibiu", "Literatura de mistere si povestiri de calatorie.", "buyerSeller"],
  ["Alexandru Dobre", "Constanta", "Biografii, muzica si fictiune din sud.", "seller"],
  ["Mihai Enache", "Oradea", "Fantastica si recomandari de comunitate.", "buyerSeller"],
  ["Ruxandra Petre", "Craiova", "Tehnologie, design si viitor.", "seller"],
  ["Stefan Vlad", "Bucuresti", "Carte de arta si povestiri scurte.", "buyerSeller"],
  ["Irina Neagu", "Arad", "Poezie contemporana si literatura africana.", "buyerSeller"],
  ["Cezar Barbu", "Galati", "Fictiune latino-americana si aventuri maritime.", "seller"],
  ["Larisa Pavel", "Suceava", "Literatura tradusa si arte vizuale.", "buyerSeller"],
  ["Victor Tudor", "Ploiesti", "Stiinta, biografii si istorie.", "seller"],
  ["Cristina Ilie", "Pitesti", "Mistere de familie si fictiune nordica.", "buyerSeller"],
  ["Bogdan Stoica", "Targu Mures", "Carti sportive si istorie romana.", "seller"],
  ["Diana Popa", "Brasov", "Manga, eseuri si literatura japoneza.", "buyerSeller"],
  ["Florin Matei", "Cluj-Napoca", "Politica, memorii si stiinte sociale.", "seller"],
  ["Teodora Nistor", "Iasi", "Roman grafice si clasici francezi.", "buyerSeller"],
  ["Cosmin Radulescu", "Timisoara", "Gastronomie, calatorii si literatura contemporana.", "seller"],
] as const;

export const members: Member[] = memberSeeds.map((seed, index) => ({
  id: `member-${index + 1}`,
  name: seed[0],
  email: `${seed[0].toLowerCase().replace(" ", ".")}@example.com`,
  role: seed[3] as Member["role"],
  status: "Active",
  storefrontName: `Raftul lui ${seed[0].split(" ")[0]}`,
  salesCount: 8 + ((index * 7) % 28),
  purchaseCount: 4 + ((index * 5) % 19),
  rating: Number((4.6 + (index % 4) * 0.1).toFixed(1)),
  avatarUrl: `https://i.pravatar.cc/160?img=${index + 12}`,
  location: seed[1],
  bio: seed[2],
}));

export const currentMember = members[0];

const titles = [
  ["The Martian", "Andy Weir", "A stranded astronaut uses ingenuity to survive alone on Mars."],
  ["The Alchemist", "Paulo Coelho", "A shepherd follows his recurring dream toward a life-changing journey."],
  ["The Midnight Library", "Matt Haig", "A library offers glimpses into the lives that might have been."],
  ["Lessons in Chemistry", "Bonnie Garmus", "A determined chemist becomes an unlikely television cooking star."],
  ["Atomic Habits", "James Clear", "A practical guide to building good habits and removing bad ones."],
  ["Tomorrow, and Tomorrow, and Tomorrow", "Gabrielle Zevin", "Two friends build a creative partnership through the world of games."],
  ["Project Hail Mary", "Andy Weir", "A lone astronaut awakens to an impossible interstellar mission."],
  ["Circe", "Madeline Miller", "The exiled goddess discovers her power, voice, and place in the world."],
  ["The Housemaid", "Freida McFadden", "A new housekeeper discovers that a polished home hides dangerous secrets."],
  ["Dune", "Frank Herbert", "An heir is swept into a struggle for a desert planet and its precious resource."],
  ["The Name of the Rose", "Umberto Eco", "A medieval monastery becomes the scene of a labyrinthine mystery."],
  ["Pachinko", "Min Jin Lee", "Four generations of a Korean family pursue belonging and survival."],
  ["Kindred", "Octavia E. Butler", "A modern Black woman is repeatedly pulled into antebellum Maryland."],
  ["The Silent Patient", "Alex Michaelides", "A therapist becomes obsessed with uncovering why an artist stopped speaking."],
  ["Remarkably Bright Creatures", "Shelby Van Pelt", "An unlikely friendship grows between a widow and an unusually observant octopus."],
] as const;

const coverPalette = ["#b95b3d", "#d3a64a", "#31566f", "#648f86", "#f0a23a", "#7c8bb5", "#9b4d4d", "#4f7a67", "#9b5f78", "#6b6fa3"];

export const books: BookTitle[] = Array.from({ length: 1000 }, (_, index) => {
  const seed = titles[index % titles.length];
  const edition = Math.floor(index / titles.length) + 1;
  return {
    id: `title-${index + 1}`,
    isbn: `978${String(1000000000 + index).slice(0, 10)}`,
    title: edition === 1 ? seed[0] : `${seed[0]}: Edition ${edition}`,
    authors: [seed[1]],
    publisher: ["Crown", "HarperOne", "Viking", "Doubleday", "Avery"][index % 5],
    language: "English",
    publicationYear: 2014 + (index % 12),
    coverColor: coverPalette[index % coverPalette.length],
    coverImage: `https://picsum.photos/seed/booknook-${index + 1}/600/900`,
    summary: seed[2],
    activeListingCount: 1,
  };
});

export const listings: Listing[] = Array.from({ length: 1000 }, (_, index) => {
  const seller = members[index % members.length];
  const conditions: Listing["condition"][] = ["LikeNew", "VeryGood", "Good", "Acceptable", "Poor"];
  const formats: Listing["format"][] = ["Paperback", "Hardcover", "Other"];
  const condition = conditions[(index * 3) % conditions.length];
  return {
    id: `listing-${index + 1}`,
    titleId: books[index].id,
    sellerId: seller.id,
    format: formats[index % formats.length],
    condition,
    status: index > 0 && index % 11 === 0 ? "Sold" : index > 0 && index % 7 === 0 ? "Reserved" : "Active",
    description: `${seller.storefrontName} has enjoyed this copy and keeps it in readable, clearly described condition.`,
    defects: condition === "LikeNew" ? [] : condition === "Acceptable" ? ["Shelf wear", "Previous owner's name"] : ["Minor cover wear"],
    priceMinor: 899 + ((index * 137) % 2400),
    currency: "RON",
    shippingMinor: index % 4 === 0 ? 0 : 299 + (index % 3) * 100,
    imageCount: 1 + (index % 4),
    createdAt: new Date(Date.UTC(2026, 11, 12 - (index % 12))).toISOString(),
  };
});

export const orders: Order[] = [
  { id: "order-1", buyerId: "member-3", sellerId: "member-1", listingId: "listing-4", listingTitleSnapshot: "The Midnight Library", itemSubtotalMinor: 999, shippingMinor: 499, totalMinor: 1498, currency: "RON", status: "Shipped", paymentReference: "pi_demo_1", trackingNumber: "940011820", carrier: "USPS", createdAt: "2026-12-08T12:00:00Z" },
  { id: "order-2", buyerId: "member-1", sellerId: "member-2", listingId: "listing-3", listingTitleSnapshot: "The Alchemist", itemSubtotalMinor: 1199, shippingMinor: 399, totalMinor: 1598, currency: "RON", status: "Delivered", paymentReference: "pi_demo_2", trackingNumber: "783002112", carrier: "UPS", createdAt: "2026-12-05T12:00:00Z" },
];

export const disputes: Dispute[] = [
  { id: "dispute-1", orderId: "order-1", reporterId: "member-3", category: "NotAsDescribed", status: "Open", description: "The listing said Good but the received copy has a torn spine.", resolutionNote: "", refundMinor: 0, createdAt: "2026-12-11T12:00:00Z" },
];

export const marketplaceMetrics: MarketplaceMetric[] = [
  { period: "Week 1", activeMembers: 42, activeListings: 120, completedSales: 18, checkoutConversion: 62, paymentFailurePercent: 1.2, disputePercent: 2.1 },
  { period: "Week 2", activeMembers: 58, activeListings: 176, completedSales: 31, checkoutConversion: 68, paymentFailurePercent: 0.8, disputePercent: 1.7 },
];
