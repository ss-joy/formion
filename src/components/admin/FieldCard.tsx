import { Draggable } from "@hello-pangea/dnd";
import { BsArrowsMove, BsFillTrash3Fill } from "react-icons/bs";
import { CiSettings } from "react-icons/ci";
import Select from "react-select";
import { type Field, type FieldType, hasOptions } from "~/lib/forms";
import styles from "./FieldCard.module.css";
import { OptionList } from "./OptionList";
import toggleStyles from "./ToggleSwitch.module.css";
import { Input } from "./ui";

const TYPE_LABELS: Record<FieldType, string> = {
  none: "None",
  text: "Short Answer",
  textarea: "Paragraph",
  number: "Number",
  email: "Email",
  radio: "Multiple Choice",
  checkbox: "Checkboxes",
  date: "Date",
  time: "Time",
  file: "File",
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

/** One field of the form in the editor. */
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
            aria-label="Move field"
          >
            <BsArrowsMove />
          </div>

          <div className={styles.body}>
            <div className={styles.texts}>
              <Input
                label="Please enter the name of the field"
                placeholder="Enter name for the field"
                value={field.name}
                onChange={(event) => onEdit({ name: event.target.value })}
              />
              <Input
                label="Enter optional info here..."
                placeholder="Enter optional info for the field"
                value={field.optionalText}
                onChange={(event) =>
                  onEdit({ optionalText: event.target.value })
                }
              />
              <Input
                label="Please enter placeholder for the field"
                placeholder="Enter a placeholder text"
                value={field.placeholder}
                onChange={(event) => onEdit({ placeholder: event.target.value })}
              />
            </div>

            <div className={styles.settings}>
              <div className={`${styles.setting} ${styles.heading}`}>
                <CiSettings /> Form Configurations
              </div>
              <Select
                instanceId={`type-${field.id}`}
                aria-label="Field type"
                options={typeChoices(field.type)}
                value={toChoice(field.type)}
                onChange={(choice) => choice && onChangeType(choice.value)}
              />
              <button
                type="button"
                role="switch"
                aria-checked={field.isRequired}
                className={`${styles.setting} ${styles.required}`}
                onClick={() => onEdit({ isRequired: !field.isRequired })}
              >
                Required
                <span className={toggleStyles.track}>
                  <span className={toggleStyles.ball} />
                </span>
              </button>
              <button
                type="button"
                className={`${styles.setting} ${styles.delete}`}
                onClick={onDelete}
              >
                Delete
                <BsFillTrash3Fill />
              </button>
            </div>
          </div>

          {hasOptions(field.type) && (
            <OptionList
              field={field}
              onEdit={onEdit}
              onAdd={onAddOption}
              onDelete={onDeleteOption}
            />
          )}
        </section>
      )}
    </Draggable>
  );
}
