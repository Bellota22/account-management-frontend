import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Button } from "../../components/ui/button";
import { addMovement } from "./api";
import { parseCents } from "./money";

export function MovementForm() {
  const client = useQueryClient();
  const [invalid, setInvalid] = useState(false);
  const save = useMutation({ mutationFn: addMovement });
  return (
    <form
      className="panel space-y-5"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const amountInCents = parseCents(String(fields.get("amount")));
        const description = String(fields.get("description")).trim();
        save.reset();
        if (!amountInCents || !description) {
          setInvalid(true);
          return;
        }
        setInvalid(false);
        save.mutate(
          {
            description,
            amountInCents,
            kind: fields.get("kind") === "DEBIT" ? "DEBIT" : "CREDIT",
          },
          {
            onSuccess: async () => {
              form.reset();
              await client.invalidateQueries({ queryKey: ["day"] });
            },
          },
        );
      }}
    >
      <h2 className="text-xl font-semibold">Nuevo movimiento</h2>
      <fieldset
        disabled={save.isPending}
        className="space-y-5 text-sm font-medium"
      >
        <legend className="sr-only">Datos del movimiento</legend>
        <div className="flex rounded-xl bg-slate-100 p-1">
          {(["CREDIT", "DEBIT"] as const).map((kind) => (
            <label key={kind} className="flex-1 cursor-pointer text-center">
              <input
                className="peer sr-only"
                type="radio"
                name="kind"
                value={kind}
                defaultChecked={kind === "CREDIT"}
              />
              <span className="block rounded-lg py-2.5 peer-checked:bg-white peer-checked:text-teal-800 peer-checked:shadow-sm">
                {kind === "CREDIT" ? "Abono" : "Cargo"}
              </span>
            </label>
          ))}
        </div>
        <div>
          <label className="block" htmlFor="amount">
            Monto (S/)
          </label>
          <input
            id="amount"
            name="amount"
            className="field"
            inputMode="decimal"
            required
            placeholder="Ej. 250,00"
            aria-describedby="amount-help"
          />
          <p
            id="amount-help"
            className="mt-1.5 text-xs font-normal text-slate-600"
          >
            Escribí soles: 100 centavos = S/ 1,00. Ej.: 250,00.
          </p>
        </div>
        <label className="block">
          Descripción
          <input
            name="description"
            className="field"
            maxLength={200}
            required
            placeholder="Ej. Cobranza"
          />
        </label>
        {invalid && (
          <p role="alert" className="text-red-800">
            Ingresá un monto positivo con hasta dos decimales y una descripción.
          </p>
        )}
        {save.error && (
          <p role="alert" className="text-red-800">
            {save.error.message}
          </p>
        )}
        <Button className="w-full" disabled={save.isPending}>
          <Plus size={18} />
          {save.isPending ? "Registrando…" : "Registrar movimiento"}
        </Button>
      </fieldset>
    </form>
  );
}
