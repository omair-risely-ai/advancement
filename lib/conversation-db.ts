"use client";

import type { UIMessage } from "@ai-sdk/react";

/**
 * Conversation data structure for IndexedDB storage
 */
export interface StoredConversation {
  id: string;
  title: string;
  timestamp: Date;
  updatedAt: Date;
  messages: UIMessage[];
  advisorId?: string;
}

const DB_NAME = "risely-conversations";
const DB_VERSION = 1;
const STORE_NAME = "conversations";

/**
 * Open IndexedDB connection
 */
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Create object store if it doesn't exist
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("timestamp", "timestamp", { unique: false });
        store.createIndex("updatedAt", "updatedAt", { unique: false });
        store.createIndex("title", "title", { unique: false });
      }
    };
  });
}

/**
 * Save a conversation to IndexedDB
 */
export async function saveConversation(
  conversation: StoredConversation
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);

    const request = store.put({
      ...conversation,
      updatedAt: new Date(),
    });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
    transaction.oncomplete = () => db.close();
  });
}

/**
 * Get a single conversation by ID
 */
export async function getConversation(
  id: string
): Promise<StoredConversation | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const result = request.result;
      if (result) {
        // Convert stored dates back to Date objects
        result.timestamp = new Date(result.timestamp);
        result.updatedAt = new Date(result.updatedAt);
      }
      resolve(result || null);
    };
    transaction.oncomplete = () => db.close();
  });
}

/**
 * Get all conversations (sorted by updatedAt descending)
 */
export async function getAllConversations(): Promise<StoredConversation[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const results = request.result.map((conv: StoredConversation) => ({
        ...conv,
        timestamp: new Date(conv.timestamp),
        updatedAt: new Date(conv.updatedAt),
      }));
      // Sort by updatedAt descending
      results.sort(
        (a: StoredConversation, b: StoredConversation) =>
          b.updatedAt.getTime() - a.updatedAt.getTime()
      );
      resolve(results);
    };
    transaction.oncomplete = () => db.close();
  });
}

/**
 * Delete a conversation by ID
 */
export async function deleteConversation(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
    transaction.oncomplete = () => db.close();
  });
}

/**
 * Update conversation title
 */
export async function renameConversation(
  id: string,
  newTitle: string
): Promise<void> {
  const conversation = await getConversation(id);
  if (conversation) {
    await saveConversation({
      ...conversation,
      title: newTitle,
    });
  }
}

/**
 * Search conversations by title
 */
export async function searchConversations(
  query: string
): Promise<StoredConversation[]> {
  const allConversations = await getAllConversations();
  const lowerQuery = query.toLowerCase();
  return allConversations.filter(
    (conv) =>
      conv.title.toLowerCase().includes(lowerQuery) ||
      conv.messages.some(
        (msg) =>
          msg.parts?.some(
            (part) =>
              part.type === "text" &&
              (part as { type: "text"; text: string }).text
                .toLowerCase()
                .includes(lowerQuery)
          )
      )
  );
}

/**
 * Clear all conversations (useful for debugging)
 */
export async function clearAllConversations(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
    transaction.oncomplete = () => db.close();
  });
}

/**
 * Check if IndexedDB is supported
 */
export function isIndexedDBSupported(): boolean {
  return typeof window !== "undefined" && "indexedDB" in window;
}
