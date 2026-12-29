import { createFileRoute, notFound } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { ResponseForm } from "~/components/public/ResponseForm";
import { getPublicForm } from "~/server/public.functions";
import publicCss from "~/styles/public.css?url";

export const Route = createFileRoute("/forms/$formId")({
  // The date and time pickers only work in the browser, so only the data is loaded
  // on the server
  ssr: "data-only",
  params: {
    parse: ({ formId }) => {
      if (!/^[1-9]\d{0,8}$/.test(formId)) throw notFound();
      return { formId };
    },
  },
  loader: ({ params }) => getPublicForm({ data: Number(params.formId) }),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData?.title ?? "Formion" }],
    links: [{ rel: "stylesheet", href: publicCss }],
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
