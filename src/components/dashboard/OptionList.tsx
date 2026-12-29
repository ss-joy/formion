import { Draggable, Droppable } from "@hello-pangea/dnd";
import { FiCircle, FiPlus, FiSquare, FiX } from "react-icons/fi";
import type { Field } from "~/lib/forms";
import styles from "./OptionList.module.css";

type OptionListProps = {
  field: Field;
  onEdit: (changes: Partial<Field>) => void;
  onAdd: () => void;
  onDelete: (id: number) => void;
};

/** The options of a radio or checkbox field: rename, reorder, add and delete. */
export function OptionList({ field, onEdit, onAdd, onDelete }: OptionListProps) {
  const OptionIcon = field.type === "radio" ? FiCircle : FiSquare;

  const rename = (id: number, name: string) =>
    onEdit({
      options: field.options.map((option) =>
        option.id === id ? { ...option, name } : option,
      ),
    });

  return (
    <div>
      <Droppable droppableId={`options-${field.id}`} type={`options-${field.id}`}>
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps}>
            {field.options.map((option, index) => (
              <Draggable
                key={option.id}
                draggableId={`option-${option.id}`}
                index={index}
              >
                {(provided) => (
                  <div
                    className={styles.option}
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                  >
                    <span {...provided.dragHandleProps} aria-label="Move option">
                      <OptionIcon />
                    </span>
                    <input
                      aria-label="Option name"
                      value={option.name}
                      onChange={(event) => rename(option.id, event.target.value)}
                    />
                    <button
                      type="button"
                      aria-label={`Delete ${option.name}`}
                      onClick={() => onDelete(option.id)}
                    >
                      <FiX />
                    </button>
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
      <button type="button" className={styles.add} onClick={onAdd}>
        <FiPlus aria-hidden /> Add option
      </button>
    </div>
  );
}
