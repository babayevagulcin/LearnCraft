"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ComponentProps } from "react";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;

export function SheetContent({
  children,
  ...props
}: Omit<ComponentProps<typeof Dialog.Content>, "className">) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="sheet-overlay" />
      <Dialog.Content className="sheet-content" {...props}>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
