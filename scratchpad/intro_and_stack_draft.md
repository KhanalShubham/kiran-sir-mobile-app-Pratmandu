## 1. Introduction

**Pratmandu** is a full-stack food ordering web application that allows customers to browse restaurants and menus, place and track orders, apply discount coupons, and leave reviews, while giving administrators a dedicated panel to manage restaurants, menu items, categories, banners, announcements, coupons, and platform settings.

**Aims and objectives.** The primary aim of the project was to design and implement a production-style RESTful API and a responsive single-page application (SPA) that together demonstrate the full request lifecycle of a modern web system: authentication, authorization, data persistence, and real-time-feeling UI updates. Specific objectives were to:

- Build a secure, role-aware REST API (customer vs. admin) using Node.js and Express.
- Model a realistic e-commerce-style domain (restaurants, menu items, categories, orders, coupons, reviews) in MongoDB.
- Build a React SPA that consumes this API, manages authentication state, and provides distinct customer and admin experiences.
- Apply recognised architectural and security practices (layered/MVC-style structure, rate limiting, hashed credentials, HTTP-only cookies, security headers) rather than a minimal "happy path" implementation.
- Reflect critically on the technology choices and the development process, rather than simply describing the finished product.

**Project idea and problem being solved.** Food ordering platforms are one of the most common real-world use cases for full-stack development, since they combine catalogue browsing, transactional writes (orders, coupons), user-generated content (reviews), and administrative content management in a single system. This makes the domain well suited to demonstrating CRUD operations, authentication/authorization, and state management across a non-trivial number of related resources (nine Mongoose models in the current implementation: `User`, `Restaurant`, `MenuItem`, `Category`, `Order`, `Coupon`, `Review`, `Banner`, `Announcement`, and `Setting`). The problem the application solves — for the purposes of this coursework — is providing a single platform where customers can discover restaurants/menus and order food, while operators can manage listings, promotions, and site content without touching the database directly.

**Target users.** Two user roles are targeted:

- **Customers**, who register/log in, browse restaurants and menus, apply coupons, place orders, and leave reviews.
- **Administrators**, who manage restaurants, categories, menu items, coupons, banners, announcements, and site-wide settings through protected admin-only endpoints.

**Personal/technical inspiration.** [Add 2–3 sentences here in your own voice — e.g., why you picked a food-ordering domain, what real platforms inspired it, and what you personally wanted to learn (JWT auth, MongoDB modelling, React SPA patterns, etc.). This should stay first-person and specific to you, since the marking criteria reward personal, project-specific justification.]

### Core Features and Functionality

The application implements the following features, grouped by user role. Every item below corresponds to an actual, working endpoint/page in the codebase (not a planned feature), which is important for the "Understanding of the Stack" and "Technical Explanation" criteria.

**Authentication & Account Management (all users)**
- User registration and login with hashed passwords (`bcrypt`) and JWT-based sessions delivered via HTTP-only cookies.
- Rate-limited authentication endpoints (`/auth/register`, `/auth/login`) to mitigate brute-force/credential-stuffing attempts.
- "Get current user" (`/auth/me`) endpoint for session restoration on page reload.
- Self-service profile management: update own profile (`PATCH /auth/me`), change own password (`PATCH /auth/me/password`), and delete own account (`DELETE /auth/me`).
- Role-based access control (customer vs. admin), enforced by `protect` and `adminOnly` middleware on every sensitive route.

