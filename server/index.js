
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const Session = require('./models/Session');
const User = require('./models/User');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.send('Smart Study Planner Backend is Running!');
});

// User Signup API
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters'
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword
    });

    await newUser.save();

    res.status(201).json({
      message: 'Signup successful'
    });

  } catch (error) {
    console.error('Signup Error:', error.message);

    res.status(500).json({
      message: error.message
    });
  }
});

// User Login API
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login Error:', error.message);

    res.status(500).json({
      message: error.message
    });
  }
});

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      message: 'Access denied. Please login.'
    });
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET,
    (err, user) => {

      if (err) {
        return res.status(403).json({
          message: 'Invalid or expired token.'
        });
      }

      req.userId = user.userId;
      next();
    }
  );
};

// Get logged-in user's study sessions
app.get('/api/sessions', authenticateToken, async (req, res) => {
  try {
    const sessions = await Session.find({
      userId: req.userId
    }).sort({ createdAt: -1 });

    res.json(sessions);

  } catch (error) {
    console.error('Fetch Sessions Error:', error.message);

    res.status(500).json({
      message: error.message
    });
  }
});

// Add a study session
app.post('/api/sessions', authenticateToken, async (req, res) => {
  try {
    const session = new Session({
      ...req.body,
      userId: req.userId
    });

    const savedSession = await session.save();

    res.status(201).json(savedSession);

  } catch (error) {
    console.error('Add Session Error:', error.message);

    res.status(400).json({
      message: error.message
    });
  }
});

// Update a study session
app.put('/api/sessions/:id', authenticateToken, async (req, res) => {
  try {
    const {
      subject,
      topic,
      date,
      duration,
      reminder,
      status
    } = req.body;

    const updatedSession = await Session.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId
      },
      {
        $set: {
          subject,
          topic,
          date,
          duration,
          reminder,
          status
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedSession) {
      return res.status(404).json({
        message: 'Session not found'
      });
    }

    res.json(updatedSession);

  } catch (error) {
    console.error('Update Session Error:', error.message);

    res.status(400).json({
      message: error.message
    });
  }
});

// Delete a study session
app.delete('/api/sessions/:id', authenticateToken, async (req, res) => {
  try {
    const deletedSession = await Session.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!deletedSession) {
      return res.status(404).json({
        message: 'Session not found'
      });
    }

    res.json({
      message: 'Session deleted successfully'
    });

  } catch (error) {
    console.error('Delete Session Error:', error.message);

    res.status(400).json({
      message: error.message
    });
  }
});

// Start server only after MongoDB connects
const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from .env file');
    }

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000
    });

    console.log('MongoDB Connected Successfully!');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('MongoDB Connection Failed:', error);
    process.exit(1);
  }
};

startServer();
