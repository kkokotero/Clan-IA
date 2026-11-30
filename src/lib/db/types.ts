
/**
 * Represents a user registered in the application.
 *
 * Stores the user's authentication credentials and profile information.
 *
 * @interface User
 */
export interface User {
  /**
   * Unique identifier of the user.
   * Generated using UUID v4.
   *
   * @type {string}
   */
  id: string;

  /**
   * Username assigned to the user.
   *
   * @type {string}
   */
  username: string;

  /**
   * User's authentication password.
   *
   * @type {string}
   * @security Sensitive information. Never store plain-text passwords.
   */
  password: string;
}

/**
 * Represents a conversation (chat) created in the application.
 *
 * A chat can contain multiple messages associated through its ID.
 *
 * @interface Chat
 */
export interface Chat {
  /**
   * Unique identifier of the chat.
   * Generated using UUID v4.
   *
   * @type {string}
   */
  id: string;

  /**
   * Date and time when the chat was created.
   *
   * @type {Date}
   */
  timestamp: Date;
}

/**
 * Represents the sender of a message in a chat conversation.
 *
 * Can be a user, an AI assistant, or a system-generated message.
 *
 * @type {MessageSender}
 */
export type MessageSender = 'user' | 'assistant' | 'system';

/**
 * Represents an individual message within a chat conversation.
 *
 * Each message belongs to a chat through the chatId property.
 *
 * @interface Message
 */
export interface Message {
  /**
   * Unique identifier of the message.
   * Generated using UUID v4.
   *
   * @type {string}
   */
  id: string;

  /**
   * Identifier of the chat to which this message belongs.
   *
   * @type {string}
   * @see Chat.id
   */
  chatId: string;

  /**
   * Identifier or name of the message sender.
   * Can represent a user, assistant, or system.
   *
   * @type {MessageSender}
   */
  sender: MessageSender;

  /**
   * Text content of the message.
   *
   * @type {string}
   */
  content: string;

  /**
   * Date and time when the message was created.
   *
   * @type {Date}
   */
  timestamp: Date;
}

/**
 * Represents the theme preference for the application interface.
 *
 * Can be set to light mode, dark mode, or follow the system preference.
 *
 * @type {Theme}
 */
export type Theme = 'light' | 'dark' | 'system';

/**
 * Represents the application configuration and user preferences.
 *
 * Stores the AI provider configuration, model selection,
 * authentication token, and interface theme.
 *
 * @interface Setting
 */
export interface Setting {
  /**
   * Unique identifier of the settings record.
   * Generated using UUID v4.
   *
   * @type {string}
   */
  id: string;

  /**
   * AI service provider identifier.
   *
   * @type {string}
   * @example "openai"
   * @example "anthropic"
   */
  modelProvider: string;

  /**
   * Identifier of the AI model selected by the user.
   *
   * @type {string}
   * @example "gpt-4.1"
   */
  modelId: string;

  /**
   * Authentication token used to access the selected AI provider.
   *
   * @type {string}
   * @security Sensitive information. Avoid storing tokens in plain text.
   */
  modelToken: string;

  /**
   * Application interface theme.
   *
   * @type {Theme}
   * @example "light"
   * @example "dark"
   * @example "system"
   */
  theme: Theme;
}
