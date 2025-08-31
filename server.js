require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const menuRoutes = require('./routes/menuRoutes');

const app = express();
app.use(express.json());

// connect to MongoDB Atlas
connectDB(process.env.MONGO_URI);

// mount routes
app.use('/api/menu', menuRoutes); // all menu and vote endpoints now under /api/menu/...

// base route
app.get('/', (req, res) => res.send('Hostel Mess Voting API ✅'));

// start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
