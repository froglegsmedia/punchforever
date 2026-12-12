/* Punch Forever
   Change prices, product links, and the sanctuary here.
   Card order on the page is the order of this list.
   A product url of "#" shows "Coming soon" instead of a buy link.
   donationPledge is optional. Leave it as an empty string to hide that line.
   Prices are US dollars.
*/
window.SITE_CONFIG = {
  products: [
    {
      id: "punch-hug",
      name: "Punch hug tee",
      note: "White tee, sizes S to 3XL.",
      price: 29.99,
      url: "https://532r-jbb6tk-xg.myshopify.com/products/punch-hug-tee",
      image: "assets/punch-hug-katakana.jpg?v=3",
      width: 1200,
      height: 1200,
      alt: "Storybook illustration of a baby macaque hugging an orangutan plush, with the Japanese word パンチ and a small heart"
    },
    {
      id: "hang-in-there-mug",
      name: "Hang in there mug",
      note: "White 11 oz ceramic mug.",
      price: 17.99,
      url: "https://532r-jbb6tk-xg.myshopify.com/products/hang-in-there-mug",
      image: "assets/hang-in-there-mug.jpg?v=3",
      images: ["assets/hang-in-there-mug.jpg?v=3", "assets/hang-in-there-mug-front.jpg?v=1"],
      width: 1200,
      height: 1200,
      alt: "White ceramic mug printed with a baby macaque hanging from a branch while holding an orangutan plush, beside the words Hang in there"
    },
    {
      id: "punch-hug-sticker",
      name: "Punch hug sticker",
      note: "Kiss-cut vinyl sticker, 2 to 6 inches.",
      price: 4.99,
      url: "https://532r-jbb6tk-xg.myshopify.com/products/punch-hug-sticker",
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
