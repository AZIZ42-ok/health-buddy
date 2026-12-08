const DATABASE_NAME = "health-buddy-offline";
const DATABASE_VERSION = 1;
const STORE_NAME = "conversations";

function isValidChat(chat) {
  return (
    chat &&
    typeof chat.id === "string" &&
    typeof chat.title === "string" &&
    Array.isArray(chat.messages) &&
    chat.messages.every(
      (message) =>
        message &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string"
    )
  );
}

function openDatabase() {
  if (!("indexedDB" in window)) {
    return Promise.reject(
      new Error("Offline conversation storage is unavailable in this browser.")
    );
  }

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME, { keyPath: "email" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error("Unable to open offline storage."));
  });
}

export async function readConversationCache(email) {
  if (!email) {
    return { chats: [], deletedIds: [] };
  }

  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(email);

    request.onsuccess = () => {
      const cached = request.result;
      resolve({
        chats: Array.isArray(cached?.chats)
          ? cached.chats.filter(isValidChat)
          : [],
        deletedIds: Array.isArray(cached?.deletedIds)
          ? cached.deletedIds.filter((id) => typeof id === "string")
          : [],
      });
    };
    request.onerror = () =>
      reject(request.error || new Error("Unable to read offline conversations."));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error("Unable to read offline conversations."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error("Offline conversation read was aborted."));
    };
  });
}

export async function writeConversationCache(email, chats, deletedIds) {
  if (!email) {
    return;
  }

  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");

    transaction.objectStore(STORE_NAME).put({
      email,
      chats,
      deletedIds,
      updatedAt: new Date().toISOString(),
    });
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error("Unable to save offline conversations."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error("Offline conversation save was aborted."));
    };
  });
}
