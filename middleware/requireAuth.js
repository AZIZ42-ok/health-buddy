import jwt from "jsonwebtoken";
import process from "node:process";

const requireAuth = (req, res, next) => {
  const authorization = req.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (!token) {
    return res.status(401).json({ message: "Authentication is required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.id || (payload.purpose && payload.purpose !== "access")) {
      return res.status(401).json({ message: "A valid access token is required" });
    }

    req.userId = payload.id;
    return next();
  } catch {
    return res.status(401).json({ message: "Authentication token is invalid or expired" });
  }
};

export default requireAuth;
