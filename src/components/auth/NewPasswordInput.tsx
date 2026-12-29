import { Input } from "~/components/ui";

/** 8 to 128 characters are also the limits of Better Auth on the server. */
export function NewPasswordInput({ label }: { label: string }) {
  return (
    <Input
      label={label}
      name="password"
      type="password"
      autoComplete="new-password"
      hint="At least 8 characters"
      minLength={8}
      maxLength={128}
      required
    />
  );
}
