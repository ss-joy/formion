import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "~/components/landing/LandingPage";
import { getCurrentUser } from "~/server/auth.functions";

export const Route = createFileRoute("/")({
  loader: async () => ({ isLoggedIn: Boolean(await getCurrentUser()) }),
  head: () => ({
    meta: [
      { title: "Formion: make a form and share it with a link" },
      {
        name: "description",
        content:
          "Formion is a form builder. Create a form, share its link, and read every answer in one place.",
      },
    ],
  }),
  component: () => <LandingPage {...Route.useLoaderData()} />,
});
