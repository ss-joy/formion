import { isRedirect, useRouter } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { toast } from "sonner";

/**
 * Runs a change on the server and then reloads the data on the page.
 * Resolves to true when the change succeeded.
 */
export function useAdminAction() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const run = useCallback(
    async (action: () => Promise<unknown>, successMessage?: string) => {
      setIsPending(true);
      try {
        await action();
        await router.invalidate();
        if (successMessage) toast.success(successMessage);
        return true;
      } catch (error) {
        // The session has expired
        if (isRedirect(error)) await router.navigate({ to: "/login" });
        else {
          console.error(error);
          toast.error("Something went wrong. Please try again.");
        }
        return false;
      } finally {
        setIsPending(false);
      }
    },
    [router],
  );

  return { run, isPending };
}
