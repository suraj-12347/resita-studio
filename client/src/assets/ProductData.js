
// assets/ProductData.js

// ============================================
// 1. PRODUCT IMAGE IMPORTS
// ============================================

import product1 from "../images/1.jpg";
import product2 from "../images/2.jpg";
import product3 from "../images/3.jpg";
import product4 from "../images/4.jpg";
import product5 from "../images/5.jpg";
import product6 from "../images/6.jpg";
import product7 from "../images/7.jpg";
import product8 from "../images/8.jpg";
import product9 from "../images/9.jpg";
import product10 from "../images/10.jpg";
import product11 from "../images/11.jpg";
import product12 from "../images/2.jpg";
import product13 from "../images/13.jpg";
import product14 from "../images/14.jpg";
import product15 from "../images/15.png";
import product16 from "../images/16.png";
import product17 from "../images/17.png";
import product18 from "../images/18.png";
import product19 from "../images/19.png";
import product20 from "../images/20.png";
import product21 from "../images/16.png";
import product22 from "../images/22.png";
import product23 from "../images/24.png";

// ============================================
// 2. PRODUCT DATA
// Prices are stored as numbers, not strings.
// ============================================

const productData = [
  // ------------------------------------------
  // CLOCKS
  // ------------------------------------------

  {
    id: 2,
    name: "Personalized Resin Clock",
    category: "Clocks",
    image: product2,
    oldPrice: 1999,
    price: 1599,
    sale: true,
    link: "/products/resin-clock",
    description:
      "A personalized resin clock designed to add a handcrafted touch to your space.",
  },

  {
    id: 19,
    name: "Personalized Resin Clock",
    category: "Clocks",
    image: product19,
    oldPrice: 1999,
    price: 1599,
    sale: true,
    link: "/products/resin-clock",
    description:
      "A decorative resin clock made to bring a unique look to your home.",
  },

  {
    id: 16,
    name: "Personalized Resin Clock",
    category: "Clocks",
    image: product16,
    oldPrice: 1999,
    price: 1599,
    sale: true,
    link: "/products/resin-clock",
    description:
      "A handcrafted clock with a personalized decorative finish.",
  },

  {
    id: 18,
    name: "Personalized Resin Clock",
    category: "Clocks",
    image: product18,
    oldPrice: 1999,
    price: 1599,
    sale: true,
    link: "/products/resin-clock",
    description:
      "A unique resin clock suitable for thoughtful gifting and home decor.",
  },

  // ------------------------------------------
  // BIRTHDAY & CELEBRATION GIFTS
  // ------------------------------------------

  {
    id: 1,
    name: "Birthday Guest Dropbox",
    category: "Gifts",
    image: product1,
    oldPrice: 2899,
    price: 2499,
    sale: true,
    link: "/products/birthday-guest-dropbox",
    description:
      "A personalized guest dropbox for collecting special messages at celebrations.",
  },

  {
    id: 13,
    name: "Personalized Birthday Gift",
    category: "Gifts",
    image: product13,
    oldPrice: 1599,
    price: 1299,
    sale: true,
    link: "/products/birthday-gift",
    description:
      "A thoughtful personalized gift for making birthdays more memorable.",
  },

  {
    id: 11,
    name: "Customized Wedding Gift",
    category: "Gifts",
    image: product11,
    oldPrice: 2499,
    price: 1999,
    sale: true,
    link: "/products/wedding-gift",
    description:
      "A customized keepsake designed for weddings and meaningful occasions.",
  },

  {
    id: 7,
    name: "Customized Couple Gift",
    category: "Gifts",
    image: product7,
    oldPrice: 1999,
    price: 1699,
    sale: true,
    link: "/products/couple-gift",
    description:
      "A personalized gift created to celebrate special moments together.",
  },

  // ------------------------------------------
  // WALL ART & PHOTO FRAMES
  // ------------------------------------------

  {
    id: 3,
    name: "Customized Wall Art",
    category: "Wall Art",
    image: product3,
    oldPrice: 0,
    price: 1899,
    sale: false,
    link: "/products/customized-wall-art",
    description:
      "Customized wall art designed to add personality to your interiors.",
  },

  {
    id: 6,
    name: "Resin Photo Frame",
    category: "Photo Frames",
    image: product6,
    oldPrice: 0,
    price: 1299,
    sale: false,
    link: "/products/resin-photo-frame",
    description:
      "A handcrafted resin photo frame for displaying your favourite memories.",
  },

  {
    id: 14,
    name: "Premium Resin Keepsake",
    category: "Keepsakes",
    image: product14,
    oldPrice: 0,
    price: 1899,
    sale: false,
    link: "/products/resin-keepsake",
    description:
      "A decorative resin keepsake designed to preserve meaningful memories.",
  },

  // ------------------------------------------
  // HOME DECOR & SERVING
  // ------------------------------------------

  {
    id: 4,
    name: "Personalized Table Decor",
    category: "Table Decor",
    image: product4,
    oldPrice: 1499,
    price: 1199,
    sale: true,
    link: "/products/table-decor",
    description:
      "A decorative resin piece designed to enhance your tabletop styling.",
  },

  {
    id: 12,
    name: "Resin Serving Tray",
    category: "Table Decor",
    image: product12,
    oldPrice: 0,
    price: 1499,
    sale: false,
    link: "/products/resin-tray",
    description:
      "A stylish resin serving tray for decorative and serving arrangements.",
  },

  {
    id: 8,
    name: "Handcrafted Resin Art",
    category: "Resin Art",
    image: product8,
    oldPrice: 0,
    price: 2199,
    sale: false,
    link: "/products/resin-art",
    description:
      "A handcrafted resin artwork featuring a unique decorative finish.",
  },

  {
    id: 5,
    name: "Personalized Name Plate",
    category: "Home Decor",
    image: product5,
    oldPrice: 1799,
    price: 1499,
    sale: true,
    link: "/products/name-plate",
    description:
      "A personalized name plate designed to give your entrance a distinctive touch.",
  },

  // ------------------------------------------
  // KEYCHAINS
  // ------------------------------------------

  {
    id: 9,
    name: "Personalized Keychain",
    category: "Accessories",
    image: product9,
    oldPrice: 599,
    price: 399,
    sale: true,
    link: "/products/personalized-keychain",
    description:
      "A compact personalized resin accessory suitable for everyday use or gifting.",
  },

  // ------------------------------------------
  // RESIN JEWELLERY
  // ------------------------------------------

  {
    id: 10,
    name: "Resin Jewellery Set",
    category: "Jewellery",
    image: product10,
    oldPrice: 0,
    price: 999,
    sale: false,
    link: "/products/resin-jewellery",
    description:
      "A handcrafted resin jewellery set with a distinctive artistic style.",
  },

  {
    id: 20,
    name: "Resin Jewellery Set",
    category: "Jewellery",
    image: product20,
    oldPrice: 0,
    price: 999,
    sale: false,
    link: "/products/resin-jewellery",
    description:
      "A decorative resin jewellery set designed for a unique look.",
  },

  {
    id: 21,
    name: "Resin Jewellery Set",
    category: "Jewellery",
    image: product21,
    oldPrice: 0,
    price: 999,
    sale: false,
    link: "/products/resin-jewellery",
    description:
      "A handcrafted resin jewellery design with an artistic finish.",
  },

  {
    id: 22,
    name: "Resin Jewellery Set",
    category: "Jewellery",
    image: product22,
    oldPrice: 0,
    price: 999,
    sale: false,
    link: "/products/resin-jewellery",
    description:
      "A resin jewellery set suitable for gifting and personal styling.",
  },

  {
    id: 23,
    name: "Resin Jewellery Set",
    category: "Jewellery",
    image: product23,
    oldPrice: 0,
    price: 999,
    sale: false,
    link: "/products/resin-jewellery",
    description:
      "A unique resin jewellery piece featuring a handcrafted appearance.",
  },

  // ------------------------------------------
  // ADDITIONAL PRODUCTS
  // ------------------------------------------

  {
    id: 15,
    name: "Personalized Resin Clock",
    category: "Clocks",
    image: product15,
    oldPrice: 1999,
    price: 1599,
    sale: true,
    link: "/products/resin-clock",
    description:
      "A decorative resin clock with a personalized design.",
  },

  {
    id: 17,
    name: "Handcrafted Resin Art",
    category: "Resin Art",
    image: product17,
    oldPrice: 0,
    price: 2199,
    sale: false,
    link: "/products/resin-art",
    description:
      "A handcrafted resin art piece for your home or gifting collection.",
  },
];

// ============================================
// 3. EXPORT PRODUCT DATA
// ============================================

export default productData;
