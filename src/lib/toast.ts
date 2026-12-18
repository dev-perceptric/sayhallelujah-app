import type { IconName } from '@/components/Icon';

export type Toast = {
  id: number;
  text: string;
  icon: IconName;
  /** An optional button, such as Undo. */
  action?: { label: string; run: () => void };
};

type Listener = (toast: Toast | null) => void;

let current: Toast | null = null;
let nextId = 1;
const listeners = new Set<Listener>();

const publish = (toast: Toast | null): void => {
  current = toast;
  listeners.forEach((listener) => listener(toast));
};

/** Shows a short note at the top of the screen, so people know their tap worked. */
export const showToast = (text: string, options: { icon?: IconName; action?: Toast['action'] } = {}): void => {
  publish({ id: nextId++, text, icon: options.icon ?? 'check', action: options.action });
};

export const hideToast = (id: number): void => {
  if (current?.id === id) publish(null);
};

export const subscribeToast = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const currentToast = (): Toast | null => current;
