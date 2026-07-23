export const siteConfig = {
  name: "STYLELITE",
  tagline: "Look Stylish. Spend Less.",
  description:
    "Discover modern, stylish, and affordable fashion. Explore budget-friendly outfits, trending styles, and complete looks without breaking the bank.",
  contact: {
    email: "hello@stylelite.com",
    instagram: "@stylelite",
    whatsapp: "+91 90000 00000",
    pinterest: "STYLELITE",
    youtube: "STYLELITE",
  },
  navItems: [
    { label: "Home", href: "/" },
    { label: "Fashion", href: "/fashion" },
    { label: "Get the Look", href: "/looks" },
    { label: "Under ₹499", href: "/budget/under-499" },
    { label: "Under ₹999", href: "/budget/under-999" },
  ],
  footerLinks: [
    { label: "Explore Fashion", href: "/fashion" },
    { label: "Get the Look", href: "/looks" },
    { label: "Under ₹499", href: "/budget/under-499" },
    { label: "Under ₹999", href: "/budget/under-999" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
};

export const formatPrice = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export const getPriceLabel = (value: number) => 
  value < 300 ? "Under ₹299" : value < 500 ? "Under ₹499" : value < 1000 ? "Under ₹999" : "Under ₹1499";
