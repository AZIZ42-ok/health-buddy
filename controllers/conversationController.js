import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";

const validateMessages = (messages) => {
  if (!Array.isArray(messages) || messages.length > 500) {
    return false;
  }

  return messages.every(
    (message) =>
      message &&
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.trim().length > 0 &&
      message.content.length <= 15000
  );
};

// GET all conversations belonging to the logged-in user
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      user: req.userId,
    }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      conversations,
    });
  } catch (error) {
    console.error("Get conversations error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load conversations.",
    });
  }
};

// CREATE a conversation
export const createConversation = async (req, res) => {
  try {
    const { title, messages } = req.body;

    if (!validateMessages(messages || [])) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation messages.",
      });
    }

    const conversation = await Conversation.create({
      user: req.userId,
      title:
        typeof title === "string" && title.trim()
          ? title.trim().slice(0, 100)
          : "New conversation",
      messages: messages || [],
    });

    return res.status(201).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("Create conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create conversation.",
    });
  }
};

// UPDATE an existing conversation
export const updateConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, messages } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    if (!validateMessages(messages)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation messages.",
      });
    }

    const conversation = await Conversation.findOneAndUpdate(
      {
        _id: id,
        user: req.userId,
      },
      {
        title:
          typeof title === "string" && title.trim()
            ? title.trim().slice(0, 100)
            : "New conversation",
        messages,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("Update conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update conversation.",
    });
  }
};

// APPEND new messages to an existing conversation
export const appendConversationMessages = async (req, res) => {
  try {
    const { id } = req.params;
    const { messages, title } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    if (
      !Array.isArray(messages) ||
      messages.length !== 2 ||
      !validateMessages(messages)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid messages. Two valid messages are required.",
      });
    }

    if (
      messages[0].role !== "user" ||
      messages[1].role !== "assistant"
    ) {
      return res.status(400).json({
        success: false,
        message: "Messages must contain a user message followed by an assistant response.",
      });
    }

    const update = {
      $push: {
        messages: {
          $each: messages,
        },
      },
    };

    if (typeof title === "string" && title.trim()) {
      update.$set = {
        title: title.trim().slice(0, 100),
      };
    }

    const conversation = await Conversation.findOneAndUpdate(
      {
        _id: id,
        user: req.userId,
      },
      update,
      {
        new: true,
        runValidators: true,
      }
    ).select("_id title updatedAt");

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("Append conversation messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save new messages.",
    });
  }
};

// DELETE a conversation
export const deleteConversation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID.",
      });
    }

    const conversation = await Conversation.findOneAndDelete({
      _id: id,
      user: req.userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully.",
    });
  } catch (error) {
    console.error("Delete conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete conversation.",
    });
  }
};