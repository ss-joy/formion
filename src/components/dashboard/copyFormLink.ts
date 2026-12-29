import { toast } from "sonner";

export async function copyFormLink(formId: string) {
  try {
    await navigator.clipboard.writeText(
      `${window.location.origin}/forms/${formId}`,
    );
    toast.success("Link copied. Send it to anyone who should answer.");
  } catch {
    toast.error("The link could not be copied.");
  }
}
