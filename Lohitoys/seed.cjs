const fs = require('fs');
const envStr = fs.readFileSync('.env', 'utf8');
const env = {};
envStr.split('\n').forEach(line => {
  const [k, ...v] = line.split('=');
  if (k && v) env[k.trim()] = v.join('=').trim().replace(/['"]/g, '');
});

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const seedData = [
  { f: 'red_heart_light.jpeg', n: 'Glowing Red Heart Light', c: 'arts-crafts', p: 499, d: 10, s: 50 },
  { f: 'bear_blue_plush_light.jpeg', n: 'Snuggle Blue Bear Night Light', c: 'dolls', p: 899, d: 15, s: 30 },
  { f: 'shinchan_yellow_hoodie.jpeg', n: 'Shinchan Yellow Hoodie Figure', c: 'action-figures', p: 699, d: 5, s: 40 },
  { f: 'bunny_round_light.jpeg', n: 'Round Bunny Night Light', c: 'dolls', p: 599, d: 20, s: 60 },
  { f: 'panda_scarf_light.jpeg', n: 'Winter Panda Night Light', c: 'dolls', p: 799, d: 0, s: 25 },
  { f: 'bunny_with_guitar_light.jpeg', n: 'Musical Bunny Night Light', c: 'dolls', p: 999, d: 10, s: 15 },
  { f: 'tom_jerry_keychain.jpeg', n: 'Tom & Jerry Keychains', c: 'action-figures', p: 299, d: 0, s: 100 },
  { f: 'bunny_blue_lollipop_light.jpeg', n: 'Bunny with Lollipop Light', c: 'dolls', p: 649, d: 5, s: 35 },
  { f: 'bunny_sleeping_light.jpeg', n: 'Sleeping Bunny Night Light', c: 'dolls', p: 699, d: 10, s: 45 },
  { f: 'panda_yellow_hat_light.jpeg', n: 'Panda with Yellow Hat Light', c: 'dolls', p: 749, d: 0, s: 20 },
  { f: 'panda_green_hat_light.jpeg', n: 'Panda with Green Hat Light', c: 'dolls', p: 749, d: 0, s: 20 },
  { f: 'cat_sleeping_plush.jpeg', n: 'Realistic Sleeping Cat Plush', c: 'dolls', p: 1299, d: 25, s: 10 },
  { f: 'shinchan_sleeping_toy.jpeg', n: 'Sleeping Shinchan Wind-up Toy', c: 'action-figures', p: 399, d: 0, s: 80 },
  { f: 'panda_holding_heart_light.jpeg', n: 'Lovable Panda with Heart Light', c: 'dolls', p: 849, d: 15, s: 30 },
  { f: 'bunny_white_light.jpeg', n: 'Classic White Bunny Night Light', c: 'dolls', p: 549, d: 5, s: 55 },
  { f: 'unicorn_light.jpeg', n: 'Magical Unicorn Night Light', c: 'dolls', p: 999, d: 20, s: 25 },
  { f: 'bunny_holding_guitar_light.jpeg', n: 'Bunny Holding Guitar Light', c: 'dolls', p: 949, d: 10, s: 20 },
  { f: 'panda_sleeping_light.jpeg', n: 'Sleeping Panda Night Light', c: 'dolls', p: 799, d: 0, s: 40 },
  { f: 'unicorn_sitting_light.jpeg', n: 'Sitting Unicorn Night Light', c: 'dolls', p: 899, d: 15, s: 35 }
];

async function seed() {
  let count = 0;
  for (const item of seedData) {
    await addDoc(collection(db, 'products'), {
      name: item.n,
      description: 'A beautiful ' + item.n.toLowerCase() + ' perfect for gifting.',
      price: item.p, discount: item.d, stock: item.s, category: item.c, image: '/products/' + item.f,
      featured: count < 4, rating: 4.5, reviews: 25,
      createdAt: new Date(), updatedAt: new Date()
    });
    count++;
  }
  console.log('Successfully seeded 19 products!');
  process.exit(0);
}
seed().catch(console.error);
