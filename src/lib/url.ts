export function safeCallback(value?: string) {
  if (!value) return "/list";
  if (!value.startsWith("/")) return "/list";
  if (value.startsWith("//") || value.startsWith("/\\")) return "/list";
  if (value.includes("://")) return "/list";
  return value;
}
