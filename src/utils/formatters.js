export function formatUSD(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

export function getImageUrl(url, fallback = "/images/camp-logo1.webp") {
  return url && url.trim() ? url : fallback;
}
