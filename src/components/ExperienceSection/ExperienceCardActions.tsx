"use client";

import { GripVertical, SeparatorHorizontal, Trash2 } from "lucide-react";
import styles from "./ExperienceCard.module.scss";

interface ExperienceCardActionsProps {
  isDraggable: boolean;
  allowPageBreak: boolean;
  onTogglePageBreak: () => void;
  onDelete: () => void;
}

export function ExperienceCardActions({
  isDraggable,
  allowPageBreak,
  onTogglePageBreak,
  onDelete,
}: ExperienceCardActionsProps) {
  return (
    <div className={`${styles.actions} no-print`}>
      <button
        type="button"
        className={`${styles.iconBtn} ${styles.breakToggleBtn} ${
          allowPageBreak ? styles.breakToggleActive : ""
        }`}
        aria-pressed={allowPageBreak}
        onClick={onTogglePageBreak}
        aria-label="Allow page break on print"
        data-tooltip={
          allowPageBreak
            ? "Page break allowed on print"
            : "Keep together on print"
        }
        data-tooltip-position="left"
      >
        <SeparatorHorizontal size={15} aria-hidden="true" />
      </button>
      {isDraggable && (
        <span
          className={styles.dragHandle}
          role="img"
          data-drag-handle="true"
          aria-label="Drag to reorder experience"
          data-tooltip="Drag to reorder"
          data-tooltip-position="left"
        >
          <GripVertical size={15} aria-hidden="true" />
        </span>
      )}
      <button
        type="button"
        className={styles.iconBtn}
        onClick={(event) => {
          event.currentTarget.focus();
          onDelete();
        }}
        aria-label="Delete experience"
        data-tooltip="Delete experience"
        data-tooltip-position="left"
      >
        <Trash2 size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
