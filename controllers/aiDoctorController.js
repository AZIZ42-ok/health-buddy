import { getHealthGuidance } from "../utils/aiDoctorService.js";
import {
  getOfflineHealthGuidance,
  isEmergencyQuestion,
} from "../utils/offlineHealthService.js";

// Temporary guest question tracking.
const guestUsage = new Map();

const GUEST_QUESTION_LIMIT = 5;

const supportedCountries = [
  "Cameroon",
  "Nigeria",
  "Ghana",
  "Kenya",
  "South Africa",
  "United States",
  "United Kingdom",
  "France",
  "Canada",
  "India",
];

export const askAIDoctor = async (req, res) => {
  let guestKey = null;
  let reservedQuestion = false;

  try {
    const messages = req.body?.messages;

    const requestedCountry = req.body?.country || "Cameroon";

const country = supportedCountries.includes(requestedCountry)
  ? requestedCountry
  : "Cameroon";

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "A conversation is required.",
      });
    }

    if (messages.length > 12) {
      return res.status(400).json({
        success: false,
        message: "Too many messages in one request.",
      });
    }

    const validMessages = messages.every((message) => {
      if (
        !message ||
        typeof message !== "object" ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        message.content.trim().length === 0
      ) {
        return false;
      }

      if (message.role === "user" && message.content.length > 2000) {
        return false;
      }

      if (message.role === "assistant" && message.content.length > 15000) {
        return false;
      }

      return true;
    });

    if (!validMessages) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation messages.",
      });
    }

    const conversation = messages.map((message) => ({
      role: message.role,
      content: message.content.trim(),
    }));

    const latestMessage = conversation[conversation.length - 1];

    if (latestMessage.role !== "user") {
      return res.status(400).json({
        success: false,
        message: "The latest message must be from the user.",
      });
    }

    // Emergency questions receive immediate local guidance.
    // They do not consume guest questions or require internet.
    if (isEmergencyQuestion(latestMessage.content)) {
      return res.status(200).json({
        success: true,
        answer: getOfflineHealthGuidance(conversation),
        source: "offline",
        isGuest: !req.userId,
        guestQuestionsRemaining: req.userId
          ? null
          : Math.max(
              0,
              GUEST_QUESTION_LIMIT -
                (guestUsage.get(req.ip || req.socket.remoteAddress) || 0)
            ),
      });
    }

    // Apply the guest question limit to non-emergency questions.
    if (!req.userId) {
      guestKey = req.ip || req.socket.remoteAddress;

      const currentUsage = guestUsage.get(guestKey) || 0;

      if (currentUsage >= GUEST_QUESTION_LIMIT) {
        return res.status(403).json({
          success: false,
          code: "GUEST_LIMIT_REACHED",
          message:
            "You have used your 5 free questions. Create an account or log in to continue using Health Buddy.",
        });
      }

      guestUsage.set(guestKey, currentUsage + 1);
      reservedQuestion = true;
    }

    let answer;
    let answerSource;

    // Try online Groq AI first for non-emergency questions.
    try {
      answer = await getHealthGuidance(conversation, country);
      answerSource = "online";
    } catch (onlineError) {
      console.warn(
        "Online AI unavailable. Trying offline knowledge base:",
        onlineError.message
      );

      answer = getOfflineHealthGuidance(conversation);

      if (answer) {
        answerSource = "offline";
      } else {
        throw new Error(
          "This question is not available in the offline knowledge base. Please connect to the internet and try again.",
          { cause: onlineError }
        );
      }
    }

    return res.status(200).json({
      success: true,
      answer,
      source: answerSource,
      isGuest: !req.userId,
      guestQuestionsRemaining: req.userId
        ? null
        : Math.max(
            0,
            GUEST_QUESTION_LIMIT - (guestUsage.get(guestKey) || 0)
          ),
    });
  } catch (error) {
    // Restore guest question if the request fails.
    if (reservedQuestion && guestKey) {
      const currentUsage = guestUsage.get(guestKey) || 0;

      guestUsage.set(
        guestKey,
        Math.max(0, currentUsage - 1)
      );
    }

    console.error("AI Doctor error:", error);

    return res.status(503).json({
      success: false,
      message:
        error.message.includes("offline knowledge base")
          ? error.message
          : "Health Buddy is temporarily unavailable. Please try again.",
    });
  }
};