
import User from "../models/user.model.js";
import generateToken from "../utils/generateToken.js";

// REGISTER USER
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    // Validate password
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      });
    }

    // Validate role
    const userRole = role || "user";

    if (!["user", "admin"].includes(userRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Allowed roles: user, admin"
      });
    }

    // Protect admin registration
    // if (userRole === "admin") {
    //   if (
    //     !process.env.ADMIN_REGISTRATION_KEY ||
    //     adminRegistrationKey !== process.env.ADMIN_REGISTRATION_KEY
    //   ) {
    //     return res.status(403).json({
    //       success: false,
    //       message: "Invalid admin registration key"
    //     });
    //   }
    // }

    // Check existing user
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: userRole
    });

    // Generate JWT
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    // Handle duplicate email race condition
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    next(error);
  }
};


// LOGIN USER
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(401).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Find user and include password
    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select("+password");

    // Check user and password
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Generate JWT
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    next(error);
  }
};
