import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BsThreeDotsVertical } from "react-icons/bs";
import { toast } from "sonner";
import { CreateFormDialog } from "~/components/admin/CreateFormDialog";
import styles from "~/components/admin/FormsList.module.css";
import { PageHeader } from "~/components/admin/ui";
import { useAdminAction } from "~/components/admin/useAdminAction";
import { deleteForm, getForms } from "~/server/admin.functions";

export const Route = createFileRoute("/admin/")({
  loader: () => getForms(),
  component: FormsPage,
});

function FormsPage() {
  const forms = Route.useLoaderData();
  const { run } = useAdminAction();

  async function copyLink(formId: number) {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/forms/${formId}`,
      );
      toast.success("Form link copied successfully");
    } catch {
      toast.error("The link could not be copied.");
    }
  }

  return (
    <>
      <PageHeader title="Forms" subtitle="You can create forms here">
        <CreateFormDialog />
      </PageHeader>
      <PageHeader title="Available forms" />

      {forms.length === 0 && (
        <p className="message">Please create a form to use first.</p>
      )}
      <div className={styles.formListContainer}>
        {forms.map((form) => (
          <div className={styles.formListItem} key={form.id}>
            <Link to="/admin/forms/$formId" params={{ formId: String(form.id) }}>
              {form.title}
            </Link>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className={styles.IconButton}
                  aria-label={`Options for ${form.title}`}
                >
                  <BsThreeDotsVertical />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  className={styles.DropdownMenuContent}
                  sideOffset={5}
                >
                  <DropdownMenu.Item
                    className={styles.DropdownMenuItem}
                    onSelect={() => copyLink(form.id)}
                  >
                    Copy Form Link
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator
                    className={styles.DropdownMenuSeparator}
                  />
                  <DropdownMenu.Item
                    className={`${styles.DropdownMenuItem} ${styles.dangerZone}`}
                    onSelect={() =>
                      run(
                        () => deleteForm({ data: form.id }),
                        "Form deleted successfully",
                      )
                    }
                  >
                    Delete Form
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        ))}
      </div>
    </>
  );
}
