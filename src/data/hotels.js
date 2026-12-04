export const CAMBODIA_PROVINCES = [
  "Kirirom Mountain",
  "Kampong Speu",
  "Phnom Penh",
  "Siem Reap",
  "Kampot",
];

export const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
export const DAY_LABELS = ["Su","Mo","Tu","We","Th","Fr","Sa"];

export function parseDateStr(str) {
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toDateStr(date) {
  if (!date) return "";
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

export const dateAfter = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export const displayDate = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

// Demo Siem Reap hotel cards removed — listings are now managed live by Staff & Admin via /api/listings.
export const hotels = [];