**Customer-Facing Features**
- **Restaurant discovery** — browse a list of restaurants and view individual restaurant details (`GET /restaurants`, `GET /restaurants/:id`).
- **Menu browsing** — view menu items overall or filtered per restaurant/category (`GET /menu`, `GET /menu/:id`), with category tagging (`GET /categories`).
- **Shopping cart** — client-side cart state (`CartContext`) supporting add item, update quantity, remove item, and clear cart, with cart contents persisted across the session.
- **Checkout & ordering** — place an order from the cart (`POST /orders/checkout`), and view personal order history (`GET /orders/mine`).
- **Coupons & discounts** — validate a coupon code against the backend before applying it at checkout (`POST /coupons/validate`).
- **Reviews** — submit or update a review for a restaurant (`POST /reviews`, upsert semantics) and delete one's own review (`DELETE /reviews/:id`); public read-only listing of a restaurant's reviews (`GET /reviews/restaurant/:id`).
- **Site content** — homepage promotional banners (`GET /banners`) and site-wide announcements (`GET /announcements`) rendered for all visitors (e.g., an announcement bar).
- **Profile page** — view/edit account details from the frontend `Profile` page.

**Administrator Features (Admin Dashboard)**
- **Dashboard overview** — aggregate statistics (`GET /orders/stats`) visualised with charts (via `recharts`) on `DashboardOverview`.
- **Restaurant management** — full CRUD on restaurants (`DashboardRestaurants`, `POST/PUT/DELETE /restaurants`).
- **Menu management** — full CRUD on menu items (`DashboardMenu`, `POST/PUT/DELETE /menu`).
- **Category management** — full CRUD on menu categories (`DashboardCategories`, `POST/PUT/DELETE /categories`).
- **Order management** — view all customer orders and update order status, e.g., pending → preparing → out-for-delivery → delivered (`DashboardOrders`, `GET /orders`, `PATCH /orders/:id/status`).
- **Coupon management** — full CRUD on discount coupons (`DashboardCoupons`, `GET/POST/PUT/DELETE /coupons`).
- **Review moderation** — view all reviews platform-wide and remove inappropriate ones (`DashboardReviews`, `GET /reviews`, `DELETE /reviews/:id`).
- **Banner management** — full CRUD on homepage banners, including inactive/draft banners visible only to admins (`DashboardBanners`, `GET /banners/admin`, `POST/PUT/DELETE /banners`).
- **Announcement management** — full CRUD on site announcements, including inactive ones (`DashboardAnnouncements`, `GET /announcements/admin`, `POST/PUT/DELETE /announcements`).
- **User management** — list all registered users, promote/demote a user's role, and delete a user account (`DashboardUsers`, `GET /auth/users`, `PATCH /auth/users/:id/role`, `DELETE /auth/users/:id`).
- **Platform settings** — view and update site-wide settings, e.g., store name/contact/delivery configuration (`DashboardSettings`, `GET/PUT /settings`).

**Cross-Cutting / Non-Functional Features**
- **Protected routing on the frontend** — `ProtectedRoute` (must be logged in) and `AdminRoute` (must be an admin) React Router guards, so unauthorised users are redirected away from account/dashboard pages.
- **Centralised API client** — a shared `axios` instance (`api/axios.js`) for consistent base URL, credentials, and error handling across the app.
- **Custom hooks and contexts** — `AuthContext` (auth state, login/logout/register), `CartContext` (cart state/checkout payload), and a `useSettings` hook for consuming platform settings anywhere in the tree.
- **404 handling** — a dedicated `NotFound` page/route for unmatched URLs.
- **Automated test coverage** — unit tests for both contexts and hooks, component tests for every major page/component (Navbar, Footer, Cart, Checkout, Profile, MyOrders, ProductCard, AnnouncementBar, StatCard, route guards, etc.), and an integration test covering the menu-to-cart flow, plus backend Vitest tests and Playwright end-to-end tests.

---

## 3. Technology Stack

The project follows a MERN-style architecture (MongoDB, Express, React, Node.js), split into two independently deployable applications — `backend` (API) and `frontend` (SPA) — communicating over HTTP/JSON.

### 3.1 Backend: Node.js + Express

The API is built on **Node.js** with the **Express.js** (v5) web framework, structured in a layered fashion under `backend/src` (`routes/` → `controllers/` → `models/`, with cross-cutting concerns in `middleware/`). Express was chosen because it is the most widely adopted minimal web framework in the Node.js ecosystem, giving fine-grained control over middleware, routing, and error handling without the overhead of a more opinionated framework — appropriate for a coursework project where the underlying HTTP/REST concepts needed to be demonstrated explicitly rather than abstracted away (Express.js, 2024; OpenJS Foundation, n.d.).

