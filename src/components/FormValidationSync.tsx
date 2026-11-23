"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const FIELD_SELECTOR =
  'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]), select, textarea';

/**
 * Synchronizes programmatic aria-invalid and aria-describedby error states
 * with the CSS :user-invalid pseudo-class (with WeakMap fallback for older browsers)
 * and provides a single centralized aria-live="polite" announcer.
 */
export function FormValidationSync() {
  const pathname = usePathname();

  useEffect(() => {
    const supportsUserInvalid =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("selector(:user-invalid)");

    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.setAttribute("aria-atomic", "true");
    announcer.className = "visually-hidden";
    document.body.append(announcer);

    let announceTimer: ReturnType<typeof setTimeout> | undefined;
    let announcedField: Element | undefined;

    const dirtyState = new WeakMap<
      Element,
      { hasInteracted: boolean; hasBlurred: boolean }
    >();
    const flagged = new WeakSet<Element>();
    const announced = new WeakSet<Element>();

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const spokenText = (node: Element): string => {
      const copy = node.cloneNode(true) as Element;
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
        const label = n.getAttribute("aria-label") || "";
        n.replaceWith(`${label}: `);
      });
      return (copy.textContent || "").replace(/\s+/g, " ").trim();
    };

    const announceError = (el: HTMLElement) => {
      const errorId = el.dataset.error;
      const errorNode = errorId ? document.getElementById(errorId) : null;
      const msg = errorNode
        ? spokenText(errorNode)
        : (el as HTMLInputElement).validationMessage;
      if (!msg) return;

      const labels = (el as HTMLInputElement).labels;
      const labelPrefix =
        labels && labels[0] ? `${spokenText(labels[0])}: ` : "";

      if (announceTimer) clearTimeout(announceTimer);
      announcer.textContent = "";
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = `${labelPrefix}${msg}`;
      }, 450);
    };

    const isFieldInvalidAfterInteraction = (el: HTMLElement): boolean => {
      if (supportsUserInvalid) {
        return el.matches(":user-invalid");
      }
      const state = dirtyState.get(el);
      if (!state || !state.hasBlurred || !state.hasInteracted) return false;
      const validatable = el as HTMLInputElement;
      return typeof validatable.checkValidity === "function"
        ? !validatable.validity.valid
        : false;
    };

    const syncAria = (target: EventTarget | null, announce = false) => {
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches(FIELD_SELECTOR)) return;

      const invalid = isFieldInvalidAfterInteraction(target);

      if (!supportsUserInvalid) {
        const state = dirtyState.get(target);
        if (state?.hasBlurred && state?.hasInteracted) {
          target.classList.toggle("user-invalid-fallback", invalid);
        } else {
          target.classList.remove("user-invalid-fallback");
        }
      }

      if (invalid) {
        if (announce && !announced.has(target)) {
          announceError(target);
          announced.add(target);
        }
        target.setAttribute("aria-invalid", "true");
        linkError(target, true);
        flagged.add(target);
      } else if (
        flagged.has(target) ||
        target.getAttribute("aria-invalid") !== "true"
      ) {
        target.setAttribute("aria-invalid", "false");
        linkError(target, false);
        flagged.delete(target);
        announced.delete(target);
        if (announcedField === target) {
          if (announceTimer) clearTimeout(announceTimer);
          announcer.textContent = "";
        }
      }
    };

    const initFields = () => {
      document.querySelectorAll(FIELD_SELECTOR).forEach((el) => {
        if (!el.hasAttribute("aria-invalid")) {
          el.setAttribute("aria-invalid", "false");
        }
      });
    };

    initFields();

    const onBlur = (e: Event) => {
      if (!supportsUserInvalid && e.target instanceof HTMLElement) {
        const state = dirtyState.get(e.target) || {
          hasInteracted: false,
          hasBlurred: false,
        };
        state.hasBlurred = true;
        dirtyState.set(e.target, state);
      }
      syncAria(e.target, true);
    };

    const onInput = (e: Event) => {
      if (!supportsUserInvalid && e.target instanceof HTMLElement) {
        const state = dirtyState.get(e.target) || {
          hasInteracted: false,
          hasBlurred: false,
        };
        state.hasInteracted = true;
        dirtyState.set(e.target, state);
      }
      if (
        e.target instanceof HTMLElement &&
        e.target.hasAttribute("aria-invalid")
      ) {
        syncAria(e.target, false);
      }
    };

    const onChange = (e: Event) => {
      if (!supportsUserInvalid && e.target instanceof HTMLElement) {
        dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
      }
      syncAria(e.target, true);
    };

    const onInvalid = (e: Event) => {
      if (e.target instanceof HTMLElement) {
        if (!supportsUserInvalid) {
          dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
        }
        announced.add(e.target);
        syncAria(e.target, false);
      }
    };

    const onReset = (e: Event) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      setTimeout(() => {
        Array.from(form.elements).forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove("user-invalid-fallback");
          syncAria(el, false);
        });
      });
    };

    document.addEventListener("blur", onBlur, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("change", onChange, true);
    document.addEventListener("invalid", onInvalid, true);
    document.addEventListener("reset", onReset, true);

    return () => {
      if (announceTimer) clearTimeout(announceTimer);
      document.removeEventListener("blur", onBlur, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("change", onChange, true);
      document.removeEventListener("invalid", onInvalid, true);
      document.removeEventListener("reset", onReset, true);
      announcer.remove();
    };
  }, [pathname]);

  return null;
}
