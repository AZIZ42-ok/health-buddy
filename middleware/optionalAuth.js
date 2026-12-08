import jwt from "jsonwebtoken";
import process from "node:process";

const optionalAuth = (req, res, next) => {
  const authorization = req.get("authorization");

  if (!authorization || !authorization.startsWith("Bearer ")) {
    req.userId = null;
    return next();
  }

  const token = authorization.slice(7);

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (!payload.id || (payload.purpose && payload.purpose !== "access")) {
      return res.status(401).json({
        success: false,
        message: "A valid access token is required.",
      });
    }

    req.userId = payload.id;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Your authentication session is invalid or expired.",
    });
  }
};

export default optionalAuth;