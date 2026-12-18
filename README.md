# Account Management · Pantalla de movimientos

Pantalla en React, TypeScript y Vite para consultar los movimientos de un día bancario y registrar abonos y cargos. Consume la API del <a href="https://github.com/Bellota22/account-management-backend" target="_blank" rel="noopener noreferrer">repositorio backend</a>.

La interfaz está organizada por funcionalidad (**Vertical Slicing**): todo lo de movimientos vive en `src/features/movements/`, separado de los componentes visuales reutilizables de `src/components/ui/`.

- **Backend:** <a href="https://github.com/Bellota22/account-management-backend" target="_blank" rel="noopener noreferrer">account-management-backend</a>
- **Swagger:** `http://localhost:3000/docs`
- **Día del enunciado:** cuenta `104020010`, fecha `2026-11-16`

## Arquitectura

```mermaid
flowchart LR
  subgraph Slice["features/movements (Vertical Slice)"]
    PAGE["Movements.tsx (pantalla, consulta y estados)"]
    FORM["MovementForm.tsx (formulario y mutación)"]
    INPUT["CurrencyInput.tsx (presentación del monto)"]
    MONEY["money.ts (conversión soles → centavos)"]
    API["api.ts (cliente HTTP)"]
  end
  BACKEND["Backend NestJS"]
  PAGE -->|"GET /v1/account-days"| API
  PAGE -->|"día OPEN · React.lazy + Suspense"| FORM
  FORM --> INPUT
  FORM --> MONEY
  FORM -->|"POST /v1/.../movements"| API
  API -->|"proxy de Vite /v1"| BACKEND
```

Los componentes visuales (`CurrencyInput` y `Button`) reciben datos y callbacks; `Movements` y `MovementForm` concentran el estado de la consulta y del formulario.

## Stack

- React 19 + TypeScript + Vite
- TanStack Query para estado remoto, mutaciones e invalidación
- Tailwind CSS + componentes base de shadcn/ui
- `react-number-format` para el campo de monto en soles
- Vitest + React Testing Library para pruebas
- ESLint + Prettier

## Requisitos

- Node.js 20 o superior
- pnpm
- Backend corriendo en `http://localhost:3000`

## Inicio rápido

En otra terminal, levantá primero el backend:

```bash
cd ../account-management-backend
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Después iniciá la pantalla:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Abrí `http://localhost:5173`. Vite redirige las solicitudes `/v1` hacia `http://localhost:3000`.

### Comandos

```bash
pnpm test --run   # pruebas con Vitest
pnpm lint         # ESLint
pnpm build        # typecheck + build de producción
pnpm format       # Prettier sobre src
```

## Abrir el día antes de usar la pantalla

El backend guarda los días en memoria, así que después de iniciarlo o reiniciarlo el día no existe. La pantalla muestra el estado de error `DAY_NOT_FOUND` hasta que lo abras. Podés hacerlo desde Swagger (`POST /v1/account-days`, botón **Try it out**) o con:

```bash
curl -X POST http://localhost:3000/v1/account-days \
  -H 'Content-Type: application/json' \
  -d '{"accountNumber":"104020010","date":"2026-11-16","openingBalanceInCents":100000,"currency":"PEN"}'
```

Luego presioná **Reintentar** en la pantalla.

## Qué incluye la pantalla

- Lista de movimientos con estados de carga, error con reintento y lista vacía.
- Formulario para agregar abonos y cargos.
- El usuario escribe **soles**; el campo formatea automáticamente miles y dos decimales (`250` → `250.00`, `1250.5` → `1,250.50`). La API recibe centavos enteros.
- Envío con estado pendiente y botón deshabilitado; si la API rechaza el movimiento, se muestra el mensaje y se conserva el formulario.
- La lista y el saldo solo muestran movimientos confirmados por la API.
- Cuando el día está `CLOSED`, aparece un aviso de **Día cerrado** y se oculta el formulario. El formulario se carga de forma diferida solo para días abiertos.
- TanStack Query administra la consulta, la mutación y la invalidación posterior al alta.

La pantalla usa el día fijo del enunciado; no incluye selector de cuenta ni de fecha.

## Estructura

```text
src/
├── features/
│   └── movements/
│       ├── api.ts               # cliente HTTP y contratos
│       ├── money.ts             # conversión segura entre soles y centavos
│       ├── CurrencyInput.tsx    # campo de moneda formateado
│       ├── MovementForm.tsx     # formulario y mutación
│       ├── Movements.tsx        # pantalla, estados y lista
│       └── Movements.test.tsx   # pruebas de integración de la pantalla
├── components/
│   └── ui/
│       └── button.tsx           # componente visual reutilizable
├── main.tsx
└── styles.css
```
