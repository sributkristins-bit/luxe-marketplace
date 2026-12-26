/**
 * LUXE MARKET brand catalogue.
 * This is a discovery list, not an exhaustive list of every brand ever made.
 * Sellers can always enter a brand manually through BrandSelect.
 */
const brandGroupSource: { label: string; brands: string[] }[] = [
  {
    label: "Ultra Luxury & Heritage",
    brands: [
      "Hermès", "Chanel", "Louis Vuitton", "Dior", "Celine", "Bottega Veneta",
      "Loro Piana", "Goyard", "Delvaux", "Moynat", "Valextra", "Alaïa",
      "Brunello Cucinelli", "Kiton", "Zegna", "Berluti", "Stefano Ricci",
      "Brioni", "Ralph Lauren Purple Label", "The Row", "Khaite", "Loro Piana",
      "Faure Le Page", "Serapian", "Moreau Paris", "Métier", "Savette", "Asprey",
      "Smythson", "Aspinal of London", "Mark Cross", "Ghurka", "Ettinger",
      "Il Bisonte", "Moynat", "Fauré Le Page",
    ],
  },
  {
    label: "Luxury Fashion Houses",
    brands: [
      "Gucci", "Prada", "Miu Miu", "Balenciaga", "Saint Laurent (YSL)", "Fendi",
      "Loewe", "Valentino", "Givenchy", "Versace", "Burberry", "Alexander McQueen",
      "Chloé", "Ferragamo", "Tod's", "Bulgari", "Cartier", "Tom Ford", "Jimmy Choo",
      "Roger Vivier", "Gianvito Rossi", "Christian Louboutin", "Manolo Blahnik",
      "Amina Muaddi", "Rene Caovilla", "Sergio Rossi", "Giuseppe Zanotti", "Mach & Mach",
      "Balmain", "Lanvin", "Maison Kitsuné", "Max Mara", "Mackage", "Moncler",
      "Canada Goose", "Burberry", "Vivienne Westwood", "Stella McCartney", "Chanel",
      "Dolce & Gabbana", "Moschino", "Etro", "Missoni", "Comme des Garçons",
    ],
  },
  {
    label: "Luxury Watches & Fine Jewelry",
    brands: [
      "Rolex", "Patek Philippe", "Audemars Piguet", "Vacheron Constantin", "Richard Mille",
      "A. Lange & Söhne", "Jaeger-LeCoultre", "IWC Schaffhausen", "Panerai", "Omega",
      "TAG Heuer", "Hublot", "Breitling", "Longines", "Tudor", "Grand Seiko", "Zenith",
      "Cartier", "Van Cleef & Arpels", "Tiffany & Co.", "Boucheron", "Chaumet", "Buccellati",
      "Messika", "Chopard", "Piaget", "Mikimoto", "Graff", "Harry Winston", "De Beers",
      "David Yurman", "Swarovski", "Pandora", "Pomellato", "Bvlgari", "Fred", "Repossi",
      "Dinh Van", "Qeelin", "Tasakia", "Mellerio", "Akillis",
    ],
  },
  {
    label: "Contemporary, Niche & Independent",
    brands: [
      "Acne Studios", "Maison Margiela", "Jacquemus", "Marc Jacobs", "Coach", "Tory Burch",
      "Kate Spade", "Michael Kors", "Longchamp", "Furla", "MCM", "Polène", "Mansur Gavriel",
      "Strathberry", "A.P.C.", "Isabel Marant", "Coperni", "Diesel", "Gentle Monster",
      "Bao Bao Issey Miyake", "Sacai", "Jil Sander", "Toteme", "JW Anderson", "Golden Goose",
      "Salomon", "Birkenstock", "Lemaire", "Hereu", "Dragon Diffusion", "Wandler",
      "Aesther Ekme", "Neous", "ATP Atelier", "Little Liffner", "Elleme", "Cafuné",
      "Manu Atelier", "Staud", "Cult Gaia", "By Far", "Songmont", "Cuyana", "Fleuron",
      "Le Tanneur", "Leo et Violette", "RSVP Paris", "Rouje", "Ganni", "Our Legacy",
      "Nanushka", "Rejina Pyo", "Peter Do", "Christopher Esber", "Proenza Schouler",
      "3.1 Phillip Lim", "Altuzarra", "Roksanda", "Simone Rocha", "Loeffler Randall",
      "A.P.C.", "Ader Error", "Ami Paris", "Arket", "COS", "Sandro", "Maje", "ba&sh",
      "Claudie Pierlot", "APM Monaco", "Missoma", "Mejuri", "Monica Vinader",
    ],
  },
  {
    label: "Streetwear, Denim & Sneakers",
    brands: [
      "Supreme", "Off-White", "BAPE", "Palace", "Fear of God", "Fear of God Essentials",
      "Carhartt WIP", "Stüssy", "Kith", "A Bathing Ape", "Human Made", "Comme des Garçons PLAY",
      "Nike", "Adidas", "New Balance", "ASICS", "On", "HOKA", "Converse", "Vans",
      "Jordan", "Yeezy", "Puma", "Reebok", "Autry", "Veja", "Golden Goose",
      "Stand Oil", "Carlyn", "Samo Ondoh", "Marhen.J", "Beyond The Vines", "BTV",
      "ADER ERROR", "Diesel", "G-Star RAW", "Levi's", "GUESS", "A.P.C. Denim",
    ],
  },
  {
    label: "Thai Designers & Brands",
    brands: [
      "BOYY", "SIRIVANNAVARI", "PIPATCHARA", "S'uvimol", "Pattric Boyle", "Pichaya",
      "Vickteerut", "Sretsis", "Disaya", "Kloset", "ASAVA", "Vatanika", "Milin", "ISSUE",
      "Gentlewoman", "Siam1923", "Siam1928", "Mitr", "Tallulah", "Fundao", "Muniga", "O&B", "Shaka",
      "Rotsaniyom", "Landmee", "La Boutique", "TANDT", "Matter Makers", "Greyhound Original",
      "Jaspal", "Lyn", "Lyn Around", "CPS CHAPS", "PONY STONE", "Prapakas", "POEM",
      "Chai Gold Label", "Theatre", "Ticha", "Everyday Karmakamet", "RALLY MOVEMENT",
      "Soda", "DoiTung", "NaRaYa",
    ],
  },
];

// Match catalogue names consistently across listing and directory views.
export function brandKey(name: string): string {
  return name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .trim().toLowerCase().replace(/\s+/g, " ").replace(/\s*\(ysl\)$/, "");
}

// Keep the catalogue unique across groups while preserving display order.
const seenBrands = new Set<string>();
export const brandGroups = brandGroupSource.map((group) => ({
  label: group.label,
  brands: group.brands
    .map((brand) => brand.trim())
    .filter((brand) => {
      const key = brandKey(brand);
      if (!key || seenBrands.has(key)) return false;
      seenBrands.add(key);
      return true;
    }),
}));
export const allBrands = brandGroups.flatMap((group) => group.brands);
