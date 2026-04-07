const gmFetch = (request) => {
  return new Promise((resolve, reject) => {
    const { url, method = 'GET', headers = {}, timeout = 10000, body } = request;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
      reject(new Error('请求超时'));
    }, timeout);

    const fetchOptions = {
      method,
      headers,
      signal: controller.signal
    };

    if (body) {
      fetchOptions.body = body;
    }

    fetch(url, fetchOptions)
      .then(async (response) => {
        clearTimeout(timeoutId);
        const text = await response.text();
        resolve({
          ok: response.ok,
          status: response.status,
          responseText: text,
          response: {
            status: response.status,
            responseText: text
          }
        });
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
          reject(new Error('请求超时'));
        } else {
          reject(new Error(`网络请求失败: ${error.message || 'Unknown error'}`));
        }
      });
  });
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'gmFetch') {
    gmFetch(request.options)
      .then((response) => {
        sendResponse({ success: true, data: response });
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }
});
