# Pratmandu - Mobile App Presentation & Video Walkthrough Guide

This document serves as a complete, slide-by-slide and page-by-page script for presenting or demonstrating the **Pratmandu** Full-Stack Food Delivery & Restaurant Platform in a video recording or live demonstration.

---

## 📋 Executive Overview & Features Summary

| Section | Role | Key Functionalities Covered |
| :--- | :--- | :--- |
| **Part 1: Onboarding & Authentication** | All Users | Splash Screen, Onboarding Flow, Login, Registration, Sensor Security / Biometrics |
| **Part 2: Customer / User Flow** | User | Home Feed, Category Filtering, Dynamic Menu, Item Search, Product Details & Reviews, Cart Management, Checkout & Coupon System, Real-Time Order Tracking, Profile & Step Counter Integration, Dark/Light Mode & Localization |
| **Part 3: Administrator / Management Flow** | Admin | Admin Dashboard Metrics, Menu Item Management (CRUD), Category Management, Banner & Announcement Management, Order Status Management & Fulfillment |

---

# 📱 PART 1: ONBOARDING & AUTHENTICATION FLOW

---

### Scene 1: Splash & Launch Screen
* **Page Name:** `SplashPage`
* **Target Audience:** All Users
* **Visuals:** Sleek animated brand logo on dynamic background.
* **Demonstration Steps & Script:**
  1. Open the application.
  2. Point out the splash initialization checking local authentication state, hardware sensors, and server API status.
* **Key Talking Points:**
  - Fast startup time with token re-validation.
  - Smooth transitions into Onboarding or Dashboard based on existing session.

---

### Scene 2: Onboarding Flow
* **Page Name:** `OnboardingPage`
* **Target Audience:** First-time App Users
* **Visuals:** Multi-page carousel highlighting app features (Fresh Food, Fast Delivery, Exclusive Rewards).
* **Demonstration Steps & Script:**
  1. Swipe through the onboarding cards.
  2. Highlight the smooth micro-animations and "Get Started" call-to-action button.
* **Key Talking Points:**
  - Intuitive user introduction to platform benefits.
  - Persisted state so returning users automatically bypass onboarding.

---

### Scene 3: User Registration & Authentication
* **Page Name:** `RegisterPage` & `LoginPage`
* **Target Audience:** Customer / Admin Logins
* **Visuals:** Modern input form with field validations, toggleable password visibility, and role selection.
* **Demonstration Steps & Script:**
  1. **User Sign-up:** Register a new user with Name, Email, Phone Number, and Password. Show field validation errors (e.g. invalid email format, short password).
  2. **User Login:** Log in using test credentials (`user@example.com` / `Password123`).
  3. **Admin Login:** Demonstrate logging in with Admin privileges (`admin@gmail.com` / `Admin@123`).
* **Key Talking Points:**
  - Secure JWT-based authentication storing refresh tokens securely on the device.
  - Granular role-based access control (RBAC) dynamically adjusting navigation options for Users vs. Admins.

---

# 🍔 PART 2: CUSTOMER / USER EXPERIENCE FLOW

---

### Scene 4: Main Home & Food Exploration Dashboard
* **Page Name:** `HomePage` & `DashboardPage`
* **Target Audience:** Customer
* **Visuals:** Top banner slider, horizontal category bar, promotional announcements, and grid of popular menu items.
* **Demonstration Steps & Script:**
  1. Scroll through active promo **Banners** at the top.
  2. Read active system **Announcements**.
  3. Filter products by clicking **Category Pills** (e.g. *Burgers, Drinks, Pizza, Desserts*).
  4. Use the top **Search Bar** to dynamically search for dishes (e.g. typing *"Momos"*).
* **Key Talking Points:**
  - Dynamic API feed syncing directly with the backend MongoDB database.
  - Instant client-side search and category filtering for fast user experience.

---

### Scene 5: Item Details & Customer Reviews
* **Page Name:** `MenuItemDetailPage`
* **Target Audience:** Customer
* **Visuals:** High-resolution product header image, pricing, ingredients/description list, rating score, and interactive user reviews section.
* **Demonstration Steps & Script:**
  1. Select a food item (e.g., *Special Chicken Burger*).
  2. Adjust quantity using `+` / `-` buttons.
  3. View existing user ratings and written reviews.
  4. Demonstrate writing a new review with a star rating and comment.
  5. Tap **Add to Cart**.
* **Key Talking Points:**
  - Interactive community feedback system.
  - Real-time total calculation based on selected quantity and special instructions.

---

### Scene 6: Cart & Smart Coupon Application
* **Page Name:** `CartPage`
* **Target Audience:** Customer
* **Visuals:** Itemized list of selected items, quantity modifiers, subtotal, discount box, delivery charge breakdown, and final total.
* **Demonstration Steps & Script:**
  1. Open the Cart from the bottom navigation or app bar icon.
  2. Increase/decrease item quantities or swipe to delete an item.
  3. Enter a discount coupon code (e.g., `WELCOME10` or `SAVE20`) in the promo input box and tap **Apply**.
  4. Observe the subtotal update instantly with the calculated discount.
* **Key Talking Points:**
  - Dynamic discount verification against backend coupon validation rules.
  - Clean cost breakdown transparently displaying subtotal, taxes, delivery fees, and applied savings.

---

