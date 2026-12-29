import { createFileRoute, Link } from "@tanstack/react-router";
import { FiArrowLeft, FiExternalLink, FiLink } from "react-icons/fi";
import { z } from "zod";
import { copyFormLink } from "~/components/dashboard/copyFormLink";
import styles from "~/components/dashboard/FormPage.module.css";
import { FormEditor } from "~/components/dashboard/FormEditor";
import { Responses, VIEWS } from "~/components/dashboard/Responses";
import { Button, Tabs } from "~/components/ui";
import { getFormWithResponses } from "~/server/forms.functions";

export const Route = createFileRoute("/dashboard/forms/$formId")({
  validateSearch: z.object({
    tab: z.enum(["edit", "responses"]).optional().catch(undefined),
    view: z.enum(VIEWS).optional().catch(undefined),
  }),
  loader: ({ params }) => getFormWithResponses({ data: params.formId }),
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.form.title ?? "Form"} | Formion` }],
  }),
  notFoundComponent: () => (
    <p className="message">This form does not exist anymore.</p>
  ),
  component: FormPage,
});

function FormPage() {
  const { form, responses } = Route.useLoaderData();
  const { tab = "edit", view = "all" } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <>
      <Link to="/dashboard" className={styles.back}>
        <FiArrowLeft aria-hidden /> Your forms
      </Link>
      <header className={styles.header}>
        <h1>{form.title}</h1>
        <div>
          <Link
            to="/forms/$formId"
            params={{ formId: form.id }}
            target="_blank"
            className={styles.open}
          >
            Open form <FiExternalLink aria-hidden />
          </Link>
          <Button icon={FiLink} look="quiet" onClick={() => copyFormLink(form.id)}>
            Copy form link
          </Button>
        </div>
      </header>
      <Tabs
        tabs={[
          { value: "edit", label: "Questions" },
          { value: "responses", label: `Responses (${responses.length})` },
        ]}
        active={tab}
        onSelect={(tab) => navigate({ search: { tab, view } })}
      />
      {/* Hidden instead of removed, so unsaved changes survive switching tabs */}
      <div hidden={tab !== "edit"}>
        <FormEditor key={form.id} form={form} />
      </div>
      {tab === "responses" && (
        <Responses
          form={form}
          responses={responses}
          view={view}
          onViewChange={(view) => navigate({ search: { tab, view } })}
        />
      )}
    </>
  );
}
