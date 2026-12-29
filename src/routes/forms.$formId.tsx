import { createFileRoute } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { ResponseForm } from "~/components/public/ResponseForm";
import { getPublicForm } from "~/server/public.functions";

export const Route = createFileRoute("/forms/$formId")({
  // The date and time pickers only work in the browser, so only the data is loaded
  // on the server
  ssr: "data-only",
  loader: ({ params }) => getPublicForm({ data: params.formId }),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData?.title ?? "Formion" }],
  }),
  notFoundComponent: () => <p className="message">This form does not exist.</p>,
  component: FormPage,
});

function FormPage() {
  const form = Route.useLoaderData();
  return (
    <>
      <ResponseForm key={form.id} form={form} />
      <Toaster position="top-center" />
    </>
  );
}
