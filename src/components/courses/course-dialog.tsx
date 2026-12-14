"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";

export function CourseDialog({ title, description, children, className = "", ...props }: ComponentProps<typeof Dialog.Content> & {
  title: string;
  description?: string;
}) {
  const t = useTranslations("CourseDetails");
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="course-dialog-overlay" />
      <Dialog.Content {...props} {...(description ? {} : { "aria-describedby": undefined })} className={`course-dialog ${className}`}>
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Close className="icon-button course-dialog-close" aria-label={t("close")}><X size={20} /></Dialog.Close>
        {description && <Dialog.Description>{description}</Dialog.Description>}
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
