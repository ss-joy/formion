import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useRef } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { toast } from "sonner";
import { Button, Input } from "~/components/ui";
import { createForm } from "~/server/forms.functions";
import styles from "./CreateFormDialog.module.css";
import { useAction } from "./useAction";

/** The "Create form" button and the dialog it opens. */
export function CreateFormDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const { run, isPending } = useAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = String(new FormData(event.currentTarget).get("title")).trim();
    if (!title) {
      toast.warning("Please pick a title for the form");
      return;
    }
    await run(async () => {
      const { id } = await createForm({ data: { title } });
      await navigate({
        to: "/dashboard/forms/$formId",
        params: { formId: id },
      });
    }, "Form created. Now add your questions.");
  }

  return (
    <>
      <Button icon={FiPlus} onClick={() => dialog.current?.showModal()}>
        Create form
      </Button>
      <dialog ref={dialog} className={styles.dialog} aria-label="Create a form">
        <form onSubmit={handleSubmit}>
          <header>
            <h2>Create a form</h2>
            <button
              type="button"
              className={styles.close}
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <FiX />
            </button>
          </header>
          <Input
            name="title"
            label="Title"
            placeholder="Team lunch"
            autoComplete="off"
          />
          <footer>
            <Button type="submit" disabled={isPending}>
              Create form
            </Button>
          </footer>
        </form>
      </dialog>
    </>
  );
}
