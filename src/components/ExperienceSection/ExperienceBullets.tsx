"use client";

import { useEffect, useRef, useState } from "react";
import { GripVertical, Plus, X } from "lucide-react";
import { GeneralConfirmModal } from "@/components/GeneralConfirmModal/GeneralConfirmModal";
import styles from "./ExperienceBullets.module.scss";

interface ExperienceBulletsProps {
  itemId: string;
  bullets: string[];
  canEdit?: boolean;
  onChangeBullets: (nextBullets: string[], commitNow?: boolean) => void;
  onBlurCommit: () => void;
}

export function ExperienceBullets({
  itemId,
  bullets,
  canEdit = true,
  onChangeBullets,
  onBlurCommit,
}: ExperienceBulletsProps) {
  const bulletRefs = useRef<Array<HTMLTextAreaElement | null>>([]);
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(
    null,
  );
  const [armedIndex, setArmedIndex] = useState<number | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const canReorder = canEdit && bullets.length > 1;

  useEffect(() => {
    if (armedIndex === null) return;
    const reset = () => setArmedIndex(null);
    window.addEventListener("pointerup", reset);
    window.addEventListener("pointercancel", reset);
    return () => {
      window.removeEventListener("pointerup", reset);
      window.removeEventListener("pointercancel", reset);
    };
  }, [armedIndex]);

  const reorderBullet = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= bullets.length) {
      return;
    }
    const next = [...bullets];
    const [moved] = next.splice(fromIndex, 1);
    if (moved === undefined) return;
    next.splice(toIndex, 0, moved);
    onChangeBullets(next, true);
  };

  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  const addBulletAt = (index: number) => {
    const next = [...bullets];
    next.splice(index, 0, "");
    onChangeBullets(next, false);
    requestAnimationFrame(() => {
      bulletRefs.current[index]?.focus();
    });
  };

  const removeBulletAt = (index: number, focusPrevious = false) => {
    const next = bullets.filter((_, idx) => idx !== index);
    onChangeBullets(next, true);
    if (focusPrevious && index > 0) {
      requestAnimationFrame(() => {
        bulletRefs.current[index - 1]?.focus();
      });
    }
  };

  return (
    <>
      <ul
        className={`${styles.bullets} ${
          bullets.every((b) => !b.trim()) ? "no-print" : ""
        }`}
      >
        {bullets.map((bullet, idx) => (
          <li
            key={`${itemId}-b-${idx}`}
            className={`${styles.bulletItem} ${
              !bullet.trim() ? "no-print" : ""
            } ${draggedIndex === idx ? styles.bulletDragging : ""} ${
              dragOverIndex === idx &&
              draggedIndex !== null &&
              draggedIndex !== idx
                ? styles.bulletDropTarget
                : ""
            }`}
            draggable={canReorder && armedIndex === idx}
            onPointerDown={(e) => {
              if (!canReorder) return;
              const target = e.target as HTMLElement | null;
              setArmedIndex(
                target?.closest("[data-bullet-drag-handle]") ? idx : null,
              );
            }}
            onDragStart={(e) => {
              e.stopPropagation();
              const target = e.target as HTMLElement | null;
              if (
                target?.closest("input, textarea, select, [contenteditable]")
              ) {
                e.preventDefault();
                return;
              }
              setDraggedIndex(idx);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", `${itemId}-b-${idx}`);
            }}
            onDragOver={(e) => {
              if (!canReorder || draggedIndex === null) return;
              e.preventDefault();
              e.stopPropagation();
              e.dataTransfer.dropEffect = "move";
              if (dragOverIndex !== idx) {
                setDragOverIndex(idx);
              }
            }}
            onDrop={(e) => {
              if (!canReorder || draggedIndex === null) return;
              e.preventDefault();
              e.stopPropagation();
              reorderBullet(draggedIndex, idx);
              setDraggedIndex(null);
              setDragOverIndex(null);
              setArmedIndex(null);
            }}
            onDragEnd={(e) => {
              e.stopPropagation();
              setDraggedIndex(null);
              setDragOverIndex(null);
              setArmedIndex(null);
            }}
          >
            <span className={styles.bulletDot} aria-hidden="true">
              •
            </span>
            <textarea
              ref={(el) => {
                bulletRefs.current[idx] = el;
                resizeTextarea(el);
              }}
              rows={1}
              className={`${styles.bulletInput} no-print`}
              value={bullet}
              onChange={(e) => {
                const next = [...bullets];
                next[idx] = e.target.value;
                onChangeBullets(next, false);
                resizeTextarea(e.currentTarget);
              }}
              onBlur={onBlurCommit}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  addBulletAt(idx + 1);
                } else if (
                  e.key === "Backspace" &&
                  bullet === "" &&
                  bullets.length > 1
                ) {
                  e.preventDefault();
                  removeBulletAt(idx, true);
                }
              }}
              placeholder="Describe an achievement or responsibility..."
              aria-label={`Experience highlight ${idx + 1}`}
            />
            <span className={styles.bulletPrintText}>{bullet}</span>
            <div className={`${styles.bulletActions} no-print`}>
              {canReorder && (
                <span
                  className={styles.dragBulletHandle}
                  role="img"
                  data-bullet-drag-handle="true"
                  aria-label="Drag to reorder point"
                  data-tooltip="Drag to reorder"
                  data-tooltip-position="left"
                >
                  <GripVertical size={13} aria-hidden="true" />
                </span>
              )}
              <button
                type="button"
                className={styles.removeBulletBtn}
                onClick={(event) => {
                  event.currentTarget.focus();
                  setPendingDeleteIndex(idx);
                }}
                aria-label="Remove bullet"
                data-tooltip="Remove point"
                data-tooltip-position="left"
              >
                <X size={13} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={`${styles.addBulletBtn} no-print`}
        onClick={() => addBulletAt(bullets.length)}
      >
        <Plus size={13} />
        <span>Add point</span>
      </button>

      <GeneralConfirmModal
        isOpen={pendingDeleteIndex !== null}
        title="Delete Bullet Point?"
        description="Are you sure you want to remove this highlight?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDestructive
        onCancel={() => setPendingDeleteIndex(null)}
        onConfirm={() => {
          if (pendingDeleteIndex !== null) {
            removeBulletAt(pendingDeleteIndex);
          }
          setPendingDeleteIndex(null);
        }}
      />
    </>
  );
}
