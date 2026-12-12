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
      id: "punch",
      name: "PUNCH tee",
      note: "White tee, sizes S to 3XL.",
      price: 29.99,
      url: "#",
      image: "assets/punch-tee.jpg",
      width: 900,
      height: 1125,
      alt: "Storybook illustration of a baby macaque hugging an orange orangutan plush, with the word PUNCH below"
    },
    {
      id: "punch-hug",
      name: "Punch hug tee",
      note: "White tee, sizes S to 3XL.",
      price: 29.99,
      url: "#",
      image: "assets/punch-hug-katakana.jpg",
      width: 900,
      height: 1125,
      alt: "Storybook illustration of a baby macaque hugging an orangutan plush, with the Japanese word パンチ and a small heart"
    },
    {
      id: "punch-forever",
      name: "Punch Forever tee",
      note: "White tee, sizes S to 3XL.",
      price: 29.99,
      url: "#",
      image: "assets/punch-forever-tee.jpg",
      width: 900,
      height: 1125,
      alt: "Storybook illustration of a baby macaque hugging an orangutan plush, lettered Punch Forever, with パンチ and a small heart below"
    },
    {
      id: "hang-in-there-mug",
      name: "Hang in there mug",
      note: "White 11 oz ceramic mug.",
      price: 17.99,
      url: "#",
      image: "assets/hang-in-there-mug.jpg",
      width: 1800,
      height: 1200,
      alt: "White ceramic mug printed with a baby macaque hanging from a branch while holding an orangutan plush, beside the words Hang in there"
    }
  ],
  charity: {
    name: "Born Free USA Primate Sanctuary",
    url: "https://www.bornfreeusa.org/primate-sanctuary/donate/",
    donationPledge: ""
  }
};
