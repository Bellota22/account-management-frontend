import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Lock,
  ReceiptText,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { account, date, fetchDay, type Movement } from "./api";
import { formatSoles } from "./money";
import { lazy, Suspense } from "react";

const MovementForm = lazy(async () => ({
  default: (await import("./MovementForm")).MovementForm,
}));

function MovementList({ items }: { items: Movement[] }) {
  if (!items.length)
    return (
      <div className="py-14 text-center text-slate-600">
        <ReceiptText className="mx-auto mb-3" size={32} />
        Todavía no hay movimientos
      </div>
    );
  return (
    <ul className="divide-y divide-slate-100">
      {items.map(({ description, amountInCents, kind }, index) => {
        const credit = kind === "CREDIT";
        return (
          <li key={index} className="flex flex-wrap items-center gap-3 py-4">
            <span
              className={
                credit
                  ? "rounded-full bg-teal-50 p-2 text-teal-800"
                  : "rounded-full bg-orange-50 p-2 text-orange-800"
              }
            >
              {credit ? (
                <ArrowDownLeft size={20} />
              ) : (
                <ArrowUpRight size={20} />
              )}
            </span>
            <div className="min-w-20 flex-1 wrap-anywhere font-medium">
              {description}
              <p className="text-sm font-normal text-slate-500">
                {credit ? "Abono" : "Cargo"}
              </p>
            </div>
            <strong className={credit ? "text-teal-800" : ""}>
              {credit ? "+" : "−"} {formatSoles(amountInCents)}
            </strong>
          </li>
        );
      })}
    </ul>
  );
}
export function Movements() {
  const day = useQuery({ queryKey: ["day"], queryFn: fetchDay });
  const label = new Date(date + "T00:00:00").toLocaleDateString("es-PE", {
    dateStyle: "long",
  });
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-10 sm:py-14">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          Movimientos del día
        </h1>
        <time dateTime={date} className="text-slate-600">
          {label}
        </time>
      </header>
      {day.isPending ? (
        <div role="status" className="panel motion-safe:animate-pulse">
          <p>Cargando movimientos…</p>
          <div className="mt-5 h-24 rounded-xl bg-slate-100" />
        </div>
      ) : day.isError ? (
        <div role="alert" className="panel space-y-4">
          <p>{day.error.message}</p>
          <Button variant="outline" onClick={() => day.refetch()}>
            Reintentar
          </Button>
        </div>
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.6fr)_minmax(310px,1fr)]">
          <section className="space-y-6">
            <div className="rounded-2xl bg-linear-to-br from-teal-950 to-teal-800 p-6 text-white sm:p-8">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2">
                  <Landmark size={20} /> Cuenta {account}
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-sm">
                  {day.data.status === "OPEN" ? "Día abierto" : "Día cerrado"}
                </span>
              </div>
              <p className="text-sm text-teal-100">Saldo calculado</p>
              <strong className="mt-1 block wrap-anywhere text-4xl font-semibold tracking-tight">
                {formatSoles(day.data.calculatedClosingInCents)}
              </strong>
            </div>
            <section className="panel">
              <h2 className="mb-2 text-xl font-semibold">
                Movimientos ({day.data.movements.length})
              </h2>
              <MovementList items={day.data.movements} />
            </section>
          </section>
          {day.data.status === "OPEN" ? (
            <Suspense fallback={<p role="status">Cargando formulario…</p>}>
              <MovementForm />
            </Suspense>
          ) : (
            <aside role="status" className="panel space-y-3">
              <Lock size={24} className="text-teal-800" />
              <h2 className="text-xl font-semibold">Día cerrado</h2>
              <p className="text-slate-600">
                Este día ya no admite nuevos movimientos ni otro cierre.
              </p>
            </aside>
          )}
        </div>
      )}
    </main>
  );
}