Supporting libraries were chosen to address specific, well-known concerns in API development rather than being added speculatively:

| Concern | Library | Justification |
|---|---|---|
| Authentication | `jsonwebtoken` | Stateless, industry-standard token-based authentication (JWT), avoiding server-side session storage (Jones, Bradley & Sakimura, 2015). |
| Password security | `bcrypt` | Adaptive, salted password hashing resistant to brute-force/rainbow-table attacks, following OWASP password-storage guidance (OWASP, 2023). |
| Cross-origin requests | `cors` | Explicit, configurable control over which frontend origins may call the API. |
| Security headers | `helmet` | Sets sensible HTTP security headers (e.g., CSP-related headers, `X-Frame-Options`) by default, reducing common web vulnerabilities. |
| Rate limiting | `express-rate-limit` | Mitigates brute-force and abuse of authentication/API endpoints. |
| Cookie handling | `cookie-parser` | Enables HTTP-only cookie-based delivery of the JWT, reducing exposure to XSS-based token theft compared to storing tokens in `localStorage`. |
| Configuration | `dotenv` | Keeps secrets (DB connection string, JWT secret) out of source control, per twelve-factor app principles (Wiggins, 2017). |

### 3.2 Database: MongoDB with Mongoose

**MongoDB**, accessed through the **Mongoose** ODM, was chosen as the persistence layer. The application's domain — restaurants owning menu items across categories, orders referencing users/menu items/coupons, reviews attached to restaurants — is naturally document-oriented and benefits from MongoDB's flexible schema during iterative development, while Mongoose adds schema validation, type casting, and relationship references (`ObjectId` population) on top, giving a reasonable balance between NoSQL flexibility and the data integrity guarantees usually associated with relational systems (MongoDB Inc., 2024; Mongoose, 2024). This was preferred over a relational database (e.g., PostgreSQL/MySQL) because the coursework timeline favoured MongoDB's schema-agnostic prototyping speed over strict relational normalisation, which was not a hard requirement for this domain.

### 3.3 Frontend: React (Vite)

The client is a **React 19** SPA, scaffolded and bundled with **Vite** rather than Create React App, chosen for its significantly faster development server start-up and hot-module-replacement via native ES modules (Vite, 2024). Key frontend libraries:

- **`react-router-dom`** — client-side routing between public pages (restaurant listing, menu, cart) and protected admin routes.
- **`axios`** — centralised HTTP client for calling the REST API, with interceptors used for attaching auth state/handling errors consistently.
- **`tailwindcss`** — utility-first CSS for consistent, responsive styling without hand-written CSS files per component.
- **`framer-motion`** — declarative animation for UI transitions.
- **`recharts`** — chart rendering for the admin dashboard (e.g., order/sales visualisations).
- **`lucide-react`** — a consistent icon set.

React was selected over alternatives such as Vue or Angular because of its dominant industry adoption, component-driven model that maps cleanly onto the application's UI (restaurant cards, menu items, cart, admin tables), and the fact that its unopinionated nature (compared to Angular) allowed deliberate architectural decisions to be made explicitly for this coursework rather than being dictated by the framework (Meta/React documentation, 2024).

### 3.4 Testing Tools

Both applications include automated testing, chosen to align with the coursework's emphasis on demonstrating professional practice rather than only feature completeness:

- **Vitest** is used on both backend and frontend for unit/integration tests, chosen for its Vite-native integration, Jest-compatible API, and faster execution than Jest in an ESM (`"type": "module"`) codebase (Vitest, 2024).
- **@testing-library/react** and **@testing-library/user-event** are used for component tests that assert on rendered behaviour from a user's perspective rather than implementation details (Testing Library, 2024).
- **Playwright** is used for end-to-end (e2e) tests, driving a real browser against the running application to verify complete user flows (e.g., login → browse → order).

