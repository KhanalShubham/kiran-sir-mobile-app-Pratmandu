import dotenv from "dotenv";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import * as UserModule from "../src/models/User.js";
import * as CategoryModule from "../src/models/Category.js";
import * as RestaurantModule from "../src/models/Restaurant.js";
import * as MenuItemModule from "../src/models/MenuItem.js";
import * as CouponModule from "../src/models/Coupon.js";
import * as ReviewModule from "../src/models/Review.js";
import * as OrderModule from "../src/models/Order.js";

dotenv.config();

const User = UserModule.default || UserModule.User;
const Category = CategoryModule.default || CategoryModule.Category;
const Restaurant = RestaurantModule.default || RestaurantModule.Restaurant;
const MenuItem = MenuItemModule.default || MenuItemModule.MenuItem;
const Coupon = CouponModule.default || CouponModule.Coupon;
const Review = ReviewModule.default || ReviewModule.Review;
const Order = OrderModule.default || OrderModule.Order;

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN(arr, n) {
  const copy = [...arr];
  const out = [];
  for (let i = 0; i < n && copy.length; i++) {
    out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
  return out;
}

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

function lockFor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % 100000;
  }
  return hash;
}

function imageUrl(keyword, seedStr, w = 400, h = 300) {
  return `https://loremflickr.com/${w}/${h}/${keyword}?lock=${lockFor(seedStr)}`;
}

const CATEGORY_IMAGE_KEYWORD = {
  Momo: "momo",
  Chowmein: "chowmein",
  "Dal Bhat": "thali",
  Sekuwa: "bbq",
  Newari: "nepali+food",
  Snacks: "snacks",
  Drinks: "drinks",
  Thakali: "thali",
  Pizza: "pizza",
  Burger: "burger",
  Dessert: "dessert",
  Curry: "curry",
};

const CATEGORY_NAMES = [
  "Momo",
  "Chowmein",
  "Dal Bhat",
  "Sekuwa",
  "Newari",
  "Snacks",
  "Drinks",
  "Thakali",
  "Pizza",
  "Burger",
  "Dessert",
  "Curry",
];

const RESTAURANTS = [
  { name: "Himalayan Momo House", location: "Thamel, Kathmandu", rating: 4.7 },
  { name: "Newa Kitchen", location: "Patan, Lalitpur", rating: 4.5 },
  { name: "Everest Sekuwa Corner", location: "Boudha, Kathmandu", rating: 4.6 },
  { name: "Thakali Bhanchha", location: "Baneshwor, Kathmandu", rating: 4.4 },
  { name: "Roadside Chulo", location: "Pulchowk, Lalitpur", rating: 4.2 },
  { name: "Spice Route Cafe", location: "Jhamsikhel, Lalitpur", rating: 4.3 },
  { name: "Valley Bites", location: "Kirtipur, Kathmandu", rating: 4.1 },
  { name: "Momo Mania", location: "New Road, Kathmandu", rating: 4.8 },
  { name: "Sherpa's Kitchen", location: "Bhaktapur Durbar Square", rating: 4.6 },
  { name: "Fusion Bites", location: "Kupondole, Lalitpur", rating: 4.0 },
  { name: "Yeti Grill House", location: "Lazimpat, Kathmandu", rating: 4.5 },
  { name: "Local Thali Ghar", location: "Gongabu, Kathmandu", rating: 4.3 },
];

