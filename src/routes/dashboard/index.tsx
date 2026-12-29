import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FiLink, FiMoreHorizontal, FiTrash2 } from "react-icons/fi";
import { CreateFormDialog } from "~/components/dashboard/CreateFormDialog";
import { copyFormLink } from "~/components/dashboard/copyFormLink";
import styles from "~/components/dashboard/FormsList.module.css";
import { useAction } from "~/components/dashboard/useAction";
import { deleteForm, getForms } from "~/server/forms.functions";

export const Route = createFileRoute("/dashboard/")({
  loader: () => getForms(),
  component: FormsPage,
});

const count = (amount: number, noun: string) =>
  `${amount} ${noun}${amount === 1 ? "" : "s"}`;

function FormsPage() {
  const forms = Route.useLoaderData();
  const { run } = useAction();

  return (
    <>
      <header className={styles.header}>
        <h1>Your forms</h1>
        <CreateFormDialog />
      </header>

      {forms.length === 0 ? (
        <div className={styles.empty}>
          <h2>No forms yet</h2>
          <p>Create your first one, add a few questions and share its link.</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {forms.map((form) => (
            <li key={form.id} className={styles.sheet}>
              <Link to="/dashboard/forms/$formId" params={{ formId: form.id }}>
                {form.title}
              </Link>
              <p>
                {count(form.fields, "question")}
                <br />
                {count(form.responses, "response")}
              </p>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    className={styles.menuButton}
                    aria-label={`Options for ${form.title}`}
                  >
                    <FiMoreHorizontal />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    className={styles.menu}
                    align="end"
                    sideOffset={4}
                  >
                    <DropdownMenu.Item
                      className={styles.menuItem}
                      onSelect={() => copyFormLink(form.id)}
                    >
                      <FiLink aria-hidden /> Copy form link
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      className={`${styles.menuItem} ${styles.danger}`}
                      onSelect={() =>
                        run(() => deleteForm({ data: form.id }), "Form deleted")
                      }
                    >
                      <FiTrash2 aria-hidden /> Delete form
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
