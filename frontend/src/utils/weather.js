/** Ensure protocol-relative WeatherAPI icon URLs resolve over HTTPS. */
export const normalizeIconUrl = (url) =>
  url?.startsWith('//') ? `https:${url}` : url;
