export type NavItem = {
  label: string;
  href: string;
  children?: readonly NavItem[];
};

export const site = {
  name: "De Islamitische Kraamzorg",
  url: "https://deislamitischekraamzorg.nl",
  description:
    "Islamitische kraamzorg in Utrecht, Zeist, Nieuwegein, Houten en Gorinchem. Liefdevolle kraamzorg afgestemd op uw geloof. 24/7 bereikbaar.",
  phone: "06-34426489",
  phoneIntl: "+31634426489",
  phoneLink: "tel:+31634426489",
  whatsapp: "https://wa.me/31634426489",
  email: "info@deislamitischekraamzorg.nl",
  facebook: "https://www.facebook.com/share/1Ef8FCwy7t/",
  location: "Utrecht",
  address: {
    locality: "Utrecht",
    country: "NL",
  },
  openingHours: "Ma-Zo 00:00-23:59",
  kvk: "73038180",
  kckz: "217968",
  agb: "33330985",
} as const;

export const nav: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Over ons", href: "/over-ons" },
  { label: "Kraamzorg", href: "/kraamzorg" },
  {
    label: "Werkgebied",
    href: "#",
    children: [
      { label: "Utrecht & omstreken", href: "/utrecht" },
      { label: "Gorinchem & omstreken", href: "/gorinchem" },
    ],
  },
  { label: "Reviews", href: "/reviews" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerNav: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Over ons", href: "/over-ons" },
  { label: "Kraamzorg", href: "/kraamzorg" },
  { label: "Reviews", href: "/reviews" },
  { label: "Contact", href: "/contact" },
] as const;
