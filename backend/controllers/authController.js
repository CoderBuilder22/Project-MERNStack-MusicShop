const User = require("../models/User");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");


const loginUser = async (req, res) => {
  const { email, MotDePasse } = req.body;

  if (!email || !MotDePasse) {
    return res.status(400).json({
      status: 400,
      success: false,
      message: "Email and password are required",
      errors: {
        email: !email ? "Email is required" : undefined,
        password: !MotDePasse ? "Password is required" : undefined
      }
    });
  }

  try {
    const user = await User.findOne({ 
      Email: { $regex: new RegExp(`^${email.trim()}$`, 'i') }
    });

    if (!user) {
      return res.status(404).json({
        status: 404,
        success: false,
        message: "No account found with this email",
        error: "USER_NOT_FOUND"
      });
    }

   
    const isMatch = await bcrypt.compare(MotDePasse, user.MotDePasse);
    if (!isMatch) {
      return res.status(401).json({
        status: 401,
        success: false,
        message: "Incorrect password",
        error: "INVALID_CREDENTIALS"
      });
    }

    
    const userData = {
      _id: user._id,
      Nom: user.Nom,
      Prenom: user.Prenom,
      Email: user.Email,
      role: user.role,
      Adresse: user.Adresse,
      Telephone: user.Telephone
    };

    return res.status(200).json({
      status: 200,
      success: true,
      message: "Login successful",
      user: userData,
      role: user.role
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      status: 500,
      success: false,
      message: "Internal server error",
      error: "SERVER_ERROR",
      details: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
};

const registerUser = async (req, res) => {
  const {
    Nom = "",
    Prenom = "",
    Email = "",
    MotDePasse = "",
    Adresse = "",
    Telephone = "",
  } = req.body;

  try {
    const requiredFields = {
      Nom: "Last name is required",
      Prenom: "First name is required",
      Email: "Email is required",
      MotDePasse: "Password is required",
      Adresse: "Address is required",
      Telephone: "Phone number is required",
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([field]) => !req.body[field] || req.body[field].trim() === "")
      .map(([field]) => field);

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: "Missing required fields",
        missingFields: missingFields.reduce((acc, field) => {
          acc[field] = requiredFields[field];
          return acc;
        }, {}),
      });
    }

    const normalizedEmail = Email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Invalid email format",
        field: "Email",
      });
    }

    const existingUser = await User.findOne({ Email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
        field: "Email",
      });
    }

    const telephoneRegex = /^[0-9]{8}$/;
    if (!telephoneRegex.test(Telephone.trim())) {
      return res.status(400).json({
        message: "Phone number must be 8 digits",
        field: "Telephone",
      });
    }

    
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(MotDePasse)) {
      return res.status(400).json({
        message:
          "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character",
        field: "MotDePasse",
      });
    }

    const hashedPassword = await bcrypt.hash(MotDePasse, 12);

   
    const user = await User.create({
      Nom: Nom.trim(),
      Prenom: Prenom.trim(),
      Email: normalizedEmail,
      MotDePasse: hashedPassword,
      Adresse: Adresse.trim(),
      Telephone: Telephone.trim(),
    });

    const userResponse = user.toObject();
    delete userResponse.MotDePasse;

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user: userResponse,
    });
  } catch (error) {
    console.error("Registration error:", error);


    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        message: "Validation error",
        errors: errors,
      });
    }

   
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Email already exists",
        field: "Email",
      });
    }

    res.status(500).json({
      message: "Error creating user",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
const logoutUser = async (req, res) => {
  try {
    res.status(200).json({ 
      success: true,
      message: "Logout successful" 
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during logout"
    });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const { userId } = req.body;
    
    const user = await User.findById(userId).select('-MotDePasse');
    
    if (!user) {
      return res.status(404).json({
        status: 404,
        success: false,
        message: "User not found",
        error: "USER_NOT_FOUND"
      });
    }

    return res.status(200).json({
      status: 200,
      success: true,
      user: user
    });

  } catch (error) {
    console.error("Get current user error:", error);
    return res.status(500).json({
      status: 500,
      success: false,
      message: "Internal server error",
      error: error.message // Include actual error message
    });
  }
};


const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-MotDePasse");
    res.status(200).json(users);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      message: "Erreur serveur",
      error: error.message,
    });
  }
};

const passwordReset = async (req, res) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    // Find the user by email
    const user = await User.findOne({ Email: email });
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Create password reset link with user ID
    const resetLink = `${process.env.FRONTEND_URL}update-password/${user._id}`;

    // Send reset email using nodemailer
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Music Shop : Password Reset Request",
      text: `Music Shop Password Reset : To reset your password, click this link: ${resetLink}`,
      html: `<h3>Music Shop Password Reset :</h3><p>To reset your password, click this link: <a href="${resetLink}">Reset Password</a></p>`, // Optional: Add HTML version
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: "Password reset link sent to your email." });
  } catch (error) {
    console.error("Error in passwordReset:", error); // Log the full error
    res.status(500).json({ message: "Error sending reset link. Try again." });
  }
};

const updatePassword = async (req, res) => {
  const { userId, newPassword } = req.body;

  try {
    // Find the user by ID
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Hash the new password and update it
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.MotDePasse = hashedPassword;
    await user.save();

    res.json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Error in updatePassword:", error); // Log the error
    res.status(500).json({ message: error.message });
  }
};

module.exports = { loginUser, registerUser, logoutUser, getUsers, getCurrentUser , passwordReset, updatePassword };
