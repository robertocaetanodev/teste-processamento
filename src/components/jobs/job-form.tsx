"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { CATEGORY_OPTIONS } from "@/lib/constants";
import { createJobAction, updateJobAction } from "@/lib/actions/job-actions";
import { jobSchema, type JobInput } from "@/lib/validations/job";

type FormValues = {
  title: string;
  category: JobInput["category"] | "";
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  address: string;
  city: string;
  paymentValue: string;
  paymentInfo: string;
  positions: string;
  dressCode: string;
  requirements: string[];
  minAge: string;
};

const emptyValues: FormValues = {
  title: "",
  category: "",
  description: "",
  date: "",
  startTime: "",
  endTime: "",
  address: "",
  city: "",
  paymentValue: "",
  paymentInfo: "",
  positions: "1",
  dressCode: "",
  requirements: [],
  minAge: "",
};

export function JobForm({
  jobId,
  defaultValues,
}: {
  jobId?: string;
  defaultValues?: Partial<FormValues>;
}) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [requirementDraft, setRequirementDraft] = React.useState("");

  const form = useForm<FormValues>({
    defaultValues: { ...emptyValues, ...defaultValues },
  });

  const requirements = form.watch("requirements");

  function addRequirement() {
    const value = requirementDraft.trim();
    if (!value) return;
    form.setValue("requirements", [...requirements, value]);
    setRequirementDraft("");
  }

  function removeRequirement(index: number) {
    form.setValue(
      "requirements",
      requirements.filter((_, i) => i !== index),
    );
  }

  async function onSubmit(values: FormValues) {
    const parsed = jobSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FormValues | undefined;
        if (field) form.setError(field, { message: issue.message });
      }
      toast.error(parsed.error.issues[0]?.message ?? "Verifique os dados informados.");
      return;
    }

    setIsSubmitting(true);
    const result = jobId
      ? await updateJobAction(jobId, values)
      : await createJobAction(values);
    setIsSubmitting(false);

    if (result && "error" in result) {
      toast.error(result.error);
      return;
    }

    if (jobId) {
      toast.success("Bico atualizado com sucesso!");
      router.push(`/empresa/vagas/${jobId}`);
      router.refresh();
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Garçom para evento" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CATEGORY_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea rows={5} placeholder="Descreva as atividades do bico" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Data e horário</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-3">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="startTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hora inicial</FormLabel>
                  <FormControl>
                    <Input type="time" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="endTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hora final</FormLabel>
                  <FormControl>
                    <Input type="time" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Local</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Endereço</FormLabel>
                  <FormControl>
                    <Input placeholder="Rua, número, bairro" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cidade</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Brasília/DF" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pagamento e vagas</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="paymentValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor (R$)</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" step="0.01" placeholder="150.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="positions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantidade de trabalhadores</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paymentInfo"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Informações sobre o pagamento (opcional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Pagamento em dinheiro ao final do evento" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Requisitos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <FormField
              control={form.control}
              name="dressCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vestimenta (opcional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Camisa preta e calça preta" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="minAge"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Idade mínima (opcional)</FormLabel>
                  <FormControl>
                    <Input type="number" min="14" placeholder="18" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormItem>
              <FormLabel>Outros requisitos</FormLabel>
              <div className="flex gap-2">
                <Input
                  value={requirementDraft}
                  onChange={(e) => setRequirementDraft(e.target.value)}
                  placeholder="Ex: Experiência anterior"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addRequirement();
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={addRequirement}>
                  <Plus />
                </Button>
              </div>
              {requirements.length > 0 ? (
                <ul className="mt-2 space-y-1.5">
                  {requirements.map((req, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-md bg-secondary px-3 py-1.5 text-sm"
                    >
                      {req}
                      <button
                        type="button"
                        onClick={() => removeRequirement(i)}
                        aria-label={`Remover requisito ${req}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </FormItem>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? <Loader2 className="animate-spin" /> : null}
          {jobId ? "Salvar alterações" : "Publicar bico"}
        </Button>
      </form>
    </Form>
  );
}
