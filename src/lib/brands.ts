export const brandGroups: { label: string; brands: string[] }[] = [
  { label: "Ultra Luxury & Heritage", brands: ["Hermès", "Chanel", "Louis Vuitton", "Dior", "Celine", "Bottega Veneta", "Loro Piana", "Goyard", "Delvaux", "Moynat", "Valextra", "Alaïa"] },
  { label: "High Fashion & Designer", brands: ["Gucci", "Prada", "Miu Miu", "Balenciaga", "Saint Laurent (YSL)", "Fendi", "Loewe", "Valentino", "Givenchy", "Versace", "Burberry", "Alexander McQueen", "Chloé", "Ferragamo", "Tod's", "Bulgari", "Cartier", "Tom Ford", "Jimmy Choo", "Roger Vivier", "Gianvito Rossi", "Christian Louboutin", "Manolo Blahnik", "Amina Muaddi", "Rene Caovilla", "Sergio Rossi", "Giuseppe Zanotti", "Mach & Mach"] },
  { label: "Contemporary & Avant-Garde", brands: ["Acne Studios", "Vivienne Westwood", "Maison Margiela", "Jacquemus", "Marc Jacobs", "Coach", "Tory Burch", "Kate Spade", "Michael Kors", "Longchamp", "Furla", "MCM", "Polène", "Mansur Gavriel", "Strathberry", "A.P.C.", "Isabel Marant", "Coperni", "Diesel", "Gentle Monster", "Bao Bao Issey Miyake", "Comme des Garçons", "Sacai", "Jil Sander", "The Row", "Khaite", "Toteme", "JW Anderson", "Stella McCartney", "Golden Goose", "Salomon", "Birkenstock (High-end Collab)"] },
  { label: "Thai Luxury & Designer", brands: ["BOYY", "Sirivannavari", "Disaya", "Sretsis", "Kloset", "ASAVA", "Vatanika", "Milin", "Issue", "Gentlewoman", "Pipatchara", "Siam1923", "Mitr", "Tallulah", "Fundao", "Muniga", "O&B", "Shaka"] },
  { label: "Streetwear & Niche", brands: ["Supreme", "Off-White", "BAPE", "Palace", "Fear of God", "Carhartt WIP", "Stand Oil", "Carlyn", "Samo Ondoh", "Marhen.J", "BTV (Beyond The Vines)"] },
];

export const allBrands = brandGroups.flatMap((g) => g.brands);
