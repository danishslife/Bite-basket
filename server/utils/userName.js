export const splitDisplayName = (name) => {
  const bits = (name || "").trim().split(/\s+/).filter(Boolean);
  return {
    firstName: bits[0] || "",
    lastName: bits.slice(1).join(" "),
  };
};

export const joinDisplayName = (firstName, lastName) =>
  [firstName, lastName]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean)
    .join(" ");

export const namePartsFromUser = (user) => {
  if (user.firstName || user.lastName) {
    return {
      firstName: user.firstName || "",
      lastName: user.lastName || "",
    };
  }
  return splitDisplayName(user.name);
};
