/* Remember Punch
   Change prices, product links, and the sanctuary here.
   A product url of "#" shows "Coming soon" instead of a buy link.
   donationPledge is optional. Leave it as an empty string to hide that line.
   Prices are US dollars.
*/
window.SITE_CONFIG = {
  products: [
    {
      id: "punch",
      name: "PUNCH",
      price: 29.99,
      url: "#",
      image: "assets/punch-tee.jpg",
      alt: "Storybook illustration of a baby macaque hugging an orange orangutan plush, with the word PUNCH below"
    },
    {
      id: "oran-mama",
      name: "Hug your Oran-mama",
      price: 29.99,
      url: "#",
      image: "assets/hug-your-oran-mama.jpg",
      alt: "Storybook illustration of a baby macaque hugging an orangutan plush, lettered Hug your Oran-mama, with small hearts around them"
    }
  ],
  charity: {
    name: "Born Free USA Primate Sanctuary",
    url: "https://www.bornfreeusa.org/primate-sanctuary/donate/",
    donationPledge: ""
  }
};
