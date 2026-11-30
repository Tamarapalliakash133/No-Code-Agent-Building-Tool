const API_URL = (
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')
    ? 'http://127.0.0.1:8000'
    : 'https://no-code-agent-building-tool-4.onrender.com')
).replace(/\/+$/, '');

export default API_URL;
