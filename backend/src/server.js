require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const Table = require('./models/Table');

const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/tables', require('./routes/tables'));
app.use('/api/orders', require('./routes/orders'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Seed Initial Data if DB is Empty
const seedDatabase = async () => {
  try {
    // 1. Seed Users
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding initial users...');
      await User.create([
        {
          name: 'System Admin',
          username: 'admin',
          password: 'password123',
          role: 'admin',
        },
        {
          name: 'Waitstaff User',
          username: 'staff',
          password: 'password123',
          role: 'staff',
        },
        {
          name: 'Kitchen Staff',
          username: 'kitchen',
          password: 'password123',
          role: 'kitchen',
        },
      ]);
      console.log('Users seeded: admin/password123, staff/password123, kitchen/password123');
    }

    // 2. Seed Menu Items
    const menuCount = await MenuItem.countDocuments();
    if (menuCount === 0) {
      console.log('Seeding initial menu items...');
      await MenuItem.create([
        {
          name: 'Garlic Bread',
          description: 'Toasted baguette slices topped with garlic butter and fresh herbs.',
          price: 5.99,
          category: 'Starters',
          image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=500&q=80',
          isAvailable: true,
        },
        {
          name: 'Crispy Chicken Wings',
          description: 'Spicy buffalo chicken wings served with creamy blue cheese dip.',
          price: 8.99,
          category: 'Starters',
          image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=500&q=80',
          isAvailable: true,
        },
        {
          name: 'Margherita Pizza',
          description: 'Classic pizza topped with tomato sauce, fresh mozzarella cheese, and basil.',
          price: 12.99,
          category: 'Main Course',
          image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80',
          isAvailable: true,
        },
        {
          name: 'Gourmet Beef Burger',
          description: 'Juicy beef patty with lettuce, tomato, cheese, and house sauce, served with fries.',
          price: 10.99,
          category: 'Main Course',
          image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80',
          isAvailable: true,
        },
        {
          name: 'Creamy Alfredo Pasta',
          description: 'Fettuccine pasta tossed in rich parmesan cream sauce, topped with garlic chicken.',
          price: 11.99,
          category: 'Main Course',
          image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=500&q=80',
          isAvailable: true,
        },
        {
          name: 'Warm Chocolate Brownie',
          description: 'Rich fudge brownie served warm with a scoop of vanilla ice cream.',
          price: 6.99,
          category: 'Desserts',
          image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=500&q=80',
          isAvailable: true,
        },
        {
          name: 'Classic Cheesecake',
          description: 'Creamy New York style cheesecake with sweet strawberry compote.',
          price: 7.99,
          category: 'Desserts',
          image: 'https://images.unsplash.com/photo-1524351199679-46cddf530c04?auto=format&fit=crop&w=500&q=80',
          isAvailable: true,
        },
        {
          name: 'Fresh Lemonade',
          description: 'Refreshing homemade lemonade served ice cold with fresh mint leaves.',
          price: 3.5,
          category: 'Beverages',
          image: 'https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?auto=format&fit=crop&w=500&q=80',
          isAvailable: true,
        },
        {
          name: 'Iced Latte',
          description: 'Double espresso poured over ice and cold milk, sweetened to taste.',
          price: 4.25,
          category: 'Beverages',
          image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=500&q=80',
          isAvailable: true,
        },
      ]);
      console.log('Menu items seeded.');
    }

    // 3. Seed Tables
    const tableCount = await Table.countDocuments();
    if (tableCount === 0) {
      console.log('Seeding initial tables...');
      await Table.create([
        { tableNumber: 1, capacity: 2, status: 'available' },
        { tableNumber: 2, capacity: 2, status: 'available' },
        { tableNumber: 3, capacity: 4, status: 'available' },
        { tableNumber: 4, capacity: 4, status: 'available' },
        { tableNumber: 5, capacity: 6, status: 'available' },
        { tableNumber: 6, capacity: 8, status: 'available' },
      ]);
      console.log('Tables seeded.');
    }
  } catch (err) {
    console.error(`Database seeding failed: ${err.message}`);
  }
};

// Start Seeding on Start
seedDatabase();

// Listen Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
