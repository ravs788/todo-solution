export const Priority = Object.freeze({
  Low: "LOW",
  Medium: "MEDIUM",
  High: "HIGH",
});

export const priorityOptions = Object.entries(Priority).map(([label, value]) => ({ label, value }));
