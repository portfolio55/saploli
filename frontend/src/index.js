import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@/index.css";
import App from "@/App";

/**
 * Safeguard against the well-known React + browser auto-translate crash
 * (Chrome / Google Translate, Edge, Yandex, etc.).
 *
 * Translation extensions mutate the DOM by wrapping text nodes in <font> tags.
 * When React later re-renders a dynamic node (e.g. selecting a country or a
 * Mondial Relay point on the checkout page), its internal pointers no longer
 * match the real DOM, so `removeChild` / `insertBefore` throw a NotFoundError
 * ("The node to be removed is not a child of this node"), which unmounts the
 * whole React tree.
 *
 * Patching these two prototype methods to no-op gracefully when the node is not
 * actually a child of the parent makes React resilient to the mutated DOM.
 * Ref: https://github.com/facebook/react/issues/11538#issuecomment-417504600
 */
if (typeof Node === "function" && Node.prototype) {
  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function (child) {
    if (child.parentNode !== this) {
      if (typeof console !== "undefined" && console.warn) {
        console.warn("[i18n-safe] Skipped removeChild on a node moved by a translation extension.");
      }
      return child;
    }
    return originalRemoveChild.apply(this, arguments);
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function (newNode, referenceNode) {
    if (referenceNode && referenceNode.parentNode !== this) {
      if (typeof console !== "undefined" && console.warn) {
        console.warn("[i18n-safe] Skipped insertBefore with a reference node moved by a translation extension.");
      }
      return newNode;
    }
    return originalInsertBefore.apply(this, arguments);
  };
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);
