"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import type { SkillsDisplayMode } from "@/types/resume";
import { findSkillCatalogItem } from "@/data/skillsCatalog";
import { mergeExperienceAndCustomSkills } from "@/lib/skillUtils";
import { GeneralConfirmModal } from "@/components/GeneralConfirmModal/GeneralConfirmModal";
import { SkillAutocomplete } from "./SkillAutocomplete";
import { SkillIcon } from "./SkillIcon";
import styles from "./SkillsSection.module.scss";

const DISPLAY_MODES: Array<{
  mode: SkillsDisplayMode;
  label: string;
  tooltip: string;
}> = [
  {
    mode: "all",
    label: "All",
    tooltip: "Show skills under each role and in Skills",
  },
  {
    mode: "per-role",
    label: "Per-Role",
    tooltip: "Show skills only under each role (hide Skills section)",
  },
  {
    mode: "skills",
    label: "Skills",
    tooltip: "Show skills only in the Skills section",
  },
];

interface SkillsSectionProps {
  skills: string[];
  experienceSkills?: string[];
  skillsDisplay?: SkillsDisplayMode;
  onChangeSkillsDisplay?: (mode: SkillsDisplayMode) => void;
  onChange: (nextSkills: string[]) => void;
  canEdit?: boolean;
}

export function SkillsSection({
  skills,
  experienceSkills,
  skillsDisplay = "all",
  onChangeSkillsDisplay,
  onChange,
  canEdit = true,
}: SkillsSectionProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [pendingDeleteSkill, setPendingDeleteSkill] = useState<string | null>(
    null,
  );
  const [animatedSkills, setAnimatedSkills] = useState<Set<string>>(
    () => new Set(),
  );
  const [isReordering, setIsReordering] = useState(false);
  const [positionMessage, setPositionMessage] = useState("");
  const moveFocus = useRef<HTMLButtonElement | null>(null);

  useLayoutEffect(() => {
    moveFocus.current?.focus({ preventScroll: true });
    moveFocus.current = null;
  }, [skills]);

  const isCategorySorted = experienceSkills !== undefined;

  const { displayedSkills, experienceSkillSet } = useMemo(() => {
    if (!isCategorySorted) {
      return {
        displayedSkills: skills,
        experienceSkillSet: new Set<string>(),
      };
    }
    const merged = mergeExperienceAndCustomSkills(experienceSkills, skills);
    return {
      displayedSkills: merged.allSkills,
      experienceSkillSet: merged.experienceSkillSet,
    };
  }, [isCategorySorted, experienceSkills, skills]);

  const normalizedExisting = useMemo(
    () => new Set(displayedSkills.map((s) => s.trim().toLowerCase())),
    [displayedSkills],
  );

  const handleAddSkill = (resolvedSkill: string) => {
    if (normalizedExisting.has(resolvedSkill.toLowerCase())) return;
    setAnimatedSkills((prev) => {
      const next = new Set(prev);
      next.add(resolvedSkill);
      return next;
    });
    onChange([...skills, resolvedSkill]);
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    onChange(skills.filter((s) => s !== skillToRemove));
  };

  const handleReorderSkill = (
    fromIndex: number,
    toIndex: number,
    control?: HTMLButtonElement,
  ) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= skills.length)
      return;
    const next = [...skills];
    const [moved] = next.splice(fromIndex, 1);
    if (moved === undefined) return;
    next.splice(toIndex, 0, moved);
    moveFocus.current = control ?? null;
    onChange(next);
    setPositionMessage(
      `${moved} moved to position ${toIndex + 1} of ${skills.length}.`,
    );
  };

  const isSectionHidden = skillsDisplay === "per-role";

  return (
    <section
      className={`${styles.section} ${
        isSectionHidden || displayedSkills.length === 0 ? "no-print" : ""
      }`}
      aria-labelledby="skills-heading"
    >
      <div className={styles.header}>
        <h2 id="skills-heading" className={styles.heading}>
          Skills
        </h2>
        <div className={`${styles.headerControls} no-print`}>
          {!isCategorySorted &&
            !isSectionHidden &&
            (displayedSkills.length > 1 || isReordering) && (
              <button
                type="button"
                className={styles.reorderToggle}
                aria-pressed={isReordering}
                onClick={() => setIsReordering(!isReordering)}
              >
                Reorder skills
              </button>
            )}
          {onChangeSkillsDisplay && (
            <div
              className={styles.modeSwitch}
              role="group"
              aria-label="Skills display mode"
            >
              {DISPLAY_MODES.map(({ mode, label, tooltip }) => (
                <button
                  key={mode}
                  type="button"
                  className={styles.modeBtn}
                  aria-pressed={skillsDisplay === mode}
                  disabled={!canEdit}
                  data-tooltip={tooltip}
                  data-tooltip-position="top"
                  onClick={() => onChangeSkillsDisplay(mode)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className={`${styles.announcement} no-print`} role="status">
        {positionMessage}
      </div>

      {isSectionHidden ? (
        <p className={`${styles.hiddenHint} no-print`}>
          Skills section hidden — skills are shown per role only.
        </p>
      ) : (
        <>
          <ul
            className={`${styles.skillList} ${isReordering ? styles.reordering : ""}`}
          >
            {displayedSkills.map((skill, idx) => {
              const catalogItem = findSkillCatalogItem(skill);
              const lowercaseSkill = skill.toLowerCase();
              const isFromExperience = experienceSkillSet.has(lowercaseSkill);
              const shouldAnimate = animatedSkills.has(skill);
              const isDragging = draggedIndex === idx;
              const isDropTarget =
                dragOverIndex === idx &&
                draggedIndex !== null &&
                draggedIndex !== idx;
              return (
                <li
                  key={lowercaseSkill}
                  draggable={canEdit && !isReordering && !isCategorySorted}
                  aria-label={lowercaseSkill}
                  data-skill={lowercaseSkill}
                  onDragStart={(e) => {
                    setDraggedIndex(idx);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", skill);
                  }}
                  onDragOver={(e) => {
                    if (!canEdit) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (dragOverIndex !== idx) {
                      setDragOverIndex(idx);
                    }
                  }}
                  onDrop={(e) => {
                    if (!canEdit) return;
                    e.preventDefault();
                    if (draggedIndex !== null) {
                      handleReorderSkill(draggedIndex, idx);
                    }
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`${styles.skillTag} ${
                    shouldAnimate ? styles.skillTagEnter : ""
                  } ${isDragging ? styles.skillTagDragging : ""} ${
                    isDropTarget ? styles.skillTagDropTarget : ""
                  }`}
                >
                  {catalogItem && (
                    <SkillIcon
                      iconUrl={catalogItem.iconUrl}
                      fallbackKind={catalogItem.fallbackKind}
                      label={lowercaseSkill}
                      size={14}
                    />
                  )}
                  <span className={styles.skillName}>{skill}</span>
                  {isReordering ? (
                    <div className={`${styles.moveActions} no-print`}>
                      <button
                        type="button"
                        aria-label={`Move ${skill} earlier`}
                        aria-disabled={idx === 0}
                        onClick={(event) =>
                          handleReorderSkill(idx, idx - 1, event.currentTarget)
                        }
                      >
                        <ArrowUp size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${skill} later`}
                        aria-disabled={idx === skills.length - 1}
                        onClick={(event) =>
                          handleReorderSkill(idx, idx + 1, event.currentTarget)
                        }
                      >
                        <ArrowDown size={16} aria-hidden="true" />
                      </button>
                    </div>
                  ) : !isFromExperience ? (
                    <button
                      type="button"
                      className={`${styles.removeBtn} no-print`}
                      onClick={(event) => {
                        event.currentTarget.focus();
                        setPendingDeleteSkill(skill);
                      }}
                      aria-label={`remove ${lowercaseSkill}`}
                    >
                      <X size={12} aria-hidden="true" />
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <SkillAutocomplete
            existingSkills={normalizedExisting}
            onAddSkill={handleAddSkill}
          />
        </>
      )}

      <GeneralConfirmModal
        isOpen={pendingDeleteSkill !== null}
        title="Remove Skill?"
        description={`Are you sure you want to remove "${pendingDeleteSkill ?? ""}" from your skills?`}
        confirmLabel="Remove"
        cancelLabel="Cancel"
        isDestructive
        onCancel={() => setPendingDeleteSkill(null)}
        onConfirm={() => {
          if (pendingDeleteSkill) {
            handleRemoveSkill(pendingDeleteSkill);
          }
          setPendingDeleteSkill(null);
        }}
      />
    </section>
  );
}
