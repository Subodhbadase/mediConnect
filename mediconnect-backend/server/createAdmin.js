require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB...');

    const User = require('./models/User');

    const exists = await User.findOne({ email: 'admin@mediconnect.com' });
    if (exists) {
      console.log('Admin already exists!');
      console.log('Email:    admin@mediconnect.com');
      console.log('Password: Admin@1234');
      process.exit(0);
    }

    const password = await bcrypt.hash('Admin@1234', 12);

    await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@mediconnect.com',
      password: password,
      role: 'admin',
      isEmailVerified: true,
      isActive: true,
      refreshTokens: [],
    });

    console.log('');
    console.log('Admin created successfully!');
    console.log('Email:    admin@mediconnect.com');
    console.log('Password: Admin@1234');
    console.log('Login at: http://localhost:5173/login');
    console.log('');
    process.exit(0);
  })
  .catch(function(err) {
    console.log('Error: ' + err.message);
    process.exit(1);
  });