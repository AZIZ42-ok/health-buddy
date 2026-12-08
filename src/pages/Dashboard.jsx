import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  SquarePen,
  Search,
  X,
  MessageSquare,
  Trash2,
  Settings,
  Info,
  LogOut,
  Menu,
  Paperclip,
  ArrowUp,
  Square,
  LockKeyhole,
} from "lucide-react";

import { clearAuth, getAuthItem } from "../auth";
import api from "../api";
import {
  readConversationCache,
  writeConversationCache,
} from "../conversationCache";
import { getOfflineHealthGuidance } from "../../utils/offlineHealthService.js";
import "./Dashboard.css";

const GUEST_LIMIT = 5;
const REQUEST_TIMEOUT = 60000;

function createChat() {
  return {
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: "New conversation",
    messages: [],
    updatedAt: new Date().toISOString(),
  };
}

function normalizeChat(chat) {
  return {
    id: chat._id || chat.id,
    title: chat.title || "New conversation",
    messages: chat.messages || [],
    updatedAt: chat.updatedAt || new Date().toISOString(),
  };
}

function getSelectedCountry() {
  try {
    const settings = JSON.parse(
      localStorage.getItem("healthyBuddySettings") || "{}"
    );
    return typeof settings.country === "string"
      ? settings.country
      : "Cameroon";
  } catch {
    return "Cameroon";
  }
}

