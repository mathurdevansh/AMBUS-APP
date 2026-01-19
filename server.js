const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'your-secret-key'; // Change to a secure key in production

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 })); // Rate limiting
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB Connection
mongoose.connect('YOUR_MONGODB_CONNECTION_STRING', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// Models (in models/ folder)
const User = require('./models/User');
const Booking = require('./models/Booking');

// Routes
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hashedPassword });
  await user.save();
  res.status(201).send('User registered');
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).send('Invalid credentials');
  }
  const token = jwt.sign({ id: user._id }, JWT_SECRET);
  res.json({ token });
});

app.post('/api/book', async (req, res) => {
  const { patientName, contact, hospital, emergency } = req.body;
  const booking = new Booking({ patientName, contact, hospital, emergency });
  await booking.save();
  res.status(201).send('Booking confirmed');
});

app.get('/api/bookings', async (req, res) => {
  const bookings = await Booking.find();
  res.json(bookings);
});

// Chatbot API (simple responses)
app.post('/api/chat', (req, res) => {
  const { message } = req.body;
  let response = 'Sorry, I didn\'t understand.';
  if (message.toLowerCase().includes('book')) response = 'Fill the booking form on the site.';
  if (message.toLowerCase().includes('emergency')) response = 'Call 7976516822 immediately.';
  res.json({ response });
});

// Voice processing (basic echo for demo)
app.post('/api/voice', (req, res) => {
  const { transcript } = req.body;
  res.json({ message: `Processed: ${transcript}. Booking initiated if 'book' detected.` });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));