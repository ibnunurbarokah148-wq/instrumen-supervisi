"use client";

import React, { useId } from "react";
import { AlertTriangle } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Dialog konfirmasi berbasis native <dialog> untuk menggantikan window.confirm().
 * Pada aksi destruktif, tombol aman ("Batal") mendapat fokus awal (autofocus).
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Ya, Lanjutkan",
  cancelLabel = "Batal",
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();

  return (
    <ModalDialog
      open={open}
      onClose={onCancel}
      titleId={titleId}
      dismissible={!busy}
      className="max-w-md bg-transparent border-0 shadow-none overflow-visible"
    >
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              destructive
                ? "bg-rose-100 text-rose-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2
              id={titleId}
              className="font-display font-bold text-base text-slate-900"
            >
              {title}
            </h2>
            <p id={descId} className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            autoFocus={destructive}
            disabled={busy}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            autoFocus={!destructive}
            disabled={busy}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm transition disabled:opacity-50 ${
              destructive
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-blue-700 hover:bg-blue-800"
            }`}
          >
            {busy ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
