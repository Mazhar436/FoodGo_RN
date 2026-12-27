# FoodGo RN architecture

React Native 0.89.1 CLI (TypeScript, native Android project) -> REST JSON via fetch -> Express 5 routes/auth -> service layer -> Mongoose -> MongoDB replica set. The mobile client uses Context API and secure native token storage (Keychain); orders and profiles persist in MongoDB. The cart is session-local and cleared after ordering or logout. All identifiers are ObjectId strings.

## API surface
| Method | Route | Access |
|---|---|---|
| GET | /api/health | Public |
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/foods, /api/foods/:id | Public |
| GET | /api/foods/admin | Admin |
| POST | /api/foods | Admin |
| PUT, DELETE | /api/foods/:id | Admin |
| GET, PUT | /api/profile | Authenticated, own account |
| GET | /api/orders, /api/orders/:id | Customer's own / Admin all |
| POST | /api/orders | Customer |
| PATCH | /api/orders/:id/cancel | Customer, own pending order |
| PATCH | /api/orders/:id/status | Admin |
| PUT | /api/orders/:id/feedback | Customer, own delivered order |

## Data
Users(id, name, unique email, normalized phone, passwordHash, role); foods(id, name, description, category, emoji, optional HTTPS imageUrl, price integer PKR, stock, isActive); orders(id, userId, customerName snapshot, address, phone, embedded item snapshots, status, totals, rating/feedback, timestamps).
No physical deletion of food items so history is preserved. Server calculates totals + Rs.150 delivery, not client input. Mongo transactions enforce stock reservation and cancellation restoration. Status flow: Pending -> Confirmed -> Preparing -> OutForDelivery -> Delivered; Cancelled permitted before OutForDelivery. JWT has a 12 hour lifetime, role loaded from DB on each protected request, salted scrypt passwords, auth rate limiter, no admin registration via customer signup.

## Deliberate boundaries
Cash on delivery only, no payment gateway, driver role or live GPS. Demo menu and food art are the original nine menu items/emoji, and administrators can enter HTTPS image URLs. This port is a fresh database, not a SQL-to-Mongo data migration. Prices are whole PKR for this practice version. Development API is loopback-only; Android network security allows cleartext only for loopback and default emulator host, while other destinations must use HTTPS. Production requires HTTPS, authenticated managed MongoDB, secret handling, distributed rate limiting as needed, and release signing.