### 3.5 Why this stack, overall

The stack was chosen as a single, coherent JavaScript/TypeScript-adjacent ecosystem (Node.js on the server, React on the client, JSON over HTTP between them) so that the same language, tooling conventions, and package ecosystem apply end-to-end — reducing context-switching and matching the stack most commonly requested in current full-stack job postings and mainstream industry usage (Stack Overflow, 2024 Developer Survey). It also satisfies the module's core requirement directly: a RESTful Express API, a dynamic React frontend, and a suitable persistent database, while allowing the security (JWT, bcrypt, helmet, rate limiting) and testing (Vitest, Testing Library, Playwright) concerns to be addressed with dedicated, well-established tools rather than custom-built solutions.

---

## 4. REST API Development

The backend exposes a versionless REST API under a common base path, organised into ten resource areas: `auth`, `restaurants`, `menu`, `categories`, `orders`, `coupons`, `reviews`, `banners`, `announcements`, and `settings`. Every route follows the same layered pattern — `routes/*.routes.js` defines the URL and applies middleware, delegating to `controllers/*.controller.js` for business logic, which in turn reads/writes through Mongoose models in `models/`.

### 4.1 Key Endpoints and CRUD Operations

| Resource | Public | Authenticated (customer) | Admin-only |
|---|---|---|---|
| **Auth** | `POST /auth/register`, `POST /auth/login` | `GET /auth/me`, `PATCH /auth/me`, `PATCH /auth/me/password`, `DELETE /auth/me` | `GET /auth/users`, `PATCH /auth/users/:id/role`, `DELETE /auth/users/:id` |
| **Restaurants** | `GET /restaurants`, `GET /restaurants/:id` | — | `POST /restaurants`, `PUT /restaurants/:id`, `DELETE /restaurants/:id` |
| **Menu** | `GET /menu`, `GET /menu/:id` | — | `POST /menu`, `PUT /menu/:id`, `DELETE /menu/:id` |
| **Categories** | `GET /categories` | — | `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` |
| **Orders** | — | `POST /orders/checkout`, `GET /orders/mine` | `GET /orders`, `GET /orders/stats`, `PATCH /orders/:id/status` |
| **Coupons** | — | `POST /coupons/validate` | `GET /coupons`, `POST /coupons`, `PUT /coupons/:id`, `DELETE /coupons/:id` |
| **Reviews** | `GET /reviews/restaurant/:restaurantId` | `POST /reviews` (upsert), `DELETE /reviews/:id` (own) | `GET /reviews` (all, moderation) |
| **Banners** | `GET /banners` (active only) | — | `GET /banners/admin` (all), `POST/PUT/DELETE /banners` |
| **Announcements** | `GET /announcements` (active only) | — | `GET /announcements/admin` (all), `POST/PUT/DELETE /announcements` |
| **Settings** | `GET /settings` | — | `PUT /settings` |

This gives full **CRUD** coverage (Create/Read/Update/Delete) for every admin-managed resource, while read access to catalogue-style data (restaurants, menu, categories, active banners/announcements, settings) is left public so the storefront can render without a logged-in session — a standard REST convention of scoping authorization to writes and sensitive reads rather than the whole resource (Fielding, 2000; Richardson & Ruby, 2007).

### 4.2 Authentication and Authorization

Authentication uses **JSON Web Tokens (JWT)**. On successful `register`/`login`, the server signs a token (`jsonwebtoken`) containing the user's ID, and returns it to the client via an HTTP-only cookie so it cannot be read by client-side JavaScript, reducing XSS-based token theft. Two middleware functions in `middleware/auth.js` enforce access control:

- **`protect`** — reads the bearer token from the `Authorization` header, verifies it with `jwt.verify`, and re-fetches the user's current `role` from the database on every request (rather than trusting the role embedded in an old token), so that a demoted or deleted account cannot continue using stale admin access. Requests without a valid token receive `401 Not authorized` / `401 Invalid token`.
- **`adminOnly`** — runs after `protect` and rejects any request where `req.user.role !== "admin"` with `403 Admin only`.

