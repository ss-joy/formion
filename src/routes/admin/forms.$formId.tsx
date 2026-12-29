import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { FormEditor } from "~/components/admin/FormEditor";
import { Responses, VIEWS } from "~/components/admin/Responses";
import { Tabs } from "~/components/admin/ui";
import { getFormWithResponses } from "~/server/admin.functions";

export const Route = createFileRoute("/admin/forms/$formId")({
  params: {
    parse: ({ formId }) => {
      if (!/^[1-9]\d{0,8}$/.test(formId)) throw notFound();
      return { formId };
    },
  },
  validateSearch: z.object({
    tab: z.enum(["edit", "responses"]).optional().catch(undefined),
    view: z.enum(VIEWS).optional().catch(undefined),
  }),
  loader: ({ params }) => getFormWithResponses({ data: Number(params.formId) }),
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
      <Tabs
        tabs={[
          { value: "edit", label: "Edit and View" },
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
