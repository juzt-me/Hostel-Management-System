# Smart Stay Coimbatore 🏠

AI-Powered Hostel & PG Accommodation Platform for Students in Coimbatore

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Backend | Next.js Server Actions + API Routes |
| Database | PostgreSQL + Prisma ORM |
| Query Layer | GraphQL (Apollo Server) |
| Auth | JWT (HTTP-only cookies), bcrypt |
| Payments | Razorpay |
| State | React Context API |
| Validation | Zod |
| Maps | Google Maps API |
| Storage | Cloudinary |
| AI | OpenAI GPT-4o-mini |
| Deployment | Vercel |

## Folder Structure

```
src/
├── app/
│   ├── (auth)/          # Login, Signup, Forgot/Reset Password
│   ├── (student)/       # Dashboard, Bookings, Cart, Wishlist, Roommate
│   ├── (owner)/         # Owner Dashboard, Property Management
│   ├── (admin)/         # Admin Dashboard, Approvals, Reports
│   ├── properties/      # Browse + Property Detail
│   └── api/             # GraphQL, Chatbot, Razorpay, Notifications
├── actions/             # Server Actions (auth, property, booking, cart)
├── components/          # UI, Layout, Property, Booking, Chat
├── context/             # Auth, Cart, Wishlist, Theme
├── graphql/             # TypeDefs + Resolvers
├── hooks/               # Custom hooks
├── lib/                 # Prisma, JWT, Cloudinary, Mailer
├── services/            # Business logic (auth, property, booking, cart, wishlist)
├── types/               # TypeScript types
├── utils/               # Helpers (currency, calc, matching)
└── validations/         # Zod schemas
```

## Quick Start

### 1. Prerequisites
- Node.js 18+
- PostgreSQL database
- Accounts: Razorpay, OpenAI, Cloudinary, Google Maps, Gmail SMTP

### 2. Clone & Install
```bash
git clone <repo-url>
cd smart-stay
npm install --legacy-peer-deps
```

### 3. Environment Setup
Copy `.env.example` to `.env` and fill in all values:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/smartstay"
JWT_SECRET="your-super-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
RAZORPAY_KEY_ID="rzp_test_xxx"
RAZORPAY_KEY_SECRET="your-secret"
RAZORPAY_WEBHOOK_SECRET="webhook-secret"
OPENAI_API_KEY="sk-xxx"
GOOGLE_MAPS_API_KEY="your-key"
CLOUDINARY_CLOUD_NAME="your-cloud"
CLOUDINARY_API_KEY="your-key"
CLOUDINARY_API_SECRET="your-secret"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your@gmail.com"
SMTP_PASS="app-password"
FROM_EMAIL="noreply@smartstay.in"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-key"
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxx"
```

### 4. Database Setup
```bash
# Generate Prisma client
npm run db:push

# Or run migrations
npm run db:migrate

# Seed initial data (areas, colleges, amenities, admin user)
npm run db:seed

# View database
npm run db:studio
```

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### Default Admin Credentials
- Email: `admin@smartstay.in`
- Password: `Admin@123`

---

## User Roles & Access

| Role | Access |
|------|--------|
| Student | Browse, Cart, Wishlist, Book, Reviews, Roommate Matching |
| Owner | Add/Edit/Delete Properties, Manage Rooms, View Bookings |
| Admin | Approve Listings, Manage All Users/Properties, Analytics |

---

## Key Features

### Authentication
- JWT in HTTP-only cookies (access + refresh tokens)
- Email verification on signup
- Forgot/Reset password with expiring tokens
- Role-based route protection via Next.js middleware

### E-Commerce Booking Flow
```
Browse → View Property → Add to Cart → Checkout → Razorpay Payment → Confirmation
```
- Cart with duration & check-in date
- Price breakdown: Rent × months + Security + Service Charge + GST (18%)
- Razorpay order creation → payment → webhook confirmation

### AI Features
- **Chatbot** (`/api/chatbot`): GPT-4o-mini answers questions about Coimbatore hostels
- **Recommendations** (`/api/ai-recommend`): Personalized property suggestions by budget/area/college

### GraphQL API
Endpoint: `POST /api/graphql`

Queries: `getProperties`, `getPropertyById`, `getBookings`, `getWishlist`, `getReviews`, `getAreas`, `getColleges`

Mutations: `createBooking`, `cancelBooking`, `createReview`, `addToWishlist`, `removeFromWishlist`

### Roommate Matching
Matches students by college, department, food preference, study schedule, sleep schedule. Shows match % score.

---

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Set all environment variables in Vercel dashboard → Project Settings → Environment Variables.

### Razorpay Webhook
Set webhook URL in Razorpay dashboard:
```
https://your-domain.vercel.app/api/razorpay
```
Events to enable: `payment.captured`

---

## Database Schema

Tables: `User`, `StudentProfile`, `OwnerProfile`, `College`, `Area`, `Amenity`, `Property`, `PropertyAmenity`, `Room`, `Booking`, `Cart`, `CartItem`, `Wishlist`, `WishlistItem`, `Payment`, `Review`, `Notification`, `RoommateMatch`

---

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/graphql` | GET/POST | GraphQL endpoint |
| `/api/chatbot` | POST | AI FAQ chatbot |
| `/api/ai-recommend` | POST | AI property recommendations |
| `/api/razorpay` | POST | Razorpay webhook |
| `/api/auth/me` | GET | Get current user |
| `/api/auth/verify-email` | GET | Email verification |
| `/api/auth/refresh` | POST | Refresh access token |
| `/api/notifications` | GET/PATCH | Get/mark notifications |
| `/api/cart` | GET | Get cart items |
| `/api/wishlist` | GET | Get wishlist |
| `/api/upload` | POST | Upload to Cloudinary |
| `/api/roommate` | POST | Save roommate preferences |
| `/api/admin/properties/[id]/approve` | POST | Approve property listing |

---

## Security

- JWT in HTTP-only, Secure, SameSite=Lax cookies
- Password hashing with bcrypt (12 rounds)
- Role-based access control on all routes
- Zod validation on all inputs
- Razorpay webhook signature verification
- SQL injection protection via Prisma ORM

---

## PWA Support

The app includes a `manifest.json` for Progressive Web App support. Add icons at `public/icons/icon-192.png` and `public/icons/icon-512.png`.

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m 'Add my feature'`
4. Push and open a PR

---

## License

MIT © Smart Stay Coimbatore
