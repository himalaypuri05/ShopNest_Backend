const User = require("../model/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const sendEmail = require("../utils/sendEmail"); // adjust path if needed

const generateToken = id => {
  return jwt.sign({ id }, process.env.JWT_SECRET || process.env.JWt_SECRET, { expiresIn: "7d" });
};

//  Register a new user
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = (email || "").trim().toLowerCase();
  const trimmedName = (name || "").trim();

  try {
    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const isAdmin = normalizedEmail === "admin@shopnest.com" || normalizedEmail === "himalaypuri05@gmail.com";
    const user = await User.create({ name: trimmedName, email: normalizedEmail, password: hashedPassword, role: isAdmin ? "admin" : "user" });
    if (user) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      const message = `
        Welcome to ShopNest, ${trimmedName}! Thank you for registering with us. We are excited to have you as part of community. To complete your registration, please use the following One-Time Password (OTP) : 
        Your OTP for ShopNest registration is : ${otp}`;

      await sendEmail(normalizedEmail, "Welcome to ShopNest - Your OTP for Registration", message);
      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(500).json({ message: "Invalid user data" });
    }
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Login user
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = (email || "").trim().toLowerCase();

  try {
    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUsers,
  getMe,
};
