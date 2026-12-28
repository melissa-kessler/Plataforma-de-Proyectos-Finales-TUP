const HEADER_MENU_OPEN_EVENT = "app:header-menu-open";

export function notifyHeaderMenuOpen(menuId: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ id: string }>(HEADER_MENU_OPEN_EVENT, {
      detail: { id: menuId },
    }),
  );
}

export function subscribeHeaderMenuOpen(
  menuId: string,
  onOtherOpen: () => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<{ id?: string }>;
    if (custom.detail?.id && custom.detail.id !== menuId) {
      onOtherOpen();
    }
  };
  window.addEventListener(HEADER_MENU_OPEN_EVENT, handler);
  return () => window.removeEventListener(HEADER_MENU_OPEN_EVENT, handler);
}
