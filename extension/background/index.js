// Background Service Worker for CodeResMark Extension (MV3)
// Handles: auth token storage, API client, message routing, token refresh

const API_BASE_URL = 'http://localhost:3000/api/v1'; // Dev default; configurable later

// ==================== Storage Keys ====================
const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER_ID: 'userId',
  USER_SETTINGS: 'userSettings',
};

// ==================== Storage Helpers ====================
async function getStorage(keys) {
  return chrome.storage.session.get(keys);
}

async function getLocalStorage(keys) {
  return chrome.storage.local.get(keys);
}

async function setStorage(data) {
  return chrome.storage.session.set(data);
}

async function setLocalStorage(data) {
  return chrome.storage.local.set(data);
}

async function removeStorage(keys) {
  return chrome.storage.session.remove(keys);
}

async function removeLocalStorage(keys) {
  return chrome.storage.local.remove(keys);
}

// ==================== Token Management ====================
async function getAccessToken() {
  const { accessToken } = await getStorage([STORAGE_KEYS.ACCESS_TOKEN]);
  return accessToken;
}

async function setAccessToken(token) {
  await setStorage({ [STORAGE_KEYS.ACCESS_TOKEN]: token });
}

async function getRefreshToken() {
  const { refreshToken } = await getLocalStorage([STORAGE_KEYS.REFRESH_TOKEN]);
  return refreshToken;
}

async function setRefreshToken(token) {
  await setLocalStorage({ [STORAGE_KEYS.REFRESH_TOKEN]: token });
}

async function clearTokens() {
  await removeStorage([STORAGE_KEYS.ACCESS_TOKEN, STORAGE_KEYS.USER_ID, STORAGE_KEYS.USER_SETTINGS]);
  await removeLocalStorage([STORAGE_KEYS.REFRESH_TOKEN]);
}

async function getUserId() {
  const { userId } = await getStorage([STORAGE_KEYS.USER_ID]);
  return userId;
}

async function setUserId(userId) {
  await setStorage({ [STORAGE_KEYS.USER_ID]: userId });
}

// ==================== API Client ====================
class ApiClient {
  constructor(baseUrl = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async request(endpoint, options = {}) {
    const accessToken = await getAccessToken();
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    let response;
    try {
      response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });
    } catch {
      const error = new Error('Could not reach CodeResMark.');
      error.code = 'NETWORK_ERROR';
      throw error;
    }

    // Handle 401 - attempt token refresh once. Auth calls opt out so a wrong
    // password stays an inline error instead of looking like an expired session.
    if (response.status === 401 && !options._retry && !options.skipAuthRefresh) {
      const refreshed = await this.refreshAccessToken();
      if (refreshed) {
        return this.request(endpoint, { ...options, _retry: true });
      }
      // Refresh failed - clear tokens and notify
      await clearTokens();
      this.notifyAuthChange({ authenticated: false, expired: true });
      const error = new Error('Your session ended. Sign in again.');
      error.code = 'SESSION_EXPIRED';
      error.status = 401;
      throw error;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Carry the API's code and status so the popup can branch on them
      // (BOOKMARK_DUPLICATE, auth failures) instead of matching message text.
      const error = new Error(data.message || `Request failed: ${response.status}`);
      error.code = data.code;
      error.status = response.status;
      throw error;
    }

