const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protects a route: the request must carry a valid JWT in the header
//   Authorization: Bearer <token>
// On success, req.user is the logged-in user (without the password).
async function protect(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      return res.status(401).json({ message: "User for this token no longer exists" });
    }
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token is invalid or expired" });
  }
}

module.exports = { protect };