These two middlewares are composed on routes as needed (e.g., `router.post("/", protect, adminOnly, createRestaurant)`), which keeps authorization declarative at the routing layer rather than duplicated inside each controller. Passwords are never stored or compared in plaintext — `bcrypt` hashes them at registration and compares hashes at login. Authentication endpoints (`register`, `login`, `changeMyPassword`, `deleteMe`) are further protected by `express-rate-limit` (`authLimiter`) to slow down credential-stuffing and brute-force attempts.

### 4.3 Business Logic Beyond Basic CRUD

Two endpoints illustrate that the API does more than simple database pass-through:

- **`POST /orders/checkout`** — computes `subtotal` from submitted cart items, applies a coupon's discount if present, adds delivery fee/tax, and persists a `total`, with each order line storing a `priceSnapshot` (the item's price *at the time of order*) so that later menu price changes never retroactively alter historical orders.
- **`POST /coupons/validate`** — validates a coupon's `active` flag, `expiresAt` date, and `minOrder` threshold against the current cart, and returns the computed discount for either a `percent` or `flat` coupon type, without allowing the frontend to determine the discount value itself (avoiding client-side trust of a monetary calculation).

### 4.4 Testing Summary

The backend has **over 40 Vitest unit/integration test files** (`backend/src/test/unit`), giving close to one test file per controller/middleware unit, including:

- Middleware tests: `protect_middleware`, `admin_only_middleware`, `error_handler_middleware`, `not_found_middleware`.
- Auth tests: `register_controller`, `login_controller`, `me_controller`, `update_me_controller`, `change_password_controller`, `delete_me_controller`, `list_users_controller`, `update_user_role_controller`, `delete_user_controller`, `tokens` (JWT signing/verification).
- Resource CRUD tests for every controller: restaurants, menu, categories, coupons (including `coupon_compute_discount` and `coupon_validate` as dedicated business-logic tests), reviews, banners, announcements, settings.
- Order-flow tests: `order_checkout`, `order_my_orders`, `order_admin_list_and_status`, `order_stats`.

Tests are run with `npm run test` (watch mode) or `npm run test:run` (CI mode) via Vitest, using mocked Mongoose models/requests so that controller logic is verified in isolation from a live database.

---

## 5. Frontend (React SPA)

### 5.1 Component and Page Structure

The frontend is organised under `frontend/src` into four layers:

- **`pages/`** — one component per route (`Home`, `Menu`, `Cart`, `Checkout`, `Login`, `Register`, `Profile`, `MyOrders`, `NotFound`), plus a nested `pages/dashboard/` group for the eleven admin screens (`DashboardOverview`, `DashboardOrders`, `DashboardMenu`, `DashboardRestaurants`, `DashboardCategories`, `DashboardCoupons`, `DashboardReviews`, `DashboardBanners`, `DashboardAnnouncements`, `DashboardUsers`, `DashboardSettings`).
- **`components/`** — reusable presentational/structural pieces: `Navbar`, `Footer`, `ProductCard`, `AnnouncementBar`, and a `components/dashboard/` group (`DashboardLayout`, `StatCard`) shared across all admin pages.
- **`context/`** — global state providers: `AuthContext` and `CartContext`.
- **`routes/`** — routing configuration and route guards: `AppRoutes`, `ProtectedRoute`, `AdminRoute`.
- **`api/axios.js`** and **`hooks/useSettings.js`** — a shared HTTP client and a settings hook consumed across pages.

This mirrors a standard component-based SPA structure where pages compose smaller, reusable components, and cross-cutting concerns (auth, cart, HTTP, settings) live outside the component tree in contexts/hooks rather than being re-implemented per page.

### 5.2 State Management

Rather than adopting a third-party state library (Redux/Zustand), the application uses **React's built-in Context API**, which is proportionate to its state needs:

