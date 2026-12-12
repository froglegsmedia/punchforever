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
      url: "#",
      image: "assets/punch-hug-katakana.jpg?v=2",
      width: 1200,
      height: 1200,
      alt: "Storybook illustration of a baby macaque hugging an orangutan plush, with the Japanese word パンチ and a small heart"
    },
  ],
  charity: {
    name: "Born Free USA Primate Sanctuary",
    url: "https://www.bornfreeusa.org/primate-sanctuary/donate/",
    donationPledge: ""
  }
};
