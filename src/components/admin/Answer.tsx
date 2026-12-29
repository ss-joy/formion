import { CiCircleMore, CiSquareCheck } from "react-icons/ci";
import { FcOk } from "react-icons/fc";
import { type Field, hasOptions, parseCheckboxAnswer } from "~/lib/forms";
import styles from "./Responses.module.css";

/** "2026-12-29" -> "Tue Dec 29 2026" */
const formatDate = (date: string) => new Date(`${date}T00:00`).toDateString();

/** "15:05" -> "3:05 PM" */
function formatTime(time: string) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function AnswerValue({ field, value }: { field: Field; value: string }) {
  switch (field.type) {
    case "checkbox":
      return parseCheckboxAnswer(value).map((name) => (
        <span key={name} className={styles.chosen}>
          {name}
        </span>
      ));
    case "date":
      return formatDate(value);
    case "time":
      return formatTime(value);
    case "file":
      return (
        <a
          href={`/api/files/${value}`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.fileLink}
        >
          Go to file
        </a>
      );
    default:
      return value;
  }
}

type AnswerProps = {
  field: Field;
  value: string | null;
  /** Also list every option of a radio or checkbox field. */
  showOptions?: boolean;
};

/** One answer, shown the same way in every view of the responses. */
export function Answer({ field, value, showOptions = false }: AnswerProps) {
  const OptionIcon = field.type === "radio" ? CiCircleMore : CiSquareCheck;
  return (
    <>
      <div className={styles.answer}>
        {value ? (
          <>
            <FcOk />
            <AnswerValue field={field} value={value} />
          </>
        ) : (
          "Left Blank"
        )}
      </div>
      {showOptions && hasOptions(field.type) && (
        <>
          <hr />
          {field.options.map((option) => (
            <div key={option.id} className={styles.option}>
              <OptionIcon /> {option.name}
            </div>
          ))}
        </>
      )}
    </>
  );
}
