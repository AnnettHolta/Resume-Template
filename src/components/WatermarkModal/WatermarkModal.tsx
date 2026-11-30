"use client";

import { useId, useState } from "react";
import { Stamp, X } from "lucide-react";
import { Modal } from "@/components/Modal/Modal";
import styles from "./WatermarkModal.module.scss";

interface WatermarkModalProps {
  isOpen: boolean;
  initialWatermark: string;
  onSave: (watermark: string) => void;
  onClose: () => void;
}

export function WatermarkModal({
  isOpen,
  initialWatermark,
  onSave,
  onClose,
}: WatermarkModalProps) {
  const id = useId();
  const [draft, setDraft] = useState(initialWatermark);
  const [prevInitial, setPrevInitial] = useState(initialWatermark);

  if (initialWatermark !== prevInitial) {
    setPrevInitial(initialWatermark);
    setDraft(initialWatermark);
  }

  return (
    <Modal
      isOpen={isOpen}
      titleId={`${id}-title`}
      className={styles.dialog}
      onClose={onClose}
      onExit={() => setDraft(initialWatermark)}
    >
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <span className={styles.iconBadge} aria-hidden="true">
            <Stamp size={16} />
          </span>
          <h2 id={`${id}-title`} className={styles.title}>
            Watermark
          </h2>
        </div>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close watermark modal"
        >
          <X size={16} />
        </button>
      </div>

      <p className={styles.description}>
        Applies custom watermark to your resume. Leave blank for no watermark.
      </p>

      <label className={styles.field} htmlFor={`${id}-input`}>
        <span className={styles.label}>Watermark text</span>
        <textarea
          id={`${id}-input`}
          className={styles.textarea}
          rows={4}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Optional text readable by ATS parsers..."
          data-dialog-focus
        />
      </label>

      <div className={styles.footer}>
        <button type="button" className={styles.cancelBtn} onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className={styles.primaryBtn}
          onClick={() => onSave(draft)}
        >
          Apply
        </button>
      </div>
    </Modal>
  );
}

export default WatermarkModal;
