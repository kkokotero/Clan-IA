
import Dexie, { type EntityTable } from 'dexie';

import type {
  Chat,
  Message,
  Setting,
  User
} from './types';

/**
 * Main application database.
 *
 * Provides local persistent storage using IndexedDB through Dexie.js.
 *
 * Database name: Clan-IA-Database
 *
 * Tables:
 * - setting: Application configuration and preferences.
 * - user: Registered application users.
 * - message: Messages associated with chat conversations.
 * - chat: Chat conversations.
 *
 * All tables use UUID strings as primary keys.
 *
 * @class AppDatabase
 * @extends Dexie
 */
class AppDatabase extends Dexie {

  /**
   * Application settings table.
   *
   * Uses the `id` field as its primary key.
   *
   * @type {EntityTable<Setting, 'id'>}
   */
  setting!: EntityTable<Setting, 'id'>;

  /**
   * Application users table.
   *
   * Uses the `id` field as its primary key.
   * The `username` field is indexed for lookup operations.
   *
   * @type {EntityTable<User, 'id'>}
   */
  user!: EntityTable<User, 'id'>;

  /**
   * Chat messages table.
   *
   * Uses the `id` field as its primary key.
   * The `chatId` field allows retrieving messages by conversation.
   * The `timestamp` field allows date-based queries.
   *
   * @type {EntityTable<Message, 'id'>}
   */
  message!: EntityTable<Message, 'id'>;

  /**
   * Chat conversations table.
   *
   * Uses the `id` field as its primary key.
   * The `timestamp` field is indexed for date-based queries.
   *
   * @type {EntityTable<Chat, 'id'>}
   */
  chat!: EntityTable<Chat, 'id'>;

  /**
   * Initializes the application database and registers its schema.
   *
   * Defines database version 1 and configures the primary keys
   * and indexes for each table.
   *
   * @constructor
   */
  constructor() {
    super('Clan-IA-Database');

    /**
     * Database schema version 1.
     *
     * Schema definitions:
     * - setting: Primary key `id`.
     * - user: Primary key `id`, index `username`.
     * - message: Primary key `id`, indexes `chatId` and `timestamp`.
     * - chat: Primary key `id`, index `timestamp`.
     */
    this.version(1).stores({
      setting: 'id',
      user: 'id, username',
      message: 'id, chatId, timestamp',
      chat: 'id, timestamp'
    });
  }
}

/**
 * Shared application database instance.
 *
 * Import this instance to perform database operations
 * throughout the application.
 *
 * @constant
 * @type {AppDatabase}
 *
 * @example
 * import { db } from '$lib/db/database';
 *
 * const chats = await db.chat.toArray();
 */
export const db = new AppDatabase();
