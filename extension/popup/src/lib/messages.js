/**
 * Every API call in the popup goes through the background worker (see
 * context/frontend-workflow.md §4). This wrapper turns the callback-style
 * chrome.runtime.sendMessage into a promise and surfaces `code` values the UI
 * branches on (BOOKMARK_DUPLICATE, auth failures, …).
 */

const NO_RUNTIME = 'CodeResMark is not available on this page.';

export function sendMessage(type, payload = {}) {
  return new Promise((resolve, reject) => {
    if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) {
      reject(new Error(NO_RUNTIME));
      return;
    }

    try {
      chrome.runtime.sendMessage({ type, payload }, (response) => {
        // Must be read inside the callback or Chrome logs an unchecked error.
        const runtimeError = chrome.runtime.lastError;
        if (runtimeError) {
          reject(new Error(runtimeError.message));
          return;
        }

        if (!response) {
          reject(new Error('No response from CodeResMark.'));
          return;
        }

        if (response.success) {
          resolve(response.data);
          return;
        }

        const error = new Error(response.message || 'Something went wrong.');
        if (response.code) error.code = response.code;
        if (response.status) error.status = response.status;
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
}
