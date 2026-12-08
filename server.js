import aiDoctorRoutes from "./routes/aiDoctorRoutes.js";
import "dotenv/config";
import conversationRoutes from "./routes/conversationRoutes.js";
import cors from "cors";
import express from "express";
import dns from "node:dns";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import mongoose from "mongoose";
import { dirname, resolve } from "node:path";
import authRoutes from "./routes/authRoutes.js";

// Configure DNS for MongoDB Atlas
dns.setServers(["8.8.8.8"]);

const app = express();
const port = Number(process.env.PORT || 5000);

const mongoUri = process.env.MONGO_URI;
const secretPath = resolve("data", ".jwt-secret");

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("PORT must be a number between 1 and 65535.");
  process.exit(1);
}

if (!mongoUri) {
  console.error("MONGO_URI is missing from your .env file.");
  process.exit(1);
}

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Health Buddy API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/ai-doctor", aiDoctorRoutes);
app.use("/api/conversations", conversationRoutes);

// Configure JWT secret
const configureJwtSecret = async () => {
  if (process.env.JWT_SECRET) return;

  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set in production.");
  }

  await mkdir(dirname(secretPath), { recursive: true });

  try {
    process.env.JWT_SECRET = await readFile(secretPath, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;

    process.env.JWT_SECRET = randomBytes(48).toString("base64url");

    await writeFile(secretPath, process.env.JWT_SECRET, {
      flag: "wx",
      mode: 0o600,
    });

    console.log("Generated a local development JWT secret.");
  }
};

let httpServer;
let shutdownPromise;

// Connect to MongoDB Atlas
try {
  await configureJwtSecret();

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 15000,
  });

  console.log("MongoDB connected successfully");

  // Start backend
  httpServer = app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
  });

} catch (error) {
  console.error(
    "Backend startup failed:",
    error.message
  );

  await mongoose.disconnect().catch(() => {});
  process.exit(1);
}

// Graceful shutdown
export const shutdown = () => {
  if (shutdownPromise) return shutdownPromise;

  shutdownPromise = (async () => {
    if (httpServer) {
      await new Promise((resolveClose, rejectClose) => {
        httpServer.close((error) => {
          if (error) rejectClose(error);
          else resolveClose();
        });
      });
    }

    await mongoose.disconnect();

    console.log("MongoDB disconnected.");
  })();

  return shutdownPromise;
};

process.once("SIGINT", () => {
  shutdown()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Backend shutdown failed:", error.message);
      process.exit(1);
    });
});

process.once("SIGTERM", () => {
  shutdown()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Backend shutdown failed:", error.message);
      process.exit(1);
    });
});