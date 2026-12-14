// Content Script for CodeResMark Extension
// Runs on all pages, extracts metadata for bookmark saving

// ==================== Page Info Extraction ====================
function extractPageInfo() {
  // Title
  const title = document.title?.trim() || '';

  // Favicon - try multiple selectors
  let favicon = '';
  const iconSelectors = [
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="apple-touch-icon"]',
    'link[rel="apple-touch-icon-precomposed"]',
  ];

  for (const selector of iconSelectors) {
    const link = document.querySelector(selector);
    if (link?.href) {
      favicon = link.href;
      break;
    }
  }

  // Fallback to default favicon location
  if (!favicon) {
    favicon = `${window.location.origin}/favicon.ico`;
  }

  // Open Graph image (fallback for favicon/preview)
  const ogImage = document.querySelector('meta[property="og:image"]')?.content || '';

  // Meta description
  const description = document.querySelector('meta[name="description"]')?.content ||
                      document.querySelector('meta[property="og:description"]')?.content || '';

  // Canonical URL
  const canonical = document.querySelector('link[rel="canonical"]')?.href || window.location.href;

  // URL (normalized - strip fragment, keep query params for now, backend normalizes)
  const url = window.location.href.split('#')[0];

  return {
    url,
    title,
    favicon,
    ogImage,
    description,
    canonical,
  };
}

// ==================== Message Listener ====================
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_PAGE_INFO') {
    try {
      const pageInfo = extractPageInfo();
      sendResponse({ success: true, data: pageInfo });
    } catch (error) {
      sendResponse({ success: false, message: error.message });
    }
    return true; // Async response not needed but good practice
  }
});

// ==================== Initialize ====================
console.log('CodeResMark content script loaded');