// settings. everything I might need to change is here
window.SIGNBOARD = {
  // live url, used for share links
  siteUrl: 'https://signboard.ruhrbin.site',

  owner: {
    name: 'Rakib Ul Hasan Rabin',
    firstName: 'Rabin',
    email: 'contact@ruhrbin.site',
    whatsapp: '',              // country code, no +
    portfolio: 'https://ruhrbin.site',
  },

  // web3forms key (free, 250/month). empty = form opens the email app instead
  web3formsKey: '',

  // my packages, shown on the site and in the pitch writer
  packages: [
    { name: 'Put it online', price: '$79', note: 'one-time', points: ['Your site live on your own .com within 48 hours', 'Domain set up for you (the domain itself is about $10–15 a year)', 'Free fast hosting, HTTPS included', 'Listed on Google Search Console'] },
    { name: 'Care plan', price: '$9', note: 'per month', points: ['Unlimited small updates: prices, hours, photos', 'Monthly check that everything works', 'Domain renewals handled', 'Cancel any time'] },
    { name: 'Custom website', price: 'from $249', note: 'one-time', points: ['Multiple pages, your photos and branding', 'Booking or order form', 'Google Business Profile setup', 'Built to score 90+ on speed'] },
  ],
  pitchPackage: 0,       // default package in the pitch writer
  localPrice: '৳4,900',  // BD price for local pitches, '' to hide

  adsenseClient: '',     // ca-pub-... once adsense approves. builder page only
};
