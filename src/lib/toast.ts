// Show a short notification from anywhere in the client: toast("Copied").
// The <Toaster /> in the root layout listens for this event and renders the message.
export type ToastKind = "success" | "error" | "info";

export function toast(message: string, kind: ToastKind = "success") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("site-toast", { detail: { message, kind } }));
}