- **`AuthContext`** holds the current user and exposes `login`, `register`, and `logout` actions, fetching `/auth/me` on load to restore a session from the HTTP-only cookie without requiring the user to log in again on refresh.
- **`CartContext`** holds cart line items and exposes add-item, update-quantity, remove-item, and clear-cart actions, and derives the checkout payload (items, quantities, coupon) sent to `POST /orders/checkout`.
- **`useSettings`** is a custom hook wrapping a `GET /settings` call so any component (e.g., footer contact details, delivery fee display) can read platform settings without prop-drilling.

This was a deliberate architectural choice: Redux's boilerplate (actions, reducers, store wiring) is not justified for two logical pieces of global state (auth session, cart), whereas Context + hooks keeps the amount of state-management code proportional to the problem, consistent with React's own guidance on when Context is sufficient versus when an external store is warranted (React documentation, 2024).

### 5.3 Routing

**`react-router-dom`** (v7) drives all navigation via a single `AppRoutes` component:

- Public routes: `/`, `/menu`, `/login`, `/register`, plus `/cart` (browsable without login) and a catch-all `*` → `NotFound`.
- **`ProtectedRoute`**-guarded routes (must be logged in): `/checkout`, `/profile`, `/orders`.
- **`AdminRoute`**-guarded nested layout at `/dashboard`, rendering `DashboardLayout` with child routes for `orders`, `menu`, `restaurants`, `categories`, `coupons`, `reviews`, `banners`, `announcements`, `users`, and `settings` (with `/dashboard` itself showing `DashboardOverview`).

Route guards are implemented as wrapper components that read from `AuthContext` and either render their children or redirect (e.g., to `/login`), keeping authorization logic in one place rather than duplicated inside every protected page.

### 5.4 API Integration

All HTTP calls go through a single configured **`axios`** instance (`api/axios.js`), which centralises the API base URL and credential handling (`withCredentials`, so the HTTP-only auth cookie is sent automatically) and provides one place to adjust request/response handling (e.g., consistent error shape) rather than repeating `fetch`/`axios` configuration in every component. Pages and contexts call this instance directly (e.g., `AuthContext.login()` → `POST /auth/login`, `Checkout` → `POST /orders/checkout`), keeping data-fetching logic close to the state it updates rather than scattered across presentational components.

### 5.5 Styling, UX and Testing

**Tailwind CSS** provides utility-first, responsive styling; **`framer-motion`** adds transition/animation polish (e.g., page/element transitions); **`recharts`** renders the admin dashboard's statistics; **`lucide-react`** supplies a consistent icon set. On the testing side, the frontend combines:

- **Unit tests** (`test/unit`) for both contexts (`auth_context_*`, `cart_context_*`) and the `useSettings` hook — verifying state transitions in isolation from rendered UI.
- **Component tests** (`test/component`) using `@testing-library/react`, covering nearly every page/component (Navbar, Footer, Cart, Checkout — including empty-cart and place-order scenarios, Profile — including edit, MyOrders — including empty-state, ProductCard, AnnouncementBar, StatCard, NotFound, and both route guards).
- **Integration tests** (`test/integration`), e.g., `menu_to_cart_flow`, verifying that browsing the menu and adding an item correctly updates cart state end-to-end within the component tree.
- **End-to-end tests** via **Playwright**, driving a real browser against the running app for full user journeys (e.g., register/login → browse → checkout).

---

### Notes for you before pasting into the final report
1. Fill in the bracketed personal-inspiration paragraph in your own words — this is the part markers weight heavily under "Objectivity & Justification" and "Technical Explanation" (personal + project-specific reasoning).
2. Add real APA 7th reference entries for the citations above (Express docs, OWASP, JWT RFC 7519, MongoDB docs, Vite docs, Vitest docs, Stack Overflow survey, etc.) in your References section — I used author/year placeholders that map to real, findable sources.
3. Confirm word count — Introduction + Technology Stack together should leave enough of your 1500-word budget for sections 4–9.
