# Ticket Sales Platform

A full-stack ticket sales platform where event hosts can create events, manage ticket sales, and buyers can browse events and purchase tickets.

## Features

### For Event Hosts
- Create and manage events
- Define multiple ticket types with different prices
- Publish/unpublish events
- View ticket sales and revenue analytics
- Manage event details (title, description, date, location, images)

### For Ticket Buyers
- Browse available events
- View event details and ticket types
- Purchase tickets with multiple quantities
- View purchased tickets with unique ticket codes
- Track order history

### Technical Features
- JWT-based authentication
- Role-based access control (buyer/host)
- PostgreSQL database with proper relationships
- RESTful API design
- Mock payment processing (easily extendable to Stripe/PayPal)
- Responsive React frontend
- TypeScript for type safety

## Tech Stack

### Backend
- Node.js + Express
- TypeScript
- PostgreSQL with pg driver
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React 18
- TypeScript
- Vite (fast build tool)
- React Router for navigation
- Axios for API calls
- Context API for state management

## Prerequisites

- Node.js (v18 or higher)
- Docker and Docker Compose (for PostgreSQL)
- npm or yarn

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd Ishton-Project
```

### 2. Start PostgreSQL

```bash
docker-compose up -d
```

This will start a PostgreSQL instance on port 5432.

### 3. Set up the Backend

```bash
cd backend
npm install
```

Create a `.env` file (already created) or update it with your settings.

Run database migrations:
```bash
npm run migrate
```

Start the backend server:
```bash
npm run dev
```

The API will be running on http://localhost:5000

### 4. Set up the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be running on http://localhost:3000

## Usage

### 1. Register as a Host

1. Go to http://localhost:3000
2. Click "Sign Up"
3. Fill in your details and select "Host events and sell tickets"
4. You'll be automatically logged in

### 2. Create an Event

1. Navigate to "My Events" in the navbar
2. Click "Create New Event"
3. Fill in event details:
   - Title, description, date, location
   - Add ticket types (name, price, quantity)
4. Click "Create Event"
5. Click "Publish" to make it visible to buyers

### 3. Register as a Buyer

1. Sign out or use incognito mode
2. Register a new account as a "Buy tickets" user

### 4. Purchase Tickets

1. Browse events on the home page
2. Click on an event to view details
3. Select ticket quantities
4. Click "Purchase Tickets"
5. View your tickets in "My Tickets"

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile (requires auth)

### Events
- `GET /api/events` - Get all published events
- `GET /api/events/:id` - Get event details
- `GET /api/events/my-events` - Get host's events (requires host role)
- `POST /api/events` - Create event (requires host role)
- `PUT /api/events/:id` - Update event (requires host role)
- `DELETE /api/events/:id` - Delete event (requires host role)

### Orders & Tickets
- `POST /api/orders` - Create order (purchase tickets)
- `GET /api/orders/my-orders` - Get user's orders
- `GET /api/orders/my-tickets` - Get user's tickets
- `GET /api/orders/:id` - Get order details
- `GET /api/orders/event/:eventId` - Get event orders (requires host role)

## Database Schema

### Users
- id, email, password_hash, full_name, role (buyer/host/admin)

### Events
- id, host_id, title, description, event_date, location, image_url, status

### Ticket Types
- id, event_id, name, description, price, quantity_total, quantity_sold

### Orders
- id, user_id, event_id, total_amount, status, payment_method

### Tickets
- id, order_id, ticket_type_id, user_id, ticket_code, status

## Project Structure

```
Ishton-Project/
├── backend/
│   ├── src/
│   │   ├── config/         # Database and migrations
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth middleware
│   │   ├── models/         # TypeScript types
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Helper functions
│   │   └── index.ts        # Express server
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # Auth context
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service
│   │   ├── styles/         # CSS files
│   │   ├── types/          # TypeScript types
│   │   ├── App.tsx         # Main app with routing
│   │   └── main.tsx        # Entry point
│   ├── package.json
│   └── vite.config.ts
└── docker-compose.yml      # PostgreSQL setup
```

## Future Enhancements

- Payment gateway integration (Stripe, PayPal)
- Email notifications for ticket purchases
- QR code generation for tickets
- Event search and filtering
- Event categories and tags
- User reviews and ratings
- Refund management
- Event analytics dashboard
- Social media integration
- Calendar integration

## Development

### Backend Development
```bash
cd backend
npm run dev  # Runs with nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Runs with Vite HMR
```

### Building for Production

Backend:
```bash
cd backend
npm run build
npm start
```

Frontend:
```bash
cd frontend
npm run build
npm run preview
```

## License

MIT