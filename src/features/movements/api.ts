export const account = "104020010";
export const date = "2026-11-16";
const url = "/v1/account-days/" + account + "/" + date;
export type Movement = {
  kind: "CREDIT" | "DEBIT";
  amountInCents: number;
  description: string;
};
export type Day = {
  status: "OPEN" | "CLOSED";
  movements: Movement[];
  calculatedClosingInCents: number;
};
async function request(path: string, options?: RequestInit) {
  const response = await fetch(url + path, options).catch(() => {
    throw new Error(
      "No se pudo conectar. Verificá los movimientos antes de volver a intentar.",
    );
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      body?.error?.message ?? "No se pudo completar la operación.",
    );
  }
  return response;
}
export async function fetchDay(): Promise<Day> {
  return (await request("")).json();
}
export async function addMovement(movement: Movement) {
  await request("/movements", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...movement, currency: "PEN" }),
  });
}
