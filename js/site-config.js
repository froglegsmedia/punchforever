/* Punch Forever
   Change product names, notes, images, and the sanctuary here.
   Card order on the page is the order of this list.
   Each product's prices and sizes come live from the Shopify storefront
   (checkoutBase + "/products/" + handle + ".js"). The variants listed here
   are a fallback used only if that live lookup fails.
   "Buy now" goes straight to Shopify checkout through a cart permalink:
   checkoutBase + "/cart/" + variantId + ":" + quantity
   A product with no handle and no variants shows "Coming soon".
   donationPledge is optional. Leave it as an empty string to hide that line.
   Prices are US dollars.
*/
window.SITE_CONFIG = {
  checkoutBase: "https://shop.punchkunforever.com",
  products: [
    {
      id: "punch-hug",
      handle: "punch-hug-tee",
      name: "Punch hug tee",
      note: "White tee, sizes S to 3XL.",
      variantLabel: "Size",
      price: 29.99,
      variants: [
        { id: 68602100711788, label: "S", price: 29.99 },
        { id: 68602100744556, label: "M", price: 29.99 },
        { id: 68602100777324, label: "L", price: 29.99 },
        { id: 68602100810092, label: "XL", price: 29.99 },
        { id: 68602100842860, label: "2XL", price: 29.99 },
        { id: 68602100875628, label: "3XL", price: 29.99 }
      ],
      image: "assets/punch-hug-katakana.jpg?v=3",
      width: 1200,
      height: 1200,
      alt: "Storybook illustration of a baby macaque hugging an orangutan plush, with the Japanese word パンチ and a small heart"
    },
    {
      id: "hang-in-there-mug",
      handle: "hang-in-there-mug",
      name: "Hang in there mug",
      note: "White 11 oz ceramic mug.",
      price: 17.99,
      variants: [
        { id: 68602096222572, label: "11 oz", price: 17.99 }
      ],
      image: "assets/hang-in-there-mug-front.jpg?v=1",
      images: ["assets/hang-in-there-mug.jpg?v=3", "assets/hang-in-there-mug-front.jpg?v=1"],
      width: 1200,
      height: 1200,
      alt: "White ceramic mug printed with a baby macaque hanging from a branch while holding an orangutan plush, beside the words Hang in there"
    },
    {
      id: "punch-hug-sticker",
      handle: "punch-hug-sticker",
      name: "Punch hug sticker",
      note: "Kiss-cut vinyl sticker, 2 to 6 inches.",
      variantLabel: "Size",
      price: 4.99,
      variants: [
        { id: 68602097926508, label: "2\" \u00d7 2\"", price: 4.99 },
        { id: 68602097959276, label: "3\" \u00d7 3\"", price: 5.99 },
        { id: 68602097992044, label: "4\" \u00d7 4\"", price: 6.99 },
        { id: 68602098024812, label: "6\" \u00d7 6\"", price: 7.99 }
      ],
      image: "assets/punch-hug-sticker.jpg?v=1",
      width: 1200,
      height: 1200,
      alt: "Kiss-cut sticker of a baby macaque hugging an orangutan plush with パンチ and a heart, stuck on a laptop"
    }
  ],
  charity: {
    name: "Born Free USA Primate Sanctuary",
    url: "https://www.bornfreeusa.org/primate-sanctuary/donate/",
    donationPledge: ""
  }
};
