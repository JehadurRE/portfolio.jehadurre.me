"use client";

import { useState } from "react";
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
        {label}
      </button>
      <PreviewModal item={open ? data : null} onClose={() => setOpen(false)} />
    </>
  );
}
