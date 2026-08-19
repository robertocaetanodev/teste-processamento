"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";

export function MaskedInput({
  format,
  onChange,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "onChange"> & {
  format: (value: string) => string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      {...props}
      onChange={(event) => onChange(format(event.target.value))}
    />
  );
}
