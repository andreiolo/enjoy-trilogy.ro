import type { Metadata } from "next";
import ConsentAnalytics from "./components/ConsentAnalytics";
// Fonturile stau în site (pachetele @fontsource), nu se mai descarcă de la Google la fiecare construire.
import "@fontsource-variable/fraunces";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/playfair-display/600-italic.css";
import "@fontsource/playfair-display/700-italic.css";
import "@fontsource/poppins/300.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/great-vibes/400.css";
import "@fontsource/im-fell-english-sc/400.css";
import "@fontsource/montserrat/300.css";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import { menuData } from "./menu-data";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trilogy · Restaurant & Events · Vulcan",
  description:
    "Restaurant Trilogy — The perfect Trilogy of Taste. Mâncare gătită cu pasiune în Valea Jiului.",
  robots: { index: true, follow: true },
  verification: {
    google: "-FKXaGH91lqEWhRU3zgiiIw4EoPAXokwE5N3OPojtf0",
  },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Trilogy · Restaurant & Events · Vulcan",
    description:
      "Restaurant Trilogy — The perfect Trilogy of Taste. Mâncare gătită cu pasiune în Valea Jiului.",
    url: "https://www.enjoytrilogy.ro",
    siteName: "Restaurant Trilogy",
    images: [
      {
        url: "https://www.enjoytrilogy.ro/icon-512.png",
        width: 512,
        height: 512,
        alt: "Restaurant Trilogy Logo",
      },
    ],
    locale: "ro_RO",
    type: "website",
  },
};

const restaurantJsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Restaurant Trilogy",
  image: "https://www.enjoytrilogy.ro/icon-512.png",
  url: "https://www.enjoytrilogy.ro",
  telephone: "+40728385754",
  email: "enjoy.trilogy@gmail.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Mihai Viteazu nr. 26, Bl. 18, Parter",
    addressLocality: "Vulcan",
    addressRegion: "Hunedoara",
    postalCode: "336200",
    addressCountry: "RO",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.5",
    reviewCount: "904",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "09:30",
      closes: "22:00",
    },
  ],
  servesCuisine: "Romanian",
  priceRange: "$$",
  menu: "https://www.enjoytrilogy.ro/meniu.pdf",
  hasMenu: {
    "@type": "Menu",
    name: "Meniu Restaurant Trilogy",
    url: "https://www.enjoytrilogy.ro/meniu.pdf",
    hasMenuSection: menuData.map((cat) => ({
      "@type": "MenuSection",
      name: cat.label,
      description: cat.tagline,
      hasMenuItem: cat.items.map((item) => ({
        "@type": "MenuItem",
        name: item.name,
        ...(item.desc ? { description: item.desc } : {}),
        offers: {
          "@type": "Offer",
          price: item.price,
          priceCurrency: "RON",
        },
        ...(item.tags?.includes("vegetarian") ? { suitableForDiet: "https://schema.org/VegetarianDiet" } : {}),
      })),
    })),
  },
  sameAs: [
    "https://www.facebook.com/TrilogyVulcan",
    "https://www.instagram.com/enjoy.trilogy/",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(restaurantJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
        <ConsentAnalytics />
      </body>
    </html>
  );
}
