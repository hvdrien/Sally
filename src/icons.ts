// Sally's interface icons (src/icons/*.svg), drawn in the current text colour.

const files = import.meta.glob("./icons/*.svg", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

const icons: Record<string, string> = {};
for (const [path, svg] of Object.entries(files)) {
  const name = path.slice("./icons/".length, -".svg".length);
  icons[name] = svg
    .replace(/\s(width|height)="24"/g, "")
    .replace(/fill="black"/g, 'fill="currentColor"')
    .replace("<svg", '<svg class="icon" aria-hidden="true"');
}

export type IconName =
  | "check"
  | "chevron-down"
  | "computer"
  | "expand-width"
  | "file-export"
  | "file-open"
  | "file"
  | "font-family"
  | "font-size"
  | "moon"
  | "search"
  | "sun";

export function icon(name: IconName): string {
  return icons[name] ?? "";
}
