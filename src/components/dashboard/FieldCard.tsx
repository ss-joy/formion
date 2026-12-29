import { Draggable } from "@hello-pangea/dnd";
import { FiMove, FiTrash2 } from "react-icons/fi";
import Select from "react-select";
import { Button, Input, selectTheme } from "~/components/ui";
import { type Field, type FieldType, hasOptions } from "~/lib/forms";
import styles from "./FieldCard.module.css";
import { OptionList } from "./OptionList";

const TYPE_LABELS: Record<FieldType, string> = {
  none: "None",
  text: "Short answer",
  textarea: "Paragraph",
  number: "Number",
  email: "Email",
  radio: "Multiple choice",
  checkbox: "Checkboxes",
  date: "Date",
  time: "Time",
  file: "File upload",
};

/** A type can only change into one that existing answers still fit in. */
const INTERCHANGEABLE: FieldType[][] = [
  ["text", "textarea", "number", "email"],
  ["radio", "checkbox"],
  ["date"],
  ["time"],
  ["file"],
];

const toChoice = (type: FieldType) => ({ value: type, label: TYPE_LABELS[type] });

function typeChoices(type: FieldType) {
  const types =
    INTERCHANGEABLE.find((group) => group.includes(type)) ??
    (Object.keys(TYPE_LABELS) as FieldType[]);
  return types.map(toChoice);
}

type FieldCardProps = {
  field: Field;
  index: number;
  onEdit: (changes: Partial<Field>) => void;
  onChangeType: (type: FieldType) => void;
  onDelete: () => void;
  onAddOption: () => void;
  onDeleteOption: (id: number) => void;
};

/** One question of the form in the editor. */
export function FieldCard({
  field,
  index,
  onEdit,
  onChangeType,
  onDelete,
  onAddOption,
  onDeleteOption,
}: FieldCardProps) {
  return (
    <Draggable draggableId={`field-${field.id}`} index={index}>
      {(provided) => (
        <section
          className={styles.card}
          ref={provided.innerRef}
          {...provided.draggableProps}
        >
          <div
            className={styles.handle}
            {...provided.dragHandleProps}
            aria-label="Move question"
          >
            <FiMove />
          </div>

          <div className={styles.name}>
            <Input
              label="Question"
              placeholder="Your name"
              value={field.name}
              onChange={(event) => onEdit({ name: event.target.value })}
            />
            <div className={styles.type}>
              Type
              <Select
                instanceId={`type-${field.id}`}
                aria-label="Question type"
                theme={selectTheme}
                options={typeChoices(field.type)}
                value={toChoice(field.type)}
                onChange={(choice) => choice && onChangeType(choice.value)}
              />
            </div>
          </div>
          <div className={styles.details}>
            <Input
              label="Extra info (optional)"
              placeholder="Shown under the question"
              value={field.optionalText}
              onChange={(event) => onEdit({ optionalText: event.target.value })}
            />
            <Input
              label="Placeholder (optional)"
              placeholder="Shown inside the empty box"
              value={field.placeholder}
              onChange={(event) => onEdit({ placeholder: event.target.value })}
            />
          </div>

          {hasOptions(field.type) && (
            <OptionList
              field={field}
              onEdit={onEdit}
              onAdd={onAddOption}
              onDelete={onDeleteOption}
            />
          )}

          <div className={styles.actions}>
            <button
              type="button"
              role="switch"
              aria-checked={field.isRequired}
              className={styles.required}
              onClick={() => onEdit({ isRequired: !field.isRequired })}
            >
              <span className={styles.track} />
              Required
            </button>
            <Button icon={FiTrash2} look="danger" onClick={onDelete}>
              Delete
            </Button>
          </div>
        </section>
      )}
    </Draggable>
  );
}
