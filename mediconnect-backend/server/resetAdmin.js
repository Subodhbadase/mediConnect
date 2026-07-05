require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log('Connected to MongoDB...')

  // Load the User model
  const User = require('./models/User')

  // Find the admin
  const admin = await User.findOne({ email: 'admin@mediconnect.com' }).select('+password')

  if (!admin) {
    console.log('Admin not found - creating new one...')

    const hashed = await bcrypt.hash('Admin@1234', 12)
    await User.create({
      firstName:       'Admin',
      lastName:        'User',
      email:           'admin@mediconnect.com',
      password:        hashed,
      role:            'admin',
      isEmailVerified: true,
      isActive:        true,
      refreshTokens:   [],
    })
    console.log('Admin created!')

  } else {
    console.log('Admin found - resetting password...')
    console.log('Current role:', admin.role)

    // Hash the new password manually
    const hashed = await bcrypt.hash('Admin@1234', 12)

    // Update directly in database - bypass mongoose pre-save hook
    await User.collection.updateOne(
      { email: 'admin@mediconnect.com' },
      {
        $set: {
          password:        hashed,
          role:            'admin',
          isActive:        true,
          isEmailVerified: true,
          refreshTokens:   [],
        }
      }
    )
    console.log('Password reset done!')
  }

  // Verify it works
  const updated = await User.findOne({ email: 'admin@mediconnect.com' }).select('+password')
  const test    = await bcrypt.compare('Admin@1234', updated.password)

  console.log('')
  console.log('=== VERIFICATION ===')
  console.log('Email:         ', updated.email)
  console.log('Role:          ', updated.role)
  console.log('Password works:', test ? 'YES ✅' : 'NO ❌')
  console.log('Active:        ', updated.isActive)
  console.log('')

  if (test) {
    console.log('All good! Login with:')
    console.log('Email:    admin@mediconnect.com')
    console.log('Password: Admin@1234')
  } else {
    console.log('Something went wrong - check User model')
  }

  process.exit(0)

}).catch(err => {
  console.error('Error:', err.message)
  process.exit(1)
})