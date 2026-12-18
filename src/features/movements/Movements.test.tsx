import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Movements } from "./Movements";
import { parseCents } from "./money";

const day = { status: "OPEN", movements: [], calculatedClosingInCents: 100000 };
const api = vi.fn();
function mount() {
  vi.stubGlobal("fetch", api);
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <Movements />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  api.mockReset();
});
it("parses positive soles without rounding", () => {
  expect(parseCents("1.15")).toBe(115);
  expect(parseCents("1,250.50")).toBe(125050);
  expect(parseCents("0,01")).toBe(1);
  expect(parseCents("250")).toBe(25000);
  for (const value of ["0", "-1", "1.234", "1e2", "", "9007199254740992"])
    expect(parseCents(value)).toBeNull();
});
it("shows loading, server error and an empty list on retry", async () => {
  api
    .mockResolvedValueOnce(
      Response.json(
        { error: { message: "No existe el día." } },
        { status: 400 },
      ),
    )
    .mockResolvedValueOnce(Response.json(day));
  const user = mount();
  expect(screen.getByText(/Cargando/)).toBeVisible();
  expect(await screen.findByText("No existe el día.")).toBeVisible();
  await user.click(screen.getByText("Reintentar"));
  expect(await screen.findByText("Todavía no hay movimientos")).toBeVisible();
});
it("fills cents and separates thousands automatically", async () => {
  api.mockResolvedValueOnce(Response.json(day));
  const user = mount();
  const amount = await screen.findByLabelText("Monto (S/)");
  await user.type(amount, "250");
  expect(amount).toHaveValue("250.00");
  await user.clear(amount);
  await user.type(amount, "1250.5");
  expect(amount).toHaveValue("1,250.50");
});
it("shows closed day and hides the registration form", async () => {
  api.mockResolvedValueOnce(Response.json({ ...day, status: "CLOSED" }));
  mount();
  expect(
    await screen.findByText("Día cerrado", { selector: "h2" }),
  ).toBeVisible();
  expect(
    screen.getByText(
      "Este día ya no admite nuevos movimientos ni otro cierre.",
    ),
  ).toBeVisible();
  expect(screen.queryByLabelText("Monto (S/)")).toBeNull();
  expect(screen.queryByText("Registrar movimiento")).toBeNull();
});
it("preserves rejected input and only displays confirmed movements", async () => {
  const movement = { kind: "DEBIT", description: "Pago", amountInCents: 115 };
  let rejectSave!: (r: Response) => void;
  api
    .mockResolvedValueOnce(Response.json(day))
    .mockReturnValueOnce(
      new Promise<Response>((resolve) => {
        rejectSave = resolve;
      }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 201 }))
    .mockResolvedValueOnce(
      Response.json({
        ...day,
        movements: [movement],
        calculatedClosingInCents: 99885,
      }),
    );
  const user = mount();
  await user.click(await screen.findByText("Cargo"));
  await user.type(screen.getByLabelText(/Monto/), "1.15");
  await user.type(screen.getByLabelText("Descripción"), "Pago");
  await user.click(screen.getByText("Registrar movimiento"));
  expect(screen.getByText(/Registrando/).closest("button")).toBeDisabled();
  expect(screen.queryByText("Pago")).toBeNull();
  expect(api.mock.calls[1][0]).toBe(
    "/v1/account-days/104020010/2026-11-16/movements",
  );
  expect(api.mock.calls[1][1].method).toBe("POST");
  expect(JSON.parse(api.mock.calls[1][1].body)).toEqual({
    ...movement,
    currency: "PEN",
  });
  rejectSave(
    Response.json(
      { error: { message: "Movimiento rechazado." } },
      { status: 400 },
    ),
  );
  expect(await screen.findByText("Movimiento rechazado.")).toBeVisible();
  expect(screen.getByLabelText("Descripción")).toHaveValue("Pago");
  await user.click(screen.getByText("Registrar movimiento"));
  expect(await screen.findByText("Pago")).toBeVisible();
  expect(screen.getByLabelText("Descripción")).toHaveValue("");
  expect(screen.getByText(/998.85/)).toBeVisible();
});
