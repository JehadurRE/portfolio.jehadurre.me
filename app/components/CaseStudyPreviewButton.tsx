"use client";

import { useState } from "react";
import { EyeIcon } from "./Icons";
import { PreviewModal, type PreviewModalData } from "./PreviewModal";
import styles from "./SelectedWork.module.css";

export function CaseStudyPreviewButton({
  data,
  label = "Quick preview",
}: {
  data: PreviewModalData;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className={styles.previewTrigger}
        onClick={() => setOpen(true)}
        type="button"
      >
        <EyeIcon size={14} />
        <span>{label}</span>
      </button>
      <PreviewModal item={open ? data : null} onClose={() => setOpen(false)} />
    </>
  );
}
