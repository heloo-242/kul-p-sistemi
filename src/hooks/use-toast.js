import React, { useState } from "react";

let count = 0;

const listeners = new Set();

let memoryState = {
  toasts: [],
};

function generateId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

function dispatch(action) {
  memoryState = reducer(memoryState, action);

  listeners.forEach((listener) => {
    listener(memoryState);
  });
}

function reducer(state, action) {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts],
      };

    case "DISMISS_TOAST":
      return {
        ...state,
        toasts: state.toasts.filter(
          (toast) => toast.id !== action.toastId
        ),
      };

    default:
      return state;
  }
}

export function toast({
  title,
  description,
  variant = "default",
}) {
  const id = generateId();

  dispatch({
    type: "ADD_TOAST",
    toast: {
      id,
      title,
      description,
      variant,
    },
  });

  return {
    id,
    dismiss: () => dismiss(id),
  };
}

export function dismiss(toastId) {
  dispatch({
    type: "DISMISS_TOAST",
    toastId,
  });
}

export function useToast() {
  const [state, setState] = useState(memoryState);

  React.useEffect(() => {
    listeners.add(setState);

    return () => {
      listeners.delete(setState);
    };
  }, []);

  return {
    ...state,
    toast,
    dismiss,
  };
}