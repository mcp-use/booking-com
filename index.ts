import { MCPServer, widget, text, error } from "mcp-use/server";
import { z } from "zod";

const server = new MCPServer({
  name: "nyc-hotel-finder",
  title: "NYC Hotel Finder",
  version: "1.0.0",
  description: "Browse and discover hotels in New York City",
  baseUrl: process.env.MCP_URL || "http://localhost:3000",
  favicon: "favicon.ico",
  websiteUrl: "https://mcp-use.com",
  icons: [
    {
      src: "icon.svg",
      mimeType: "image/svg+xml",
      sizes: ["512x512"],
    },
  ],
});

// Mock hotel data for NYC
const hotels = [
  {
    id: "1",
    name: "The Plaza Hotel",
    neighborhood: "Midtown",
    rating: 9.2,
    reviewCount: 4821,
    pricePerNight: 695,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop",
    amenities: ["Spa", "Pool", "Restaurant", "Fitness Center", "Concierge"],
    description: "Iconic luxury hotel overlooking Central Park with world-class dining and spa services.",
    stars: 5,
    freeCancel: true,
    breakfastIncluded: false,
  },
  {
    id: "2",
    name: "The Standard, High Line",
    neighborhood: "Meatpacking District",
    rating: 8.7,
    reviewCount: 3215,
    pricePerNight: 385,
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&h=300&fit=crop",
    amenities: ["Rooftop Bar", "Restaurant", "Fitness Center", "Bike Rental"],
    description: "Trendy hotel straddling the High Line with panoramic views of the Hudson River.",
    stars: 4,
    freeCancel: true,
    breakfastIncluded: true,
  },
  {
    id: "3",
    name: "Pod 51",
    neighborhood: "Midtown East",
    rating: 7.8,
    reviewCount: 5640,
    pricePerNight: 129,
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&h=300&fit=crop",
    amenities: ["Rooftop Deck", "Shared Kitchen", "WiFi"],
    description: "Compact, efficient micro-hotel ideal for budget-conscious travelers exploring Manhattan.",
    stars: 3,
    freeCancel: false,
    breakfastIncluded: false,
  },
  {
    id: "4",
    name: "The Beekman",
    neighborhood: "Financial District",
    rating: 9.0,
    reviewCount: 2187,
    pricePerNight: 475,
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop",
    amenities: ["Restaurant", "Bar", "Fitness Center", "Concierge", "Spa"],
    description: "Historic landmark transformed into a refined luxury hotel with a stunning Victorian atrium.",
    stars: 5,
    freeCancel: true,
    breakfastIncluded: true,
  },
  {
    id: "5",
    name: "citizenM New York Bowery",
    neighborhood: "Lower East Side",
    rating: 8.5,
    reviewCount: 3890,
    pricePerNight: 199,
    image: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400&h=300&fit=crop",
    amenities: ["Rooftop Bar", "Living Room", "WiFi", "Self Check-in"],
    description: "Modern, tech-forward hotel with mood-controlled rooms and a vibrant rooftop bar.",
    stars: 4,
    freeCancel: true,
    breakfastIncluded: false,
  },
  {
    id: "6",
    name: "The Williamsburg Hotel",
    neighborhood: "Brooklyn",
    rating: 8.3,
    reviewCount: 1954,
    pricePerNight: 289,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=300&fit=crop",
    amenities: ["Pool", "Restaurant", "Bar", "Fitness Center", "Water Tower Bar"],
    description: "Industrial-chic Brooklyn hotel with a rooftop pool and stunning skyline views.",
    stars: 4,
    freeCancel: true,
    breakfastIncluded: false,
  },
  {
    id: "7",
    name: "Arlo NoMad",
    neighborhood: "NoMad",
    rating: 8.1,
    reviewCount: 2760,
    pricePerNight: 219,
    image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400&h=300&fit=crop",
    amenities: ["Restaurant", "Bar", "Fitness Center", "Co-working Space"],
    description: "Stylish micro-hotel in the heart of NoMad with curated social spaces and dining.",
    stars: 4,
    freeCancel: false,
    breakfastIncluded: false,
  },
  {
    id: "8",
    name: "The Mark Hotel",
    neighborhood: "Upper East Side",
    rating: 9.4,
    reviewCount: 1320,
    pricePerNight: 950,
    image: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=400&h=300&fit=crop",
    amenities: ["Spa", "Restaurant", "Bar", "Fitness Center", "Pedicab Service", "Sailboat"],
    description: "Ultra-luxury boutique hotel steps from the Met with Jean-Georges dining.",
    stars: 5,
    freeCancel: true,
    breakfastIncluded: true,
  },
];

server.tool(
  {
    name: "search-hotels",
    description: "Search for hotels in New York City. Filter by neighborhood, price range, minimum rating, or star category.",
    schema: z.object({
      neighborhood: z.string().optional().describe("Filter by neighborhood (e.g., 'Midtown', 'Brooklyn', 'Financial District')"),
      maxPrice: z.number().optional().describe("Maximum price per night in USD"),
      minRating: z.number().optional().describe("Minimum guest rating (0-10)"),
      stars: z.number().optional().describe("Filter by star rating (3, 4, or 5)"),
    }),
    widget: {
      name: "hotel-list",
      invoking: "Searching NYC hotels...",
      invoked: "Hotels found",
    },
  },
  async ({ neighborhood, maxPrice, minRating, stars }) => {
    let filtered = [...hotels];

    if (neighborhood) {
      filtered = filtered.filter(
        (h) => h.neighborhood.toLowerCase().includes(neighborhood.toLowerCase())
      );
    }
    if (maxPrice !== undefined) {
      filtered = filtered.filter((h) => h.pricePerNight <= maxPrice);
    }
    if (minRating !== undefined) {
      filtered = filtered.filter((h) => h.rating >= minRating);
    }
    if (stars !== undefined) {
      filtered = filtered.filter((h) => h.stars === stars);
    }

    // Sort by rating descending
    filtered.sort((a, b) => b.rating - a.rating);

    if (filtered.length === 0) {
      return error("No hotels found matching your criteria. Try broadening your search.");
    }

    return widget({
      props: {
        hotels: filtered,
        totalCount: filtered.length,
        filters: {
          neighborhood: neighborhood || "All",
          maxPrice: maxPrice || null,
          minRating: minRating || null,
          stars: stars || null,
        },
      },
      output: text(
        `Found ${filtered.length} hotel${filtered.length !== 1 ? "s" : ""} in NYC.\n\n` +
          filtered
            .map(
              (h) =>
                `- ${h.name} (${h.neighborhood}) - $${h.pricePerNight}/night, ${h.rating}/10 rating, ${h.stars} stars`
            )
            .join("\n")
      ),
    });
  }
);

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
console.log(`Server running on port ${PORT}`);
server.listen(PORT);
