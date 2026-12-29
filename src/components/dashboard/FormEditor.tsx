import {
  DragDropContext,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import { useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { toast } from "sonner";
import { Button, Input } from "~/components/ui";
import type { Field, Form } from "~/lib/forms";
import {
  addField,
  addOption,
  changeFieldType,
  deleteField,
  deleteForm,
  deleteOption,
  saveForm,
} from "~/server/forms.functions";
import { FieldCard } from "./FieldCard";
import styles from "./FormEditor.module.css";
import { useAction } from "./useAction";

/** Keeps the order and text of `draft`, but adds and removes the items `saved` has. */
function mergeItems<T extends { id: number }>(
  saved: T[],
  draft: T[],
  mergeItem: (saved: T, draft: T) => T,
) {
  const savedById = new Map(saved.map((item) => [item.id, item]));
  const draftIds = new Set(draft.map((item) => item.id));
  return [
    ...draft.flatMap((item) => {
      const match = savedById.get(item.id);
      return match ? [mergeItem(match, item)] : [];
    }),
    ...saved.filter((item) => !draftIds.has(item.id)),
  ];
}

/**
 * Adding, deleting and changing the type of things is saved right away. This puts
 * those changes in the draft without losing text that has not been saved yet.
 */
function mergeForm(saved: Form, draft: Form): Form {
  return {
    ...draft,
    fields: mergeItems(saved.fields, draft.fields, (savedField, field) => ({
      ...field,
      type: savedField.type,
      options: mergeItems(savedField.options, field.options, (_, option) => option),
    })),
  };
}

function move<T>(items: T[], from: number, to: number) {
  const result = [...items];
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
}

export function FormEditor({ form }: { form: Form }) {
  const navigate = useNavigate();
  const { run, isPending } = useAction();

  const [draft, setDraft] = useState(form);
  const [isEdited, setIsEdited] = useState(false);
  const [previousForm, setPreviousForm] = useState(form);
  // Counts edits, to notice typing that happens while a save is still running
  const edits = useRef(0);

  // The server sent a newer version of the form
  if (form !== previousForm) {
    setPreviousForm(form);
    setDraft(isEdited ? mergeForm(form, draft) : form);
  }

  function edit(update: (form: Form) => Form) {
    edits.current += 1;
    setDraft(update);
    setIsEdited(true);
  }

  const editField = (id: number, changes: Partial<Field>) =>
    edit((form) => ({
      ...form,
      fields: form.fields.map((field) =>
        field.id === id ? { ...field, ...changes } : field,
      ),
    }));

  function handleDrop({ source, destination }: DropResult) {
    if (!destination || source.index === destination.index) return;

    if (source.droppableId === "fields") {
      edit((form) => ({
        ...form,
        fields: move(form.fields, source.index, destination.index),
      }));
    } else {
      // Options can only be moved inside their own field
      const field = draft.fields.find(
        ({ id }) => `options-${id}` === source.droppableId,
      );
      if (!field) return;
      editField(field.id, {
        options: move(field.options, source.index, destination.index),
      });
    }
  }

  async function handleSave() {
    if (!draft.title.trim()) {
      toast.warning("Please pick a title for the form");
      return;
    }
    const editsBeforeSave = edits.current;
    await run(async () => {
      await saveForm({ data: draft });
      if (edits.current === editsBeforeSave) setIsEdited(false);
    }, "Changes saved");
  }

  async function handleDeleteForm() {
    try {
      await deleteForm({ data: form.id });
      await navigate({ to: "/dashboard" });
    } catch (error) {
      console.error(error);
      toast.error("The form could not be deleted.");
    }
  }

  return (
    <>
      <div className={styles.title}>
        <Input
          label="Form title"
          placeholder="Enter form title here"
          value={draft.title}
          onChange={(event) => {
            const title = event.target.value;
            edit((form) => ({ ...form, title }));
          }}
        />
      </div>

      {draft.fields.length === 0 && (
        <p className="message">This form has no questions yet. Add the first one.</p>
      )}
      <DragDropContext onDragEnd={handleDrop}>
        <Droppable droppableId="fields" type="fields">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps}>
              {draft.fields.map((field, index) => (
                <FieldCard
                  key={field.id}
                  field={field}
                  index={index}
                  onEdit={(changes) => editField(field.id, changes)}
                  onChangeType={(type) =>
                    run(() => changeFieldType({ data: { id: field.id, type } }))
                  }
                  onDelete={() =>
                    run(() => deleteField({ data: field.id }), "Question deleted")
                  }
                  onAddOption={() => run(() => addOption({ data: field.id }))}
                  onDeleteOption={(id) => run(() => deleteOption({ data: id }))}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <button
        type="button"
        className={styles.add}
        disabled={isPending}
        onClick={() => run(() => addField({ data: form.id }))}
      >
        <FiPlus aria-hidden /> Add question
      </button>

      <div className={styles.delete}>
        <Button
          icon={FiTrash2}
          look="danger"
          disabled={isPending}
          onClick={handleDeleteForm}
        >
          Delete form
        </Button>
      </div>

      {isEdited && (
        <div className={styles.save}>
          <span>You have unsaved changes</span>
          <Button disabled={isPending} onClick={handleSave}>
            Save changes
          </Button>
        </div>
      )}
    </>
  );
}
