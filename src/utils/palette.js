// Shared access to the colour palette the user picks on the Colour step.

const STORAGE_KEY = "palette";

export const DEFAULT_PALETTE = [
  "#5E7B6C",
  "#8CA39B",
  "#3D5A4F",
  "#A2B9B0",
  "#768F81",
];

// The saved palette, or null if none has been chosen (or it's invalid).
export function readPalette() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

// The saved palette, falling back to the default colours.
export function getPalette() {
  return readPalette() ?? DEFAULT_PALETTE;
}

export function savePalette(palette) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(palette));
}