    return data;
  }

  async refreshAccessToken() {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) return false;

    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) return false;

      const data = await response.json();
      if (data.success && data.data?.accessToken) {
        await setAccessToken(data.data.accessToken);
        if (data.data.refreshToken) {
          await setRefreshToken(data.data.refreshToken);
        }
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // Auth endpoints
  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      skipAuthRefresh: true,
    });

    if (data.success && data.data) {
      await setAccessToken(data.data.accessToken);
      if (data.data.refreshToken) await setRefreshToken(data.data.refreshToken);
      await setUserId(data.data.user.id);
      if (data.data.user.settings) {
        await this.setUserSettings(data.data.user.settings);
      }
      this.notifyAuthChange({ authenticated: true, user: data.data.user });
    }
    return data;
  }

  async logout() {
    const refreshToken = await getRefreshToken();
    if (refreshToken) {
      try {
        await this.request('/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refreshToken }),
          // Signing out must not start a refresh or report an expired session.
          skipAuthRefresh: true,
        });
      } catch {
        // Ignore logout API errors - clear local tokens anyway
      }
    }
    await clearTokens();
    this.notifyAuthChange({ authenticated: false });
    return { success: true };
  }

  async getAuthStatus() {
    const accessToken = await getAccessToken();
    const userId = await getUserId();
    if (!accessToken) return { authenticated: false };

    if (isTokenExpired(accessToken)) {
      await clearTokens();
      return { authenticated: false, expired: true };
    }

    try {
      // A protected call verifies the token with the API and finds out
      // whether the API is reachable at all.
      await this.getBookmarks();
      return { authenticated: true, userId };
    } catch (error) {
      if (error.code === 'SESSION_EXPIRED') {
        return { authenticated: false, expired: true };
      }
      if (error.code === 'NETWORK_ERROR') {
        return { authenticated: false, offline: true };
      }
      // Other server errors do not end the session.
      return { authenticated: true, userId };
    }
  }

  // Category endpoints
  async getCategories() {
    return this.request('/category/');
  }

  async createCategory(categoryData) {
    return this.request('/category/', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }

  async updateCategory(id, categoryData) {
    return this.request(`/category/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(categoryData),
    });
  }

  async deleteCategory(id) {
    return this.request(`/category/${id}`, { method: 'DELETE' });
  }

  // Bookmark endpoints
  async getBookmarks() {
    return this.request('/bookmarks/');
  }

  async createBookmark(bookmarkData) {
    return this.request('/bookmarks/', {
      method: 'POST',
      body: JSON.stringify(bookmarkData),
    });
  }

  async searchBookmarks(query) {
    return this.request(`/bookmarks/search?q=${encodeURIComponent(query)}`);
  }

  async updateBookmark(id, bookmarkData) {
    return this.request(`/bookmarks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(bookmarkData),
    });
  }

  async deleteBookmark(id) {
    return this.request(`/bookmarks/${id}`, { method: 'DELETE' });
  }

  // User settings
  async getUserSettings() {
    const { userSettings } = await getStorage([STORAGE_KEYS.USER_SETTINGS]);
    return userSettings || { defaultView: 'grid', autoClassify: true };
  }

  async setUserSettings(settings) {
    await setStorage({ [STORAGE_KEYS.USER_SETTINGS]: settings });
    return settings;
  }

  // Notify popup of auth state changes
  notifyAuthChange(state) {
    chrome.runtime.sendMessage({ type: 'AUTH_CHANGE', payload: state }).catch(() => {
      // Popup not open - ignore
    });
  }
}

function isTokenExpired(token) {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const { exp } = JSON.parse(atob(padded));
    return typeof exp !== 'number' || exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

const api = new ApiClient();

// ==================== Message Handlers ====================
const handlers = {
  // Auth
  async LOGIN({ email, password }) {
    return api.login(email, password);
  },

  async LOGOUT() {
    return api.logout();
  },

  async GET_AUTH_STATUS() {
    return api.getAuthStatus();
  },

  // Categories
  async GET_CATEGORIES() {
    return api.getCategories();
  },

  async CREATE_CATEGORY(data) {
    return api.createCategory(data);
  },

  async UPDATE_CATEGORY({ id, ...data }) {
    return api.updateCategory(id, data);
  },

  async DELETE_CATEGORY({ id }) {
    return api.deleteCategory(id);
  },

  // Bookmarks
  async GET_BOOKMARKS() {
    return api.getBookmarks();
  },

  async CREATE_BOOKMARK(data) {
    return api.createBookmark(data);
  },

  async SEARCH_BOOKMARKS({ query }) {
    return api.searchBookmarks(query);
  },

  async UPDATE_BOOKMARK({ id, ...data }) {
    return api.updateBookmark(id, data);
  },

  async DELETE_BOOKMARK({ id }) {
    return api.deleteBookmark(id);
  },

  // Settings
  async GET_SETTINGS() {
    return api.getUserSettings();
  },

  async UPDATE_SETTINGS(settings) {
    return api.setUserSettings(settings);
  },

  // Get current tab info (for save form pre-fill)
  async GET_CURRENT_TAB() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) throw new Error('No active tab');

    // Request page info from content script
    return new Promise((resolve, reject) => {
      chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_INFO' }, (response) => {
        if (chrome.runtime.lastError) {
          // Content script not ready - fallback to tab info
          resolve({
            url: tab.url,
            title: tab.title,
            favicon: tab.favIconUrl,
          });
        } else {
          resolve(response);
        }
      });
    });
  },
};

// ==================== Message Listener ====================
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const handler = handlers[message.type];
  if (!handler) {
    sendResponse({ success: false, message: `Unknown message type: ${message.type}` });
    return false;
  }

  handler(message.payload)
    .then((result) => sendResponse({ success: true, data: result }))
    .catch((error) =>
      sendResponse({ success: false, message: error.message, code: error.code, status: error.status })
    );

  return true; // Async response
});

// ==================== Lifecycle ====================
chrome.runtime.onInstalled.addListener(async () => {
  console.log('CodeResMark extension installed');
});

console.log('CodeResMark background service worker loaded');