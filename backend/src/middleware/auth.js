import jwt from "jsonwebtoken";
import * as UserModule from "../models/User.js";

const User = UserModule.default || UserModule.User;

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // re-check current role/existence on every request so a demoted or
    // deleted account can't keep using admin access from an old token
    const user = await User.findById(decoded.id).select("_id role");
    if (!user) return res.status(401).json({ message: "Account no longer exists" });

    req.user = { id: String(user._id), role: user.role };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }
  next();
}

// both export styles (so import never breaks)
export { protect, adminOnly };
export default { protect, adminOnly };