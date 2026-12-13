export const darkSurfaces = {
  page: ["Seitenhintergrund", "#000000"],
  card: ["Kartenhintergrund", "#0a0b11"],
  overlay: ["Menüs und Dialoge", "#14151e"],
  track: ["Inaktiver Klimaring", "#2c2d3e"],
};

export function validSurfaceColor(value) {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
}
