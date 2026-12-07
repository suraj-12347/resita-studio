
// src/components/Products.jsx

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

const products = [
  {
    id: 1,
    name: "Birthday Guest Dropbox",
    image: product1,
    oldPrice: "Rs. 2,899.00",
    price: "Rs. 2,499.00",
    sale: true,
    link: "/products/birthday-guest-dropbox",
  },
  // {
  //   id: 2,
  //   name: "Personalized Resin Clock",
  //   image: product2,
  //   oldPrice: "Rs. 1,999.00",
  //   price: "Rs. 1,599.00",
  //   sale: true,
  //   link: "/products/resin-clock",
  // },
  {
    id: 3,
    name: "Customized Wall Art",
    image: product3,
    oldPrice: "",
    price: "Rs. 1,899.00",
    sale: false,
    link: "/products/customized-wall-art",
  },
  {
    id: 4,
    name: "Personalized Table Decor",
    image: product4,
    oldPrice: "Rs. 1,499.00",
    price: "Rs. 1,199.00",
    sale: true,
    link: "/products/table-decor",
  },
  {
    id: 5,
    name: "Personalized Name Plate",
    image: product5,
    oldPrice: "Rs. 1,799.00",
    price: "Rs. 1,499.00",
    sale: true,
    link: "/products/name-plate",
  },
  {
    id: 6,
    name: "Resin Photo Frame",
    image: product6,
    oldPrice: "",
    price: "Rs. 1,299.00",
    sale: false,
    link: "/products/resin-photo-frame",
  },
  {
    id: 7,
    name: "Customized Couple Gift",
    image: product7,
    oldPrice: "Rs. 1,999.00",
    price: "Rs. 1,699.00",
    sale: true,
    link: "/products/couple-gift",
  },
  {
    id: 8,
    name: "Handcrafted Resin Art",
    image: product8,
    oldPrice: "",
    price: "Rs. 2,199.00",
    sale: false,
    link: "/products/resin-art",
  },
  {
    id: 9,
    name: "Personalized Keychain",
    image: product9,
    oldPrice: "Rs. 599.00",
    price: "Rs. 399.00",
    sale: true,
    link: "/products/personalized-keychain",
  },
  {
    id: 10,
    name: "Resin Jewellery Set",
    image: product10,
    oldPrice: "",
    price: "Rs. 999.00",
    sale: false,
    link: "/products/resin-jewellery",
  },
  {
    id: 11,
    name: "Customized Wedding Gift",
    image: product11,
    oldPrice: "Rs. 2,499.00",
    price: "Rs. 1,999.00",
    sale: true,
    link: "/products/wedding-gift",
  },
  // {
  //   id: 12,
  //   name: "Resin Serving Tray",
  //   image: product12,
  //   oldPrice: "",
  //   price: "Rs. 1,499.00",
  //   sale: false,
  //   link: "/products/resin-tray",
  // },
  {
    id: 13,
    name: "Personalized Birthday Gift",
    image: product13,
    oldPrice: "Rs. 1,599.00",
    price: "Rs. 1,299.00",
    sale: true,
    link: "/products/birthday-gift",
  },
  {
    id: 14,
    name: "Premium Resin Keepsake",
    image: product14,
    oldPrice: "",
    price: "Rs. 1,899.00",
    sale: false,
    link: "/products/resin-keepsake",
  },
];

export default function Products() {
  return (
    <section className="w-full bg-white mt-10">
      {/* Heading */}
      <div className="bg-white px-4 py-8 text-center sm:py-10">
        <h2 className=" text-[27px] font-semibold leading-tight text-[#321c20] sm:text-3xl md:text-4xl">
          Shop the perfect gift,
          <span className="ml-1  text-[#c21865]">
            your way.
          </span>
        </h2>

        <p className="mx-auto mt-3 max-w-[540px] font-['Poppins',sans-serif] text-sm leading-6 tracking-wide text-[#705d60] sm:text-base">
          Not sure where to start? Browse by occasion, who it's
          for, or what you'd like to spend.
        </p>
      </div>

      {/* Product Grid */}
      <div className="mx-auto max-w-[1400px] px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {products.map((product) => (
            <a
              key={product.id}
              href={product.link}
              className="group block min-w-0"
            >
              {/* Product Image */}
              <div className="relative aspect-[0.92/1] w-full overflow-hidden rounded-md bg-[#f7f4f0]">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Sale Badge */}
                {product.sale && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-[#fff0df] px-3 py-1 font-['Poppins',sans-serif] text-[11px] font-medium text-[#352a25] sm:bottom-3 sm:left-3 sm:text-xs">
                    Sale
                  </span>
                )}
              </div>

              {/* Product Name */}
              <h3 className="mt-3 font-['Playfair_Display',serif] text-[13px] font-medium leading-5 text-[#292321] sm:text-[15px]">
                {product.name}
              </h3>

              {/* Product Price */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-['Poppins',sans-serif]">
                {product.oldPrice && (
                  <span className="text-[11px] text-[#77716d] line-through sm:text-sm">
                    {product.oldPrice}
                  </span>
                )}

                <span className="text-[13px] font-normal tracking-wide text-[#292321] sm:text-base">
                  From {product.price}
                </span>
              </div>
            </a>
          ))}
        </div>
        <button className="mx-auto mt-8 block  bg-[var(--ss-primary-color)] px-6 py-3 text-sm font-medium text-white hover:bg-[#a81554]">
          View All Products
        </button>
      </div>
    </section>
  );
}

