const User = require('../../model/userModel.js');
const bcrypt = require('bcryptjs');
const generateJwt = require('../../util/generateToken');

/**
 * SIGNUP (Email + Password)
 */
exports.signup = async (req, res) => {
  try {
    console.log('[Signup Trace] Started for email:', req.body.email);
    let { email, password, name, role } = req.body;

    // Validation
    if (!email || !password) {
      console.log('[Signup Trace] Validation failed: missing email or password');
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    if (password.length < 6) {
      console.log('[Signup Trace] Validation failed: password too short');
      return res.status(400).json({
        message: 'Password must be at least 6 characters',
      });
    }

    // Normalize email
    email = email.toLowerCase().trim();

    // Check existing user
    console.log('[Signup Trace] Checking for existing user...');
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('[Signup Trace] User already exists:', email);
      return res.status(400).json({
        message: 'User already exists',
      });
    }

    // Hash password
    console.log('[Signup Trace] Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('[Signup Trace] Password hashed successfully');

    // Create user
    console.log('[Signup Trace] Creating user in database...');
    const newUser = await User.create({
      email,
      password: hashedPassword,
      name,
      role,
    });
    console.log('[Signup Trace] User created successfully. ID:', newUser._id);

    // Generate JWT
    console.log('[Signup Trace] Generating JWT...');
    const token = await generateJwt.generateToken({
      id: newUser._id,
      role: newUser.role,
    });
    console.log('[Signup Trace] JWT generated successfully');

    // Remove password
    const userObj = newUser.toObject();
    delete userObj.password;

    console.log('[Signup Trace] Signup complete!');
    return res.status(201).json({
      message: 'User created successfully',
      user: userObj,
      token,
    });
  } catch (err) {
    console.error('[Signup Trace] CRITICAL ERROR:', err);
    return res.status(500).json({
      message: 'Signup failed',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  }
};

/**
 * LOGIN (Email + Password)
 */
exports.login = async (req, res) => {
  try {
    let { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    email = email.toLowerCase().trim();

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: 'Invalid credentials',
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid credentials',
      });
    }

    // Generate JWT
    const token = await generateJwt.generateToken({
      id: user._id,
      role: user.role,
    });

    // Remove password
    const userObj = user.toObject();
    delete userObj.password;

    return res.json({
      message: 'Login successful',
      user: userObj,
      token,
    });
  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({
      message: 'Login failed',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
};