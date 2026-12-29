import { type FormEvent, useRef } from "react";
import { AiOutlinePlusCircle } from "react-icons/ai";
import { toast } from "sonner";
import { createForm } from "~/server/admin.functions";
import styles from "./CreateFormDialog.module.css";
import { Button, Input } from "./ui";
import { useAdminAction } from "./useAdminAction";

/** The "Create Form" button and the dialog it opens. */
export function CreateFormDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { run, isPending } = useAdminAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = String(new FormData(form).get("title")).trim();
    if (!title) {
      toast.warning("Please pick a title for the form");
      return;
    }
    if (await run(() => createForm({ data: { title } }), "New form is created.")) {
      form.reset();
      dialog.current?.close();
    }
  }

  return (
    <>
      <Button
        icon={AiOutlinePlusCircle}
        onClick={() => dialog.current?.showModal()}
      >
        Create Form
      </Button>
      <dialog ref={dialog} className={styles.dialog}>
        <form onSubmit={handleSubmit}>
          <header>
            <h2>Create New Form</h2>
            <button
              type="button"
              className={styles.close}
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              X
            </button>
          </header>
          <div className={styles.body}>
            <Input
              name="title"
              label="Enter a title for the form"
              placeholder="Enter form title"
              autoComplete="off"
            />
          </div>
          <footer>
            <Button type="submit" disabled={isPending}>
              Confirm Form
            </Button>
          </footer>
        </form>
      </dialog>
    </>
  );
}