const MENU_ITEMS = [
  { name: "Steam Chicken Momo", category: "Momo", price: 220 },
  { name: "Jhol Momo", category: "Momo", price: 240 },
  { name: "Fried Buff Momo", category: "Momo", price: 250 },
  { name: "Chicken Chowmein", category: "Chowmein", price: 260 },
  { name: "Veg Chowmein", category: "Chowmein", price: 200 },
  { name: "Dal Bhat Set (Veg)", category: "Dal Bhat", price: 280 },
  { name: "Dal Bhat Set (Chicken)", category: "Dal Bhat", price: 350 },
  { name: "Buff Sekuwa", category: "Sekuwa", price: 380 },
  { name: "Chicken Sekuwa", category: "Sekuwa", price: 360 },
  { name: "Newari Khaja Set", category: "Newari", price: 420 },
  { name: "Choila", category: "Newari", price: 300 },
  { name: "Chatamari", category: "Newari", price: 220 },
  { name: "Aloo Chop", category: "Snacks", price: 120 },
  { name: "Samosa Chat", category: "Snacks", price: 140 },
  { name: "Sekuwa Platter", category: "Snacks", price: 450 },
  { name: "Masala Tea", category: "Drinks", price: 60 },
  { name: "Lassi", category: "Drinks", price: 120 },
  { name: "Cold Coffee", category: "Drinks", price: 150 },
  { name: "Thakali Set (Veg)", category: "Thakali", price: 320 },
  { name: "Thakali Set (Mutton)", category: "Thakali", price: 450 },
  { name: "Margherita Pizza", category: "Pizza", price: 380 },
  { name: "Chicken BBQ Pizza", category: "Pizza", price: 450 },
  { name: "Classic Cheeseburger", category: "Burger", price: 280 },
  { name: "Chicken Crispy Burger", category: "Burger", price: 300 },
  { name: "Kheer", category: "Dessert", price: 100 },
  { name: "Sel Roti", category: "Dessert", price: 80 },
  { name: "Chicken Curry", category: "Curry", price: 320 },
  { name: "Mutton Curry", category: "Curry", price: 420 },
];

const USERS = [
  "Sujata Rai",
  "Bikash Shrestha",
  "Anjali Gurung",
  "Prakash Tamang",
  "Sunita Maharjan",
  "Rohit Karki",
  "Manisha Thapa",
  "Deepak Basnet",
  "Kriti Sharma",
  "Nabin Lama",
  "Sarita Poudel",
  "Ashok Bhandari",
];

const COUPONS = [
  { code: "WELCOME10", type: "percent", value: 10, minOrder: 200, days: 60 },
  { code: "WELCOME20", type: "percent", value: 20, minOrder: 500, days: 30 },
  { code: "FLAT50", type: "flat", value: 50, minOrder: 300, days: 45 },
  { code: "FLAT100", type: "flat", value: 100, minOrder: 600, days: 45 },
  { code: "MOMO15", type: "percent", value: 15, minOrder: 250, days: 20 },
  { code: "WEEKEND25", type: "percent", value: 25, minOrder: 800, days: 15 },
  { code: "FIRSTORDER", type: "flat", value: 75, minOrder: 150, days: 90 },
  { code: "BIGORDER30", type: "percent", value: 30, minOrder: 1200, days: 30 },
  { code: "FESTIVE100", type: "flat", value: 100, minOrder: 500, days: -5 },
  { code: "SAVE5", type: "percent", value: 5, minOrder: 0, days: 365 },
  { code: "LUNCH20", type: "flat", value: 20, minOrder: 100, days: 10 },
  { code: "VIP40", type: "percent", value: 40, minOrder: 1500, days: 7 },
];

const REVIEW_COMMENTS = [
  "Absolutely loved it, will order again!",
  "Food arrived hot and fresh, great service.",
  "Portion size was decent, taste could be better.",
  "Best momo in the valley, hands down.",
  "Delivery was a bit slow but food was worth it.",
  "Perfectly spiced, exactly how I like it.",
  "Good value for money.",
  "Packaging could be improved but taste was great.",
  "My go-to place for weekend orders.",
  "Not bad, but I've had better sekuwa elsewhere.",
  "Amazing flavors, felt like home-cooked food.",
  "Quick delivery and friendly staff.",
  "",
  "",
];

const STATUSES = ["pending", "paid", "preparing", "delivered", "delivered", "cancelled"];

async function seedCategories() {
  const created = [];
  for (const name of CATEGORY_NAMES) {
    const cat = await Category.findOneAndUpdate(
      { name },
      { name },
      { upsert: true, new: true }
    );
    created.push(cat);
  }
  console.log(`Categories ready: ${created.length}`);
  return created;
}

async function seedRestaurants() {
  const created = [];
  for (const r of RESTAURANTS) {
    const rest = await Restaurant.findOneAndUpdate(
      { name: r.name },
      { ...r, coverImage: imageUrl("restaurant+interior", r.name, 480, 320) },
      { upsert: true, new: true }
    );
    created.push(rest);
  }
  console.log(`Restaurants ready: ${created.length}`);
  return created;
}

