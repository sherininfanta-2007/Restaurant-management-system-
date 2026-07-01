# GustoRMS - Full-Stack Restaurant Management System

A full-stack restaurant management system featuring role-based portals (Admin, Staff, Kitchen), dynamic digital menus for customers via QR codes, active ordering queues, and an automated invoice-billing system.

## Project Structure

```text
restaurant/
├── backend/                  # Node.js + Express + MongoDB Server
│   ├── src/
│   │   ├── config/           # Database configuration
│   │   ├── middleware/       # JWT Auth middlewares
│   │   ├── models/           # Mongoose schemas (User, Table, Menu, Order)
│   │   ├── routes/           # API endpoints
│   │   └── server.js         # Entry point & seed database logic
│   └── package.json
│
└── frontend/                 # React + Tailwind CSS client
    ├── src/
    │   ├── components/       # Layouts & routing guards
    │   ├── context/          # Auth JWT Context API
    │   ├── pages/            # Login, Admin, Staff, Kitchen, Customer, Billing
    │   └── App.jsx           # App routes
    └── package.json
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (running locally or a MongoDB Atlas URI)

---

### 1. Backend Setup & Run

1. Open your terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Check the `.env` configuration file. By default, it connects to a local MongoDB:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/restaurant
   JWT_SECRET=supersecretjwtkeyforrestaurantapp123
   NODE_ENV=development
   ```
4. Start the server (runs on `http://localhost:5000`):
   - **For development (auto-reload):**
     ```bash
     npm run dev
     ```
   - **For production:**
     ```bash
     npm start
     ```
   
> [!NOTE]
> On first startup, the backend automatically seeds the database with:
> - **Default Accounts:** Admin, Waitstaff, Kitchen Staff
> - **Default Menu Catalog:** Pizzas, Burgers, Pasta, Beverages
> - **Default Seating Layout:** Tables 1 through 6

---

### 2. Frontend Setup & Run

1. Open a new terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies (which compiles React Router, Tailwind CSS, Lucide icons):
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser at:
   ```text
   http://localhost:5173
   ```

---

## How to Test the Flow

1. **Log In:**
   - Use the demo quick-login buttons on the login screen, or enter the credentials manually:
     - **Admin Portal:** Username `admin` / Password `password123`
     - **Waitstaff Portal:** Username `staff` / Password `password123`
     - **Kitchen Display:** Username `kitchen` / Password `password123`
2. **Setup Menu & Tables:**
   - Log in as **Admin**.
   - Navigate to the **Tables** tab. You'll see the tables and their **Customer QR** links.
   - Click `View Menu Link` on Table 3. This opens `http://localhost:5173/menu?table=3` (simulating a customer scanning a table QR code).
3. **Customer Places Order:**
   - On the customer menu page, add items (e.g. Margherita Pizza and Fresh Lemonade) to the basket.
   - Add special requests in the notes field (e.g., "extra cheese").
   - Click **Place Table Order**.
4. **Kitchen Prepares Order:**
   - Log in as **Kitchen** (or view the kitchen tab in admin).
   - You will see Table 3's order appear at the top of the queue.
   - Click **Start Preparing**. The timer begins.
   - Once prepared, click **Serve Order**.
5. **Staff Checkouts Bill:**
   - Log in as **Staff**.
   - Table 3 is marked as **occupied** (amber colored card).
   - Click the Table 3 card. It directs you to the checkout invoice page.
   - Select a discount (e.g., `10%` off). The subtotal, discount, 5% GST, and grand total recalculate dynamically.
   - Click **Collect POS Payment**.
   - Table 3 is released and returns to the **available** state.
