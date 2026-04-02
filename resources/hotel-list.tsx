import { useState } from "react";
import {
  McpUseProvider,
  useWidget,
  useWidgetTheme,
  type WidgetMetadata,
} from "mcp-use/react";
import { z } from "zod";

const propsSchema = z.object({
  hotels: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      neighborhood: z.string(),
      rating: z.number(),
      reviewCount: z.number(),
      pricePerNight: z.number(),
      image: z.string(),
      amenities: z.array(z.string()),
      description: z.string(),
      stars: z.number(),
      freeCancel: z.boolean(),
      breakfastIncluded: z.boolean(),
    })
  ),
  totalCount: z.number(),
  filters: z.object({
    neighborhood: z.string(),
    maxPrice: z.number().nullable(),
    minRating: z.number().nullable(),
    stars: z.number().nullable(),
  }),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Display a list of NYC hotels in a Booking.com-style layout",
  props: propsSchema,
  exposeAsTool: false,
};

type Props = z.infer<typeof propsSchema>;

function useColors() {
  const theme = useWidgetTheme();
  const dark = theme === "dark";
  return {
    bg: dark ? "#1a1a2e" : "#ffffff",
    cardBg: dark ? "#16213e" : "#ffffff",
    text: dark ? "#e0e0e0" : "#1a1a1a",
    textSecondary: dark ? "#a0a0b0" : "#6b6b6b",
    border: dark ? "#2a2a4a" : "#e8e8e8",
    primary: "#003580",
    primaryLight: dark ? "#1a4a8a" : "#ebf3ff",
    accent: "#0071c2",
    accentHover: dark ? "#0083e0" : "#00487a",
    green: dark ? "#00a870" : "#008009",
    orange: "#ff8000",
    yellow: "#febb02",
    tagBg: dark ? "#1e3a5f" : "#f0f6ff",
    tagText: dark ? "#7cb8ff" : "#003580",
    hoverBg: dark ? "#1e2a4a" : "#f7faff",
  };
}

function StarRating({ stars }: { stars: number }) {
  const colors = useColors();
  return (
    <span style={{ display: "inline-flex", gap: 1 }}>
      {Array.from({ length: stars }).map((_, i) => (
        <svg
          key={i}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill={colors.yellow}
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </span>
  );
}

function RatingBadge({
  rating,
  reviewCount,
}: {
  rating: number;
  reviewCount: number;
}) {
  const colors = useColors();
  const label =
    rating >= 9
      ? "Wonderful"
      : rating >= 8
        ? "Very Good"
        : rating >= 7
          ? "Good"
          : "Pleasant";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div
        style={{
          backgroundColor: colors.primary,
          color: "#fff",
          padding: "4px 8px",
          borderRadius: "6px 6px 6px 0",
          fontWeight: 700,
          fontSize: 14,
          minWidth: 32,
          textAlign: "center",
        }}
      >
        {rating.toFixed(1)}
      </div>
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, color: colors.text }}>
          {label}
        </div>
        <div style={{ fontSize: 12, color: colors.textSecondary }}>
          {reviewCount.toLocaleString()} reviews
        </div>
      </div>
    </div>
  );
}

function HotelCard({
  hotel,
  isSelected,
  onSelect,
}: {
  hotel: Props["hotels"][number];
  isSelected: boolean;
  onSelect: () => void;
}) {
  const colors = useColors();

  return (
    <div
      onClick={onSelect}
      style={{
        display: "flex",
        gap: 16,
        padding: 16,
        border: `1px solid ${isSelected ? colors.accent : colors.border}`,
        borderRadius: 8,
        backgroundColor: isSelected ? colors.hoverBg : colors.cardBg,
        cursor: "pointer",
        transition: "all 0.15s ease",
      }}
    >
      {/* Image */}
      <div
        style={{
          flex: "0 0 200px",
          height: 160,
          borderRadius: 6,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <img
          src={hotel.image}
          alt={hotel.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        {hotel.freeCancel && (
          <div
            style={{
              position: "absolute",
              top: 8,
              left: 8,
              backgroundColor: colors.green,
              color: "#fff",
              fontSize: 11,
              fontWeight: 600,
              padding: "3px 8px",
              borderRadius: 4,
            }}
          >
            Free cancellation
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 2,
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: 17,
                  fontWeight: 700,
                  color: colors.accent,
                }}
              >
                {hotel.name}
              </h3>
              <StarRating stars={hotel.stars} />
            </div>
            <div
              style={{
                fontSize: 13,
                color: colors.accent,
                textDecoration: "underline",
                marginBottom: 4,
              }}
            >
              {hotel.neighborhood}, New York
            </div>
          </div>
          <RatingBadge rating={hotel.rating} reviewCount={hotel.reviewCount} />
        </div>

        <p
          style={{
            margin: 0,
            fontSize: 13,
            color: colors.textSecondary,
            lineHeight: 1.4,
          }}
        >
          {hotel.description}
        </p>

        {/* Tags */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 2 }}>
          {hotel.breakfastIncluded && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: colors.green,
                backgroundColor: "transparent",
              }}
            >
              Breakfast included
            </span>
          )}
          {hotel.amenities.slice(0, 4).map((a) => (
            <span
              key={a}
              style={{
                fontSize: 11,
                padding: "3px 8px",
                borderRadius: 4,
                backgroundColor: colors.tagBg,
                color: colors.tagText,
              }}
            >
              {a}
            </span>
          ))}
        </div>

        {/* Price */}
        <div
          style={{
            marginTop: "auto",
            textAlign: "right",
            paddingTop: 4,
          }}
        >
          <div style={{ fontSize: 12, color: colors.textSecondary }}>
            1 night, 2 adults
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: colors.text,
            }}
          >
            ${hotel.pricePerNight}
          </div>
          <div style={{ fontSize: 12, color: colors.textSecondary }}>
            +${ Math.round(hotel.pricePerNight * 0.14) } taxes and fees
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HotelList() {
  const { props, isPending } = useWidget<Props>();
  const colors = useColors();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"rating" | "priceLow" | "priceHigh">(
    "rating"
  );

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <div
          style={{
            padding: 40,
            textAlign: "center",
            color: "#6b6b6b",
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          <div style={{ fontSize: 28, marginBottom: 12 }}>Searching...</div>
          <p style={{ fontSize: 14 }}>Finding the best hotels in NYC</p>
        </div>
      </McpUseProvider>
    );
  }

  const sorted = [...props.hotels].sort((a, b) => {
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "priceLow") return a.pricePerNight - b.pricePerNight;
    return b.pricePerNight - a.pricePerNight;
  });

  return (
    <McpUseProvider autoSize>
      <div
        style={{
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          backgroundColor: colors.bg,
          color: colors.text,
          padding: 20,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
            paddingBottom: 12,
            borderBottom: `1px solid ${colors.border}`,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
              New York City: {props.totalCount} propert{props.totalCount !== 1 ? "ies" : "y"} found
            </h2>
            {props.filters.neighborhood !== "All" && (
              <div style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
                Filtered by: {props.filters.neighborhood}
              </div>
            )}
          </div>

          {/* Sort */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, color: colors.textSecondary }}>
              Sort by:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              style={{
                padding: "6px 10px",
                borderRadius: 4,
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.cardBg,
                color: colors.text,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              <option value="rating">Top reviewed</option>
              <option value="priceLow">Price (low to high)</option>
              <option value="priceHigh">Price (high to low)</option>
            </select>
          </div>
        </div>

        {/* Hotel list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {sorted.map((hotel) => (
            <HotelCard
              key={hotel.id}
              hotel={hotel}
              isSelected={selectedId === hotel.id}
              onSelect={() =>
                setSelectedId(selectedId === hotel.id ? null : hotel.id)
              }
            />
          ))}
        </div>
      </div>
    </McpUseProvider>
  );
}