async function seedMenuItems(restaurants) {
  const created = [];
  for (const item of MENU_ITEMS) {
    const image = imageUrl(CATEGORY_IMAGE_KEYWORD[item.category] || "food", item.name);
    const existing = await MenuItem.findOne({ name: item.name });

    if (existing) {
      existing.image = image;
      await existing.save();
      created.push(existing);
      continue;
    }

    const menuItem = await MenuItem.create({
      restaurantId: pick(restaurants)._id,
      name: item.name,
      category: item.category,
      price: item.price,
      image,
      isAvailable: true,
    });
    created.push(menuItem);
  }
  console.log(`Menu items ready: ${created.length}`);
  return created;
}

async function seedUsers() {
  const created = [];
  const passwordHash = await bcrypt.hash("Password123", 10);
  for (const fullname of USERS) {
    const email = `${fullname.toLowerCase().replace(/\s+/g, ".")}@example.com`;
    const user = await User.findOneAndUpdate(
      { email },
      { fullname, email, passwordHash, role: "user" },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    created.push(user);
  }
  console.log(`Users ready: ${created.length} (password: Password123)`);
  return created;
}

async function seedCoupons() {
  const created = [];
  for (const c of COUPONS) {
    const coupon = await Coupon.findOneAndUpdate(
      { code: c.code },
      {
        code: c.code,
        type: c.type,
        value: c.value,
        minOrder: c.minOrder,
        expiresAt: daysFromNow(c.days),
        active: c.days > 0,
      },
      { upsert: true, new: true }
    );
    created.push(coupon);
  }
  console.log(`Coupons ready: ${created.length}`);
  return created;
}

async function seedReviews(users, restaurants) {
  await Review.deleteMany({ userId: { $in: users.map((u) => u._id) } });

  let count = 0;
  const pairs = [];
  for (const restaurant of restaurants) {
    const reviewers = pickN(users, Math.min(users.length, 2));
    for (const user of reviewers) {
      pairs.push({ user, restaurant });
    }
  }

  for (const { user, restaurant } of pickN(pairs, 15)) {
    await Review.findOneAndUpdate(
      { userId: user._id, restaurantId: restaurant._id },
      {
        userId: user._id,
        restaurantId: restaurant._id,
        rating: Math.floor(Math.random() * 3) + 3,
        comment: pick(REVIEW_COMMENTS),
      },
      { upsert: true, new: true }
    );
    count++;
  }
  console.log(`Reviews ready: ${count}`);
}

async function seedOrders(users, menuItems, coupons) {
  await Order.deleteMany({ userId: { $in: users.map((u) => u._id) } });

  let count = 0;
  const target = 15;

  for (let i = 0; i < target; i++) {
    const user = pick(users);
    const orderItems = pickN(menuItems, Math.floor(Math.random() * 3) + 1).map((m) => ({
      menuItemId: m._id,
      qty: Math.floor(Math.random() * 3) + 1,
      priceSnapshot: m.price,
    }));

    const subtotal = orderItems.reduce((sum, it) => sum + it.priceSnapshot * it.qty, 0);

    let discount = 0;
    let couponCode = null;
    if (Math.random() < 0.4) {
      const coupon = pick(coupons.filter((c) => c.active));
      if (coupon && subtotal >= coupon.minOrder) {
        discount =
          coupon.type === "percent"
            ? Math.round((subtotal * coupon.value) / 100)
            : Math.min(coupon.value, subtotal);
        couponCode = coupon.code;
      }
    }

    await Order.create({
      userId: user._id,
      items: orderItems,
      subtotal,
      couponCode,
      discount,
      total: Math.max(0, subtotal - discount),
      status: pick(STATUSES),
    });
    count++;
  }
  console.log(`Orders created: ${count}`);
}

async function run() {
  await connectDB();

  const categories = await seedCategories();
  const restaurants = await seedRestaurants();
  const menuItems = await seedMenuItems(restaurants);
  const users = await seedUsers();
  const coupons = await seedCoupons();
  await seedReviews(users, restaurants);
  await seedOrders(users, menuItems, coupons);

  console.log("\nSeed complete.");
  console.log(`Categories: ${categories.length}, Restaurants: ${restaurants.length}, Menu items: ${menuItems.length}`);
  console.log(`Users: ${users.length}, Coupons: ${coupons.length}`);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