### Scene 7: Order Checkout & Confirmation
* **Page Name:** `CheckoutPage`
* **Target Audience:** Customer
* **Visuals:** Address entry/selection form, payment method picker (Cash on Delivery, Mobile Wallet / Digital Payment), order summary, and "Place Order" button.
* **Demonstration Steps & Script:**
  1. Confirm delivery address and contact phone number.
  2. Select payment method (e.g., *Cash on Delivery*).
  3. Tap **Confirm & Place Order**.
  4. View the celebratory confirmation popup / order success screen.
* **Key Talking Points:**
  - Smooth transaction processing creating a backend order record.
  - Automatic cart clearance upon successful checkout.

---

### Scene 8: Order History & Real-Time Status Tracking
* **Page Name:** `MyOrdersPage` & `OrderDetailPage`
* **Target Audience:** Customer
* **Visuals:** List of past and active orders with color-coded status badges (*Pending, Preparing, Out for Delivery, Delivered, Cancelled*).
* **Demonstration Steps & Script:**
  1. Navigate to **My Orders**.
  2. Tap on the newly placed order to view detailed status timeline and itemized list.
  3. Point out status changes reflected from backend updates.
* **Key Talking Points:**
  - Full transparency for customers tracking their food lifecycle.

---

### Scene 9: User Profile, Fitness Integration & Settings
* **Page Name:** `ProfilePage` & `SettingsPage`
* **Target Audience:** Customer
* **Visuals:** User info card, step counter widget, theme toggles, language selector, and hardware sensor integration display.
* **Demonstration Steps & Script:**
  1. Open the **Profile** tab.
  2. Showcase the built-in **Step Counter / Motion Sensor Service** (demonstrating health integration for earning delivery points/rewards).
  3. Toggle **Dark Mode / Light Mode** to show theme responsiveness.
  4. Toggle app language options (Localization).
  5. Tap **Logout** or switch accounts.
* **Key Talking Points:**
  - Hardware device integration utilizing phone accelerometer/pedometer sensors.
  - Comprehensive theme customization and localization support.

---

# 👑 PART 3: ADMIN & MANAGEMENT DASHBOARD FLOW

---

### Scene 10: Admin Command Center & Metrics Overview
* **Page Name:** `AdminDashboardPage`
* **Target Audience:** Admin / Restaurant Owner
* **Visuals:** Analytical cards showing Total Revenue, Total Orders, Active Users, Total Items, and quick-action navigation tabs.
* **Demonstration Steps & Script:**
  1. Log in with Admin credentials.
  2. Review real-time performance summary metrics at the top of the dashboard.
* **Key Talking Points:**
  - Single-pane-of-glass management view for business operators.

---

### Scene 11: Menu Item Management (Full CRUD)
* **Page Name:** `AdminMenuManagementTab` / `AddEditMenuItemPage`
* **Target Audience:** Admin
* **Visuals:** Data table / list of menu items with Edit & Delete actions, plus an "Add New Item" modal/page.
* **Demonstration Steps & Script:**
  1. **Create:** Tap **Add New Item**, fill in title, price, category, description, and image URL, then save.
  2. **Read:** Show the newly added item immediately visible in the admin list as well as customer catalog.
  3. **Update:** Edit the item price or description and save changes.
  4. **Delete:** Remove a test menu item and confirm removal.
* **Key Talking Points:**
  - Real-time catalog updating synchronized across all active mobile clients via Node.js / MongoDB backend.

---

### Scene 12: Category, Banner & Announcement Controls
* **Page Name:** `AdminCategoryPage`, `AdminBannersPage`, `AdminAnnouncementsPage`
* **Target Audience:** Admin
* **Visuals:** Management lists for categories, promotional banners, and site-wide broadcast announcements.
* **Demonstration Steps & Script:**
  1. Add a new food category (e.g. *"Beverages"*).
  2. Upload/add a new promotional banner URL for homepage slideshows.
  3. Post an announcement message (e.g., *"20% Off on Weekend Orders!"*).
* **Key Talking Points:**
  - Full marketing control allowing non-technical admins to update promotional campaigns instantly.

---

### Scene 13: Order Fulfillment & Status Workflow
* **Page Name:** `AdminOrdersManagementPage`
* **Target Audience:** Admin / Kitchen Staff
* **Visuals:** Filterable list of all incoming customer orders sorted by status.
* **Demonstration Steps & Script:**
  1. Locate the customer order placed earlier in Scene 7.
  2. Update status from **Pending** $\rightarrow$ **Preparing** $\rightarrow$ **Out for Delivery** $\rightarrow$ **Delivered**.
  3. Switch back to the Customer device/view to demonstrate instant status synchronization.
* **Key Talking Points:**
  - Seamless end-to-end fulfillment loop bridging customer order placement with kitchen processing.

---

## 🎬 Presentation Video Recording Checklist

- [ ] **Backend Running:** Ensure `npm run dev` in `backend/` is active on port 5000 with MongoDB connected.
- [ ] **LAN Connection:** Verify mobile device is connected to the same Wi-Fi network with host IP configured (`192.168.1.68`).
- [ ] **Test Accounts Ready:**
  - **User:** `user@example.com` / `Password123`
  - **Admin:** `admin@gmail.com` / `Admin@123`
- [ ] **Screen Recording:** Set resolution to 1080p @ 60 FPS with clear audio narration following the scene script above.
