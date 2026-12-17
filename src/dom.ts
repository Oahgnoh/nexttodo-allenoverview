/** Builds one element: `h("div", "row", child, "text")`. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  ...children: Array<Node | string | null | undefined | false>
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child);
  }
  return node;
}

/** A number without thousands separators if small, grouped (1,234) if large. */
export function count(n: number): string {
  return n.toLocaleString("en-US");
}
