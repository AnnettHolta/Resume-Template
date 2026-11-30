"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  Cpu,
  Download,
  Ellipsis,
  RotateCcw,
  Stamp,
  Upload,
} from "lucide-react";
import styles from "./Toolbar.module.scss";

interface MobileActionsProps {
  canEdit?: boolean;
  canOpenMcp?: boolean;
  canExport?: boolean;
  isMcpConnected: boolean;
  onImport: () => void;
  onSave: () => void;
  onOpenMcp: () => void;
  onOpenWatermark?: () => void;
  onReset: () => void;
}

export function MobileActions({
  canEdit = true,
  canOpenMcp = canEdit,
  canExport = true,
  isMcpConnected,
  onImport,
  onSave,
  onOpenMcp,
  onOpenWatermark,
  onReset,
}: MobileActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const parent = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const firstAction = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useLayoutEffect(() => {
    if (isOpen) firstAction.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const dismissOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !parent.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [isOpen]);

  const closeAndFocus = () => {
    setIsOpen(false);
    trigger.current?.focus();
  };

  const actions = [
    { label: "Import JSON", Icon: Upload, run: onImport, enabled: canEdit },
    { label: "Save JSON", Icon: Download, run: onSave, enabled: canExport },
    {
      label: "MCP",
      Icon: Cpu,
      run: onOpenMcp,
      enabled: canOpenMcp,
      className: isMcpConnected ? styles.mobileConnected : undefined,
    },
    ...(onOpenWatermark
      ? [
          {
            label: "Watermark",
            Icon: Stamp,
            run: onOpenWatermark,
            enabled: canEdit,
          },
        ]
      : []),
    {
      label: "Reset",
      Icon: RotateCcw,
      run: onReset,
      enabled: canEdit,
      className: styles.mobileDestructive,
    },
  ].filter(({ enabled }) => enabled);

  return (
    <div
      ref={parent}
      className={styles.mobileActions}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          event.preventDefault();
          event.stopPropagation();
          closeAndFocus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={`${styles.pillBtn} ${styles.mobileTrigger}`}
        aria-label="More actions"
        aria-expanded={isOpen}
        aria-controls={panelId}
        disabled={actions.length === 0}
        onClick={() => {
          if (isOpen) closeAndFocus();
          else setIsOpen(true);
        }}
      >
        <Ellipsis size={20} aria-hidden="true" />
      </button>
      <div
        id={panelId}
        className={styles.mobilePanel}
        inert={!isOpen}
        aria-hidden={!isOpen}
      >
        {actions.map(({ label, Icon, run, className }, index) => (
          <button
            key={label}
            ref={index === 0 ? firstAction : undefined}
            type="button"
            className={className}
            onClick={() => {
              closeAndFocus();
              run();
            }}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
