const User = require("../models/User");

module.exports = function requireRole(role) {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(401).json({ message: "User not found" });
      if (user.role !== role)
        return res.status(403).json({ message: "You are not allowed to do this" });
      next();
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Server error" });
    }
  };
};