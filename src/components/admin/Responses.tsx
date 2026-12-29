import { useMemo, useState } from "react";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { MdDeleteOutline } from "react-icons/md";
import Select from "react-select";
import {
  type Field,
  type Form,
  type FormResponse,
  hasOptions,
  parseCheckboxAnswer,
} from "~/lib/forms";
import { deleteResponse } from "~/server/admin.functions";
import { Answer } from "./Answer";
import { DoughnutChart } from "./DoughnutChart";
import styles from "./Responses.module.css";
import { Tabs } from "./ui";
import { useAdminAction } from "./useAdminAction";

export const VIEWS = ["all", "summary", "question", "individual"] as const;
type View = (typeof VIEWS)[number];

type ViewProps = { form: Form; responses: FormResponse[] };

type ResponsesProps = ViewProps & {
  view: View;
  onViewChange: (view: View) => void;
};

export function Responses({ form, responses, view, onViewChange }: ResponsesProps) {
  if (responses.length === 0) {
    return (
      <p className="message">This form does not have any response yet</p>
    );
  }

  const CurrentView = {
    all: AllResponses,
    summary: Summary,
    question: ByQuestion,
    individual: Individual,
  }[view];

  return (
    <>
      <Tabs
        tabs={[
          { value: "all", label: "All Responses" },
          { value: "summary", label: "Summary" },
          { value: "question", label: "Question" },
          { value: "individual", label: "Individual" },
        ]}
        active={view}
        onSelect={onViewChange}
      />
      <div className={styles.container}>
        <div className={styles.card}>
          <h1>{responses.length} Responses</h1>
        </div>
        <CurrentView form={form} responses={responses} />
      </div>
    </>
  );
}

/** The fields of one response with their answers, in the order of the form. */
function answersOf(response: FormResponse, form: Form) {
  return form.fields.flatMap((field) => {
    // Fields added after this response was sent have no answer
    const answer = response.answers.find(({ fieldId }) => fieldId === field.id);
    return answer ? [{ field, value: answer.value }] : [];
  });
}

/** Every answer to one field, one per response. */
function answersTo(field: Field, responses: FormResponse[]) {
  return responses.flatMap((response) =>
    response.answers
      .filter(({ fieldId }) => fieldId === field.id)
      .map(({ value }) => ({ responseId: response.id, value })),
  );
}

type PagerProps = {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
};

function Pager({ page, pageCount, onChange }: PagerProps) {
  return (
    <div className={styles.pager}>
      <button
        type="button"
        className={styles.iconButton}
        aria-label="Previous"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
      >
        <IoIosArrowBack />
      </button>
      <span>
        {page + 1} of {pageCount}
      </span>
      <button
        type="button"
        className={styles.iconButton}
        aria-label="Next"
        disabled={page >= pageCount - 1}
        onClick={() => onChange(page + 1)}
      >
        <IoIosArrowForward />
      </button>
    </div>
  );
}

function AllResponses({ form, responses }: ViewProps) {
  return responses.map((response, index) => (
    <section key={response.id} className={styles.stack}>
      <h1>Response : {index + 1}</h1>
      <div className={`${styles.card} ${styles.stack}`}>
        {answersOf(response, form).map(({ field, value }) => (
          <div key={field.id}>
            <strong>{field.name}</strong>:
            <Answer field={field} value={value} showOptions />
          </div>
        ))}
      </div>
    </section>
  ));
}

function Summary({ form, responses }: ViewProps) {
  return form.fields.map((field) => (
    <section key={field.id} className={styles.card}>
      <h1>{field.name}</h1>
      {hasOptions(field.type) ? (
        <OptionChart field={field} responses={responses} />
      ) : (
        answersTo(field, responses).map(({ responseId, value }) => (
          <div key={responseId} className={styles.answerBox}>
            <Answer field={field} value={value} />
          </div>
        ))
      )}
    </section>
  ));
}

/** How often each option of a radio or checkbox field was chosen. */
function OptionChart({
  field,
  responses,
}: {
  field: Field;
  responses: FormResponse[];
}) {
  const { labels, counts } = useMemo(() => {
    const chosen = answersTo(field, responses).flatMap(({ value }) =>
      field.type === "checkbox" ? parseCheckboxAnswer(value) : (value ?? []),
    );
    const labels = field.options.map((option) => option.name);
    return {
      labels,
      counts: labels.map((label) => chosen.filter((c) => c === label).length),
    };
  }, [field, responses]);

  return (
    <div className={styles.chart}>
      <DoughnutChart labels={labels} counts={counts} />
    </div>
  );
}

function ByQuestion({ form, responses }: ViewProps) {
  const [index, setIndex] = useState(0);
  const field = form.fields[index] ?? form.fields[0];
  if (!field) return null;

  const choices = form.fields.map(({ name }, value) => ({ value, label: name }));
  return (
    <section className={`${styles.card} ${styles.stack}`}>
      <Select
        instanceId="question"
        aria-label="Question"
        options={choices}
        value={choices[index]}
        onChange={(choice) => choice && setIndex(choice.value)}
      />
      <Pager page={index} pageCount={form.fields.length} onChange={setIndex} />
      <div>
        {answersTo(field, responses).map(({ responseId, value }) => (
          <div key={responseId} className={styles.answerBox}>
            <Answer field={field} value={value} showOptions />
          </div>
        ))}
      </div>
    </section>
  );
}

function Individual({ form, responses }: ViewProps) {
  const { run, isPending } = useAdminAction();
  const [selected, setSelected] = useState(0);
  // Deleting the last response moves back to the one before it
  const index = Math.min(selected, responses.length - 1);
  const response = responses[index];
  if (!response) return null;

  return (
    <>
      <div className={`${styles.card} ${styles.bar}`}>
        <Pager page={index} pageCount={responses.length} onChange={setSelected} />
        <button
          type="button"
          className={styles.iconButton}
          aria-label="Delete this response"
          disabled={isPending}
          onClick={() => run(() => deleteResponse({ data: response.id }))}
        >
          <MdDeleteOutline />
        </button>
      </div>
      {answersOf(response, form).map(({ field, value }) => (
        <section key={field.id} className={styles.card}>
          <h2>{field.name} :</h2>
          <Answer field={field} value={value} showOptions />
        </section>
      ))}
    </>
  );
}
