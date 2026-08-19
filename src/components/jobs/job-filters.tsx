"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORY_OPTIONS } from "@/lib/constants";

export function JobFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const [key, value] of formData.entries()) {
      if (value) params.set(key, String(value));
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  const hasFilters = searchParams.toString().length > 0;

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      <Input
        name="q"
        placeholder="Buscar por título"
        defaultValue={searchParams.get("q") ?? ""}
        aria-label="Buscar por título"
      />
      <Input
        name="city"
        placeholder="Cidade"
        defaultValue={searchParams.get("city") ?? ""}
        aria-label="Cidade"
      />
      <Select
        name="category"
        defaultValue={searchParams.get("category") ?? undefined}
        onValueChange={(v) => updateParam("category", v)}
      >
        <SelectTrigger className="w-full" aria-label="Categoria">
          <SelectValue placeholder="Categoria" />
        </SelectTrigger>
        <SelectContent>
          {CATEGORY_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        name="date"
        type="date"
        defaultValue={searchParams.get("date") ?? ""}
        aria-label="Data"
      />
      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          <Search />
          Buscar
        </Button>
        {hasFilters ? (
          <Button type="button" variant="outline" onClick={() => router.push(pathname)}>
            Limpar
          </Button>
        ) : null}
      </div>
    </form>
  );
}
