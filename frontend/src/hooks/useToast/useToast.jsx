import { useEffect, useState } from "react";

let listeners = [];
let queue = [];
let idCounter = 0;

export function useToast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    listeners.push(setToasts);
    return () => {
      listeners = listeners.filter((l) => l !== setToasts);
    };
  }, []);

  function notify(toast) {
    const id = (++idCounter).toString();
    const newToast = { id, ...toast, open: true };

    queue = [newToast];
    listeners.forEach((l) => l(queue));

    setTimeout(() => dismiss(id), 3500);
    return { id };
  }

  function dismiss(id) {
    queue = queue.filter((t) => t.id !== id);
    listeners.forEach((l) => l([...queue]));
  }

  return { toasts, toast: notify, dismiss };
}