function Dashboard() {
  const navigate = useNavigate();

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);
  const activeRequestRef = useRef(null);
  const syncInProgressRef = useRef(false);
  const syncRetryTimeoutRef = useRef(null);
  const cacheWriteRef = useRef(Promise.resolve());

  const token = getAuthItem("token");
  const isGuest = !token;
  const email = isGuest
    ? null
    : getAuthItem("email")?.trim().toLowerCase();

  const name = isGuest
    ? "Guest"
    : getAuthItem("name")?.trim() || "there";

  const firstName = name.split(/\s+/)[0];

  const [chats, setChats] = useState(() => [createChat()]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [pendingDeleteIds, setPendingDeleteIds] = useState([]);
  const [syncRetryCount, setSyncRetryCount] = useState(0);
  const [cacheLoaded, setCacheLoaded] = useState(isGuest);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const chatsRef = useRef(chats);
  const pendingDeleteIdsRef = useRef(pendingDeleteIds);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [usedOfflineGuide, setUsedOfflineGuide] = useState(false);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(!isGuest);

  const [guestQuestionsRemaining, setGuestQuestionsRemaining] =
    useState(GUEST_LIMIT);

  const [guestLimitReached, setGuestLimitReached] = useState(false);

  const activeChat =
    chats.find((chat) => chat.id === activeChatId) || chats[0];

  // Load the local cache first, then reconcile it with the server.
  useEffect(() => {
    if (isGuest) {
      return;
    }

    let cancelled = false;

    const loadConversations = async () => {
      setHistoryLoading(true);
      setCacheLoaded(false);

      let cachedConversations = { chats: [], deletedIds: [] };

      try {
        cachedConversations = await readConversationCache(email);
      } catch (cacheError) {
        console.error(
          "Reading offline conversations failed:",
          cacheError.message
        );
        setError("Unable to read saved conversations from this device.");
      }

      if (cancelled) return;

      setPendingDeleteIds(cachedConversations.deletedIds);

      if (cachedConversations.chats.length > 0) {
        setChats(cachedConversations.chats);
        setActiveChatId(cachedConversations.chats[0].id);
      } else {
        const newChat = createChat();
        setChats([newChat]);
        setActiveChatId(newChat.id);
      }

      if (!navigator.onLine) {
        setHistoryLoading(false);
        setCacheLoaded(true);
        return;
      }

      try {
        const response = await api.get("/conversations", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (cancelled) return;

        const savedChats = (
          response.data.conversations || []
        ).map(normalizeChat);
        const deletedIds = new Set(cachedConversations.deletedIds);
        const pendingChats = cachedConversations.chats.filter(
          (chat) => chat.pendingSync || chat.id.startsWith("draft-")
        );
        const pendingIds = new Set(pendingChats.map((chat) => chat.id));
        const mergedChats = [
          ...pendingChats.filter((chat) => !deletedIds.has(chat.id)),
          ...savedChats.filter(
            (chat) =>
              !deletedIds.has(chat.id) && !pendingIds.has(chat.id)
          ),
        ];

        if (mergedChats.length > 0) {
          setChats(mergedChats);
          setActiveChatId(mergedChats[0].id);
        } else {
          const newChat = createChat();

          setChats([newChat]);
          setActiveChatId(newChat.id);
        }
      } catch (err) {
        if (cancelled) return;

        console.error(
          "Loading conversations failed:",
          err.response?.status || err.message
        );

        if (err.response?.status === 401) {
          clearAuth();
          navigate("/", { replace: true });
          return;
        }

        if (cachedConversations.chats.length === 0) {
          setError(
            "Unable to load saved conversations. Check your connection and try again."
          );
        } else {
          setError("Showing saved conversations from this device.");
        }
      } finally {
        if (!cancelled) {
          setHistoryLoading(false);
          setCacheLoaded(true);
        }
      }
    };

    loadConversations();

    return () => {
      cancelled = true;
    };
  }, [token, isGuest, email, navigate]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  useEffect(() => {
    pendingDeleteIdsRef.current = pendingDeleteIds;
  }, [pendingDeleteIds]);

  useEffect(() => {
    if (isGuest || !email || !cacheLoaded) return;

    cacheWriteRef.current = cacheWriteRef.current
      .then(() =>
        writeConversationCache(email, chats, pendingDeleteIds)
      )
      .catch((cacheError) => {
        console.error(
          "Saving offline conversations failed:",
          cacheError.message
        );
        setError("Unable to save conversations for offline use.");
      });
  }, [chats, pendingDeleteIds, cacheLoaded, email, isGuest]);

  const pendingSyncCount =
    chats.filter((chat) => chat.pendingSync).length +
    pendingDeleteIds.length;

  useEffect(() => {
    if (
      isGuest ||
      !email ||
      !cacheLoaded ||
      !isOnline ||
      pendingSyncCount === 0 ||
      syncInProgressRef.current
    ) {
      return;
    }

    syncInProgressRef.current = true;
    window.clearTimeout(syncRetryTimeoutRef.current);
    syncRetryTimeoutRef.current = null;

    const synchronizeConversations = async () => {
      const processedChatIds = new Set();

      try {
        while (navigator.onLine) {
          const deletedId = pendingDeleteIdsRef.current[0];

          if (deletedId) {
            try {
              await api.delete(`/conversations/${deletedId}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
            } catch (deleteError) {
              if (deleteError.response?.status !== 404) {
                throw deleteError;
              }
            }

            setPendingDeleteIds((currentIds) =>
              currentIds.filter((id) => id !== deletedId)
            );
            continue;
          }

          const chat = chatsRef.current.find(
            (item) =>
              item.pendingSync && !processedChatIds.has(item.id)
          );

          if (!chat) break;

          const headers = { Authorization: `Bearer ${token}` };
          const response = chat.id.startsWith("draft-")
            ? await api.post(
                "/conversations",
                {
                  title: chat.title,
                  messages: chat.messages,
                  clientId: chat.id,
                },
                { headers }
              )
            : await api.put(
                `/conversations/${chat.id}`,
                { title: chat.title, messages: chat.messages },
                { headers }
              );
          const savedConversation = response.data.conversation;
          const savedId = savedConversation._id || chat.id;

          processedChatIds.add(chat.id);
          processedChatIds.add(savedId);
          setChats((currentChats) =>
            currentChats.map((currentChat) =>
              currentChat.id === chat.id
                ? {
                    ...currentChat,
                    id: savedId,
                    title: savedConversation.title || currentChat.title,
                    updatedAt:
                      savedConversation.updatedAt ||
                      currentChat.updatedAt,
                    pendingSync:
                      currentChat.updatedAt !== chat.updatedAt,
                  }
                : currentChat
            )
          );
          setActiveChatId((currentId) =>
            currentId === chat.id ? savedId : currentId
          );
        }

        window.clearTimeout(syncRetryTimeoutRef.current);
        syncRetryTimeoutRef.current = null;
      } catch (syncError) {
        console.error(
          "Synchronizing conversations failed:",
          syncError.response?.status || syncError.message
        );
        setError(
          syncError.response?.data?.message ||
            "Some conversations are saved on this device and will sync when the connection is available."
        );

        const canRetry =
          !syncError.response ||
          syncError.response.status >= 500 ||
          syncError.response.status === 429;

        if (canRetry && !syncRetryTimeoutRef.current) {
          syncRetryTimeoutRef.current = window.setTimeout(() => {
            syncRetryTimeoutRef.current = null;

            if (navigator.onLine) {
              setSyncRetryCount((count) => count + 1);
            }
          }, 15000);
        }
      } finally {
        syncInProgressRef.current = false;
      }
    };

    synchronizeConversations();
  }, [
    isOnline,
    isGuest,
    email,
    cacheLoaded,
    pendingSyncCount,
    pendingDeleteIds,
    token,
    syncRetryCount,
  ]);

  // Scroll to the latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [activeChat?.messages, loading]);

  // Automatically resize the message input.
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";

      textareaRef.current.style.height =
        `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [message]);

  // Cancel requests when leaving the dashboard.
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      window.clearTimeout(syncRetryTimeoutRef.current);
    };
  }, []);

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    activeRequestRef.current = null;
    setLoading(false);
  };

  // Create a new conversation.
  const createNewChat = () => {
    stopGeneration();

    const newChat = createChat();

    if (isGuest) {
      setChats([newChat]);
    } else {
      setChats((previous) => [newChat, ...previous]);
    }

    setActiveChatId(newChat.id);
    setMessage("");
    setError("");
    setAttachment(null);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    stopGeneration();
    clearAuth();
    navigate("/landing", { replace: true });
  };

  // Open an existing conversation.
  const selectChat = (id) => {
    stopGeneration();

    setActiveChatId(id);
    setError("");
    setAttachment(null);
    setSidebarOpen(false);
  };

  // Delete a conversation.
  const deleteChat = async (chat) => {
    const confirmed = window.confirm(
      `Delete "${chat.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      let queueDelete = false;

      if (!chat.id.startsWith("draft-")) {
        if (!navigator.onLine) {
          queueDelete = true;
        } else {
          try {
            await api.delete(`/conversations/${chat.id}`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });
          } catch (deleteError) {
            if (deleteError.response) {
              throw deleteError;
            }

            queueDelete = true;
          }
        }
      }

      if (queueDelete) {
        setPendingDeleteIds((currentIds) =>
          currentIds.includes(chat.id)
            ? currentIds
            : [...currentIds, chat.id]
        );
      }

      const remainingChats = chats.filter(
        (item) => item.id !== chat.id
      );

      if (remainingChats.length === 0) {
        const newChat = createChat();

        setChats([newChat]);
        setActiveChatId(newChat.id);
      } else {
        setChats(remainingChats);

        if (activeChatId === chat.id) {
          setActiveChatId(remainingChats[0].id);
        }
      }

      setError("");
    } catch (err) {
      console.error(
        "Delete conversation failed:",
        err.response?.status || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to delete this conversation. Please try again."
      );
    }
  };

  // Handle file selection.
  const handleAttachment = (event) => {
    if (isGuest) {
      navigate("/signup");
      return;
    }

    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError("Please choose a file smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setAttachment(file);
    setError("");
    event.target.value = "";
  };

  // Send a message to the AI Doctor.
  const sendMessage = async (text = message) => {
    const content = text.trim();

    if (!content || loading || historyLoading) return;

    const currentChat = activeChat || createChat();
    const requestId = Date.now().toString();

    const controller = new AbortController();

    abortControllerRef.current = controller;
    activeRequestRef.current = requestId;

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, REQUEST_TIMEOUT);

    const updatedMessages = [
      ...currentChat.messages,
      {
        role: "user",
        content,
      },
    ];

    const updatedChat = {
      ...currentChat,
      title:
        currentChat.messages.length === 0
          ? content.slice(0, 40)
          : currentChat.title,
      messages: updatedMessages,
      updatedAt: new Date().toISOString(),
    };

    setChats((previous) => [
      updatedChat,
      ...previous.filter((chat) => chat.id !== updatedChat.id),
    ]);

    setActiveChatId(updatedChat.id);
    setMessage("");
    setError("");
    setAttachment(null);
    setLoading(true);

    try {
      const conversation = updatedMessages.slice(-12);
      const requestData = {
        messages: conversation,
        country: getSelectedCountry(),
      };
      let response;

      if (!navigator.onLine) {
        const answer = getOfflineHealthGuidance(conversation);

        if (!answer) {
          throw new Error(
            "This question is not in the offline health guide. Reconnect to get more guidance."
          );
        }

        response = { data: { answer, source: "offline" } };
      } else {
        try {
          response = await api.post("/ai-doctor/ask", requestData, {
            signal: controller.signal,
            headers: token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {},
          });
        } catch (requestError) {
          const canUseOfflineGuide =
            !requestError.response || requestError.response.status >= 500;
          const answer = canUseOfflineGuide
            ? getOfflineHealthGuidance(conversation)
            : null;

          if (!answer) {
            throw requestError;
          }

          response = { data: { answer, source: "offline" } };
        }
      }

      if (activeRequestRef.current !== requestId) return;

      setUsedOfflineGuide(response.data.source === "offline");

      const assistantMessage = {
        role: "assistant",
        content: response.data.answer,
      };

      const completedChat = {
        ...updatedChat,
        messages: [...updatedMessages, assistantMessage],
        updatedAt: new Date().toISOString(),
        pendingSync: !isGuest,
      };

      setChats((previous) =>
        previous.map((chat) =>
          chat.id === updatedChat.id ? completedChat : chat
        )
      );

      // Update guest question count.
      if (isGuest) {
        if (
          typeof response.data.guestQuestionsRemaining === "number"
        ) {
          setGuestQuestionsRemaining(
            response.data.guestQuestionsRemaining
          );

          setGuestLimitReached(
            response.data.guestQuestionsRemaining === 0
          );
        }
      }
    } catch (err) {
      if (
        controller.signal.aborted &&
        activeRequestRef.current !== requestId
      ) {
        return;
      }

      if (controller.signal.aborted || err.code === "ERR_CANCELED") {
        setError("The request took too long. Please try again.");
        return;
      }

      console.error(
        "Health guidance request failed:",
        err.response?.status || err.message
      );

      if (err.response?.data?.code === "GUEST_LIMIT_REACHED") {
        setGuestQuestionsRemaining(0);
        setGuestLimitReached(true);

        setError(
          "You've used your 5 free questions. Create an account or log in to continue."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to get a response. Please try again."
        );
      }
    } finally {
      clearTimeout(timeoutId);

      if (activeRequestRef.current === requestId) {
        activeRequestRef.current = null;
        abortControllerRef.current = null;
        setLoading(false);
      }
    }
  };

  const filteredChats = chats.filter((chat) =>
    chat.title.toLowerCase().includes(search.toLowerCase())
  );
  const assistantStatus = !isOnline
    ? "Offline guidance"
    : usedOfflineGuide
      ? "Local health guide"
      : pendingSyncCount > 0
        ? `${pendingSyncCount} change${
            pendingSyncCount === 1 ? "" : "s"
          } waiting to sync`
        : "Health assistant";

  return (
    <div className="hb-app">

      {sidebarOpen && (
        <div
          className="hb-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`hb-sidebar ${
          sidebarOpen ? "hb-sidebar-open" : ""
        }`}
      >

        <div className="hb-sidebar-top">

          <Link to="/dashboard" className="hb-brand">
            <span className="hb-brand-icon">
              <HeartPulse size={22} strokeWidth={2.3} />
            </span>

            <span>
              Health <strong>Buddy</strong>
            </span>
          </Link>

          <button
            className="hb-close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>

          <button className="hb-new-chat" onClick={createNewChat}>
            <SquarePen size={18} />
            New chat
          </button>

          {!isGuest && (
            <div className="hb-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search conversations"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          )}

        </div>

        <div className="hb-history">

          {isGuest ? (
            <div style={{ padding: "15px", fontSize: "13px" }}>
              <strong>Guest mode</strong>

              <p style={{ marginTop: "8px" }}>
                Your conversations are temporary and won't be saved.
              </p>
            </div>
          ) : (
            <>
              <p className="hb-sidebar-heading">YOUR CHATS</p>

              {historyLoading ? (
                <p className="hb-empty-history">
                  Loading your conversations...
                </p>
              ) : filteredChats.length === 0 ? (
                <p className="hb-empty-history">
                  No conversations found.
                </p>
              ) : (
                filteredChats.map((chat) => (
                  <div
                    key={chat.id}
                    className={`hb-history-item ${
                      activeChatId === chat.id ? "active" : ""
                    }`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      paddingRight: "8px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => selectChat(chat.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        flex: 1,
                        minWidth: 0,
                        border: "none",
                        background: "transparent",
                        color: "inherit",
                        textAlign: "left",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <MessageSquare size={16} />

                      <span className="hb-history-title">
                        {chat.title}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="hb-delete-chat"
                      title="Delete conversation"
                      aria-label={`Delete ${chat.title}`}
                      onClick={() => deleteChat(chat)}
                      style={{
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        padding: "5px",
                        marginLeft: "5px",
                        color: "inherit",
                        flexShrink: 0,
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </>
          )}

        </div>

        <div className="hb-sidebar-bottom">

          {isGuest ? (
            <>
              <Link to="/signup" className="hb-sidebar-link">
                Create an account
              </Link>

              <Link to="/login" className="hb-sidebar-link">
                Log in
              </Link>
            </>
          ) : (
            <>
              <Link to="/settings" className="hb-sidebar-link">
                <Settings size={17} />
                Settings
              </Link>

              <Link to="/about" className="hb-sidebar-link">
                <Info size={17} />
                About Health Buddy
              </Link>
            </>
          )}

          <div className="hb-user-profile">

            <div className="hb-user-avatar">
              {name.charAt(0).toUpperCase()}
            </div>

            <div className="hb-user-details">
              <strong>{name}</strong>

              <span>
                {isGuest ? "Guest account" : "Personal account"}
              </span>
            </div>
 
            {!isGuest && (
              <button
                className="hb-logout"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
              >
                <LogOut size={19} />
              </button>
            )}

          </div>

        </div>

      </aside>

      <main className="hb-main">

        <header className="hb-topbar">

          <button
            className="hb-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={22} />
          </button>

          <div className="hb-desktop-title">
            Health Buddy
          </div>

          <div className="hb-mobile-brand">
            <HeartPulse size={20} />
            Health <strong>Buddy</strong>
          </div>

          <div className="hb-topbar-right">
            <span
              className={`hb-online-dot ${
                isOnline ? "" : "hb-offline-dot"
              }`}
            />
            <span>{assistantStatus}</span>
          </div>

        </header>

        <section className="hb-chat-area">

          {isGuest && (
            <div
              style={{
                margin: "12px auto",
                padding: "12px 18px",
                maxWidth: "830px",
                width: "90%",
                background: "#eaf7ed",
                border: "1px solid #ccebd3",
                borderRadius: "10px",
                color: "#155c2c",
                fontSize: "13px",
              }}
            >
              <strong>Guest access</strong>

              <span style={{ marginLeft: "8px" }}>
                {guestQuestionsRemaining} of {GUEST_LIMIT} free questions
                remaining.
              </span>

              <Link
                to="/signup"
                style={{
                  marginLeft: "12px",
                  color: "#16803d",
                  fontWeight: "700",
                }}
              >
                Unlock full access
              </Link>
            </div>
          )}

          <div className="hb-messages">

            {historyLoading ? (
              <div className="hb-welcome">
                <h1>Loading your conversations...</h1>
              </div>
            ) : activeChat?.messages.length === 0 ? (

              <div className="hb-welcome">

                <div className="hb-welcome-icon">
                  <HeartPulse size={34} />
                </div>

                <h1>
                  Hello, {firstName}.
                </h1>

                <p>
                  How can I help you today?
                </p>

              </div>

            ) : (

              <div className="hb-conversation">

                {activeChat?.messages.map((item, index) => (

                  <div
                    key={index}
                    className={`hb-message-row ${
                      item.role === "user"
                        ? "hb-user-row"
                        : "hb-ai-row"
                    }`}
                  >

                    {item.role === "assistant" && (
                      <div className="hb-message-avatar">
                        <HeartPulse size={19} />
                      </div>
                    )}

                    <div className="hb-message-content">

                      {item.role === "assistant" && (
                        <span className="hb-message-author">
                          Health Buddy
                        </span>
                      )}

                      <div
                        className={`hb-message-bubble ${
                          item.role === "assistant"
                            ? "hb-markdown-content"
                            : ""
                        }`}
                      >
                        {item.role === "assistant" ? (
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              table: ({ children }) => (
                                <div className="hb-table-wrapper">
                                  <table className="hb-response-table">
                                    {children}
                                  </table>
                                </div>
                              ),
                            }}
                          >
                            {item.content}
                          </ReactMarkdown>
                        ) : (
                          item.content
                        )}
                      </div>

                    </div>

                  </div>

                ))}

                {loading && (
                  <div className="hb-message-row hb-ai-row">

                    <div className="hb-message-avatar">
                      <HeartPulse size={19} />
                    </div>

                    <div className="hb-message-content">

                      <span className="hb-message-author">
                        Health Buddy
                      </span>

                      <div className="hb-typing">
                        <span />
                        <span />
                        <span />
                      </div>

                    </div>

                  </div>
                )}

                <div ref={messagesEndRef} />

              </div>

            )}

          </div>

          <div className="hb-input-section">

            {attachment && (
              <div className="hb-attachment-preview">
                <span>
                  <Paperclip size={15} />
                  {attachment.name}
                </span>

                <button
                  onClick={() => setAttachment(null)}
                  type="button"
                  aria-label="Remove attachment"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            {error && (
              <div className="hb-error">
                {error}

                {guestLimitReached && (
                  <div
                    style={{
                      marginTop: "12px",
                      display: "flex",
                      gap: "12px",
                      flexWrap: "wrap",
                    }}
                  >
                    <Link to="/signup">
                      Create an account
                    </Link>

                    <Link to="/login">
                      Log in
                    </Link>
                  </div>
                )}
              </div>
            )}

            <form
              className="hb-input-box"
              onSubmit={(event) => {
                event.preventDefault();

                if (loading) {
                  stopGeneration();
                } else {
                  sendMessage();
                }
              }}
            >

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                hidden
                onChange={handleAttachment}
              />

              <button
                type="button"
                className="hb-attach-button"
                onClick={() => {
                  if (isGuest) {
                    navigate("/signup");
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                title={
                  isGuest
                    ? "Create an account to upload files"
                    : "Attach a file"
                }
                aria-label="Attach a file"
              >
                {isGuest ? (
                  <LockKeyhole size={19} />
                ) : (
                  <Paperclip size={20} />
                )}
              </button>

              <textarea
                ref={textareaRef}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ask Health Buddy anything..."
                rows={1}
                maxLength={2000}
                disabled={historyLoading}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();

                    if (!loading) {
                      sendMessage();
                    }
                  }
                }}
              />

              <button
                type={loading ? "button" : "submit"}
                className={`hb-send-button ${
                  loading ? "hb-stop-button" : ""
                }`}
                disabled={
                  !loading &&
                  (!message.trim() || historyLoading)
                }
                onClick={loading ? stopGeneration : undefined}
                title={loading ? "Stop generating" : "Send message"}
                aria-label={loading ? "Stop generating" : "Send message"}
              >
                {loading ? (
                  <Square size={16} fill="currentColor" />
                ) : (
                  <ArrowUp size={22} strokeWidth={2.5} />
                )}
              </button>

            </form>

            <p className="hb-input-disclaimer">
              Health Buddy can make mistakes. Always seek professional
              medical advice when needed. For emergencies, seek immediate
              medical attention.
            </p>

          </div>

        </section>

      </main>

    </div>
  );
}

export default Dashboard;