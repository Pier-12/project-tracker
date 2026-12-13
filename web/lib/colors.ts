const HUES = ["#24508f", "#3f8f6b", "#8a5a9e", "#c47a2c", "#2f8a99", "#b3412f"];

export function projectColor(id: number): string {
  return HUES[id % HUES.length];
}
