type Listener = () => void;

let open = false;
const listeners = new Set<Listener>();

const set = (next: boolean): void => {
  open = next;
  listeners.forEach((listener) => listener());
};

/** Opens and closes the Explore menu, which lives above the tabs. */
export const showExplore = (): void => set(true);
export const hideExplore = (): void => set(false);

export const subscribeExplore = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const exploreOpen = (): boolean => open;
