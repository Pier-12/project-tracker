"use client";

import { useFormStatus } from "react-dom";
import { Button } from "./ui";

type Props = React.ComponentProps<typeof Button> & { pendingLabel?: string };

export default function SubmitButton({
  children,
  pendingLabel,
  ...props
}: Props) {
  const { pending } = useFormStatus();

  return (
    <Button {...props} type="submit" disabled={pending || props.disabled}>
      {pending && (
        <span
          className="mr-2 size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {pending ? (pendingLabel ?? children) : children}
    </Button>
  );
}
