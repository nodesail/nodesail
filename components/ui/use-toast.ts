"use client"

// Stub implementation - toast notifications disabled
export function useToast() {
  return {
    toast: () => {},
    toasts: [],
    dismiss: () => {},
  }
}

export function toast() {
  // No-op: toast notifications disabled
}
