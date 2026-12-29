import { Draggable, Droppable } from "@hello-pangea/dnd";
import { CiCirclePlus, CiSquarePlus } from "react-icons/ci";
import { FaRegCircle } from "react-icons/fa";
import { FaRegSquareCheck } from "react-icons/fa6";
import { RxCross2 } from "react-icons/rx";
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
  const isRadio = field.type === "radio";
  const OptionIcon = isRadio ? FaRegCircle : FaRegSquareCheck;
  const AddIcon = isRadio ? CiCirclePlus : CiSquarePlus;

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
                      <RxCross2 />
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
        <AddIcon /> Add Option
      </button>
    </div>
  );
}
