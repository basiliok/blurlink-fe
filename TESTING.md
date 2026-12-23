# Práctica de testing — blurlink-fe

Guía para practicar **tests unitarios** y **tests de componentes** con **Vitest** en este proyecto.
Primero se hacen los unitarios y después los de componentes; los dos están detallados en este documento.

**Estado:** en pausa después del paso 9. Faltan los pasos 10 a 12 de la fase 2 (ver [Pendiente](#pendiente)).

## Alcance

| Tipo        | ¿Se practica? | Qué cubre                                                                |
| ----------- | ------------- | ------------------------------------------------------------------------ |
| Unitario    | Sí (fase 1)   | Funciones puras, schemas de zod, stores de zustand, hooks propios        |
| Componente  | Sí (fase 2)   | Un componente aislado: renderizarlo y simular la interacción del usuario |
| Integración | No            | Varias piezas juntas con el backend simulado (MSW)                       |
| E2E         | No            | La app completa en un navegador real                                     |

Quedan fuera de los unitarios:

- `src/api/hooks.ts` y `src/components/ChainCard/useChainLinkReorder.ts`: combinan React Query, router y stores, así
  que son tests de integración.
- `src/config/axios.ts`: los interceptores dependen de axios y de los stores a la vez.
- `src/constants/`, `src/types/` y `src/assets/`: no tienen lógica que probar.
- El hook `useToast` (en `src/stores/toast.store.ts`): es un atajo sin lógica (ver el paso 5).
- `src/api/services.ts`: sus funciones solo pasan la llamada a axios, sin lógica (ver el paso 6).

**Regla para decidir qué testear:** un test unitario vale la pena cuando el código tiene lógica (condiciones, cálculos,
transformaciones, bordes) o cuando un error sería grave y silencioso.

## Stack

| Librería                                          | Cuándo se instala | Para qué                                                                                            |
| ------------------------------------------------- | ----------------- | --------------------------------------------------------------------------------------------------- |
| `vitest`                                          | Paso 0            | Ejecuta los tests. Trae `expect`, mocks (`vi.fn`, `vi.mock`, `vi.spyOn`), fake timers y snapshots   |
| `jsdom`                                           | Paso 5            | Simula `window` y `document` dentro de Node                                                         |
| `@testing-library/react` + `@testing-library/dom` | Paso 5            | `renderHook` para probar hooks. `@testing-library/dom` es una dependencia obligatoria de la primera |
| `mock-match-media`                                | Paso 5            | Simula `window.matchMedia` (jsdom no lo trae): evalúa media queries contra un ancho falso           |
| `@testing-library/user-event`                     | Paso 7            | Simula lo que hace el usuario (clics, escribir) con la misma secuencia de eventos que el navegador  |
| `@testing-library/jest-dom`                       | Paso 7            | Agrega a `expect` matchers para el DOM: `toBeInTheDocument`, `toBeDisabled`, `toHaveValue`...       |

### Paso 0: setup

```bash
npm install -D vitest
```

En `package.json`:

```json
"scripts": {
    "test": "vitest",
    "test:run": "vitest run"
}
```

No hace falta un archivo de configuración aparte: Vitest lee el `vite.config.ts` que ya existe.

| Comando                                | Qué hace                                                                                      |
| -------------------------------------- | --------------------------------------------------------------------------------------------- |
| `npm test`                             | Modo watch: vuelve a correr los tests cada vez que guardas. Es el que usas mientras practicas |
| `npm run test:run`                     | Corre todos los tests una sola vez (para CI o antes de commitear)                             |
| `npx vitest run src/utils/url.test.ts` | Corre un solo archivo                                                                         |

> Los tests viven dentro de `src`, así que `npm run build` (`tsc -b`) también revisa sus tipos: tienen que compilar sin
> errores, igual que el resto del código.

## Estructura y convenciones

### 1. El test vive al lado del archivo que prueba

```
src/utils/url.ts
src/utils/url.test.ts
```

**Por qué:** lo encuentras al instante, el import es corto (`./url`) y, si mueves o borras el archivo, el test se va con
él. Es la convención más común en proyectos Vite + React. La alternativa (carpetas `__tests__/`) separa el test del
código y obliga a escribir imports largos.

### 2. `describe` = qué se prueba, `it` = qué comportamiento

```ts
describe('getDisplayUrl', () => {
    it('removes the www prefix', () => { ... });
});
```

- `describe` lleva el nombre de la función, hook o store.
- `it` describe **un comportamiento**, en inglés como el resto del código, y se lee como una frase: _"it removes the www
  prefix"_.

**Por qué:** cuando un test falla, la consola muestra `getDisplayUrl > removes the www prefix` y sabes qué se rompió sin
abrir el archivo.

### 3. Patrón AAA: Arrange → Act → Assert

```ts
it('returns only the host when the URL has no path', () => {
    const url = 'https://github.com/'; // Arrange: preparar los datos

    const result = getDisplayUrl(url); // Act: ejecutar lo que se prueba

    expect(result).toBe('github.com'); // Assert: comprobar el resultado
});
```

Cada bloque va separado por una línea en blanco (los comentarios aquí son solo para la guía; en los tests no van). Cuando
el test cabe en una línea, por ejemplo `expect(getDisplayUrl(x)).toBe(y)`, el AAA queda implícito.

**Por qué:** todos los tests se leen igual: qué datos, qué acción y qué resultado.

### 4. Un comportamiento por test

Si un test comprueba tres cosas distintas y falla, no sabes cuál de las tres se rompió. Varios `expect` en un mismo test
están bien solo si comprueban **el mismo** comportamiento, por ejemplo que el rank de `rankBetween` sea mayor que el
anterior y menor que el siguiente.

### 5. Tests independientes

Ningún test depende de lo que hizo otro. Todo lo que guarde estado (stores, mocks, timers, `localStorage`) se resetea
en `beforeEach` o `afterEach`.

**Por qué:** los tests tienen que pasar en cualquier orden y también por separado. Si no, aparecen fallos "fantasma"
que dependen del orden en que se ejecutaron.

### 6. Probar el comportamiento, no la implementación

Se prueba lo que entra y lo que sale (lo que ve quien usa la función), no cómo está hecha por dentro.

Ejemplo: en `linkRank.ts` no se comprueba que `rankAfter('a0')` devuelva exactamente `'a1'`, porque eso es un detalle
interno de la librería `fractional-indexing`. Se comprueba que el resultado **sea mayor** que `'a0'`.

**Por qué:** si mañana cambia la implementación pero el comportamiento sigue igual, los tests siguen pasando. Un test que
se rompe con cada refactor deja de ser útil.

### 7. Tablas de casos con `it.each`

Cuando varios casos tienen la misma forma (entrada → salida esperada):

```ts
it.each([
    ['https://github.com/', 'github.com'],
    ['https://www.github.com', 'github.com'],
])('displays %s as %s', (url, expected) => {
    expect(getDisplayUrl(url)).toBe(expected);
});
```

**Por qué:** evitas copiar y pegar el mismo test varias veces; agregar un caso nuevo es agregar una línea.

### 8. Imports explícitos desde `vitest`

```ts
import { describe, it, expect } from 'vitest';
```

**Por qué:** no hay que tocar `tsconfig` para declarar funciones globales y queda claro de dónde sale cada una.

### 9. Entorno: Node por defecto y jsdom solo donde haga falta

Los tests corren en Node, que es más rápido. Un archivo que necesite `window`, `localStorage` o renderizar hooks lo
declara en su **primera línea**:

```ts
// @vitest-environment jsdom
```

**Por qué:** las funciones puras no necesitan un navegador simulado, y así se ve de un vistazo qué tests dependen del DOM.

### 10. Flujo de trabajo de cada test (TDD)

TDD = **rojo → verde → refactor**: escribes un test que falla, haces que pase y después ordenas el código.

Como casi todo el código del proyecto **ya existe**, en cada test se trabaja así:

1. **Rojo:** escribe el test y hazlo fallar a propósito (pon un valor esperado incorrecto o rompe la función
   temporalmente). Confirma que el mensaje de error se entiende.
2. **Verde:** corrige el valor esperado (o restaura la función) y confirma que pasa.
3. **Refactor:** ordena el test (AAA, `it.each`, helpers) sin que deje de pasar.

**Por qué:** un test que nunca viste fallar puede no estar probando nada, por ejemplo si tiene un `expect` que nunca se
ejecuta.

Para **código nuevo** o para un **bug** se hace TDD puro: primero el test que falla y después el código que lo hace
pasar.

---

## Primer test: `getDisplayUrl` (`src/utils/url.ts`)

### Qué hace la función

Convierte la URL completa de un link en un texto corto para mostrarlo en la tarjeta (`SimpleLinkCard`):

- Quita el protocolo y el prefijo `www.`.
- Si la URL no tiene path ni query, muestra solo el host.
- Si tiene path o query, muestra el host + `/` + la primera letra del path + `...`.
- Si no es una URL válida (por ejemplo, porque no tiene protocolo), la devuelve tal cual.

### Para qué sirve este test

- **Protege lo que ve el usuario:** si alguien cambia la función y la URL deja de mostrarse como se espera, el test falla
  antes de que el cambio llegue a producción.
- **Documenta el comportamiento con ejemplos:** con leer la tabla de casos entiendes la función sin abrir su código.
- **Es el mejor punto de partida:** es una función pura (entrada → salida), sin DOM, sin estado y sin mocks. Solo
  necesitas `describe`, `it`, `expect` y `toBe`.

### Casos

| Entrada                         | Salida esperada    | Comportamiento                                                    |
| ------------------------------- | ------------------ | ----------------------------------------------------------------- |
| `https://github.com/`           | `github.com`       | Sin path → solo el host                                           |
| `https://www.github.com`        | `github.com`       | Quita `www.`                                                      |
| `https://docs.github.com/`      | `docs.github.com`  | Solo quita `www.`, no otros subdominios                           |
| `https://github.com/kevin/repo` | `github.com/k...`  | Con path → host + primera letra + `...`                           |
| `https://google.com?q=test`     | `google.com/...`   | Una query cuenta como path, pero no hay ninguna letra que mostrar |
| `github.com/kevin`              | `github.com/kevin` | Sin protocolo no es una URL válida → se devuelve igual            |
| `not a url`                     | `not a url`        | Texto inválido → se devuelve igual                                |

> El caso `google.com?q=test` documenta el comportamiento **actual**. Si crees que debería mostrarse distinto, eso es un
> cambio de la función, no del test: primero se decide y después se cambian los dos.

### Código (`src/utils/url.test.ts`)

```ts
import { describe, it, expect } from 'vitest';
import { getDisplayUrl } from './url';

describe('getDisplayUrl', () => {
    it('returns only the host when the URL has no path', () => {
        expect(getDisplayUrl('https://github.com/')).toBe('github.com');
    });

    it('removes the www prefix', () => {
        expect(getDisplayUrl('https://www.github.com')).toBe('github.com');
    });

    it('keeps subdomains other than www', () => {
        expect(getDisplayUrl('https://docs.github.com/')).toBe('docs.github.com');
    });

    it('shortens the path to its first character', () => {
        expect(getDisplayUrl('https://github.com/kevin/repo')).toBe('github.com/k...');
    });

    it('treats a query string as a path', () => {
        expect(getDisplayUrl('https://google.com?q=test')).toBe('google.com/...');
    });

    it.each(['github.com/kevin', 'not a url'])('returns "%s" unchanged when it is not a valid URL', (input) => {
        expect(getDisplayUrl(input)).toBe(input);
    });
});
```

---

## Guía de tests unitarios

El orden está pensado para que cada paso agregue **uno o dos conceptos nuevos** sobre lo que ya aprendiste en el
anterior.

| Paso | Archivo             | Conceptos nuevos                                                      | Entorno |
| ---- | ------------------- | --------------------------------------------------------------------- | ------- |
| 1    | `utils/url.ts`      | `describe`, `it`, `expect`, `toBe`, AAA, `it.each`                    | Node    |
| 2    | `utils/linkRank.ts` | `toEqual` vs `toBe`, `toHaveLength`, probar relaciones, inmutabilidad | Node    |
| 3    | Schemas de zod      | `safeParse`, comprobar mensajes de error, `result.data`               | Node    |
| 4    | Stores de zustand   | `beforeEach`, `vi.spyOn`                                              | Node    |
| 5    | Hooks propios       | `renderHook`, `act`, fake timers, `vi.stubGlobal`, valores límite     | jsdom   |
| 6    | `api/services.ts`   | No se testea (ver el paso 6)                                          | —       |

### Paso 1: `src/utils/url.ts`

Es el [primer test](#primer-test-getdisplayurl-srcutilsurlts) descrito arriba.

### Paso 2: `src/utils/linkRank.ts`

Funciones que calculan el `rank` (la posición) de los links y los ordenan.

| Función         | Casos                                                                                                                                                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rankAfter`     | Con `null` devuelve un rank; con un rank devuelve uno **mayor**                                                                                                                                                               |
| `rankBefore`    | Devuelve un rank **menor** que el que recibe                                                                                                                                                                                  |
| `rankBetween`   | Devuelve un rank **entre** los dos que recibe                                                                                                                                                                                 |
| `rankBulkAfter` | Devuelve `count` ranks, todos mayores que el que recibe y en orden ascendente                                                                                                                                                 |
| `sortByRank`    | Ordena por `rank` · con el mismo `rank` desempata por `createdAt` · con el mismo `rank` y `createdAt`, por `id` · si falta `createdAt`, desempata por `id` · **no modifica** el array original · un array vacío devuelve `[]` |

Cómo:

- Compara los ranks con `<` y `>` (`expect(rankAfter(a) > a).toBe(true)`), no con valores exactos (convención 6).
- Para comparar arrays u objetos usa `toEqual`, que compara el contenido. `toBe` compara la referencia, es decir, si es
  el mismo objeto en memoria.
- Inmutabilidad: guarda una copia del array original, llama a `sortByRank` y comprueba que el original sigue igual
  (`toEqual`) y que el resultado es otro array (`not.toBe`).
- Crea los items con un helper pequeño: `const item = (id: string, rank: string, createdAt?: string) => ({ id, rank, createdAt })`.

### Paso 3: schemas de zod

| Schema                     | Archivo                                                          |
| -------------------------- | ---------------------------------------------------------------- |
| `createChainFormSchema`    | `components/CreateChainModal/CreateChainModal.schema.ts`         |
| `editChainFormSchema`      | `components/EditChainModal/EditChainModal.schema.ts`             |
| `bulkSimpleLinkItemSchema` | `components/ChainCard/CreateLinkModal/CreateLinkModal.schema.ts` |

Casos:

- **`chainName`** (create y edit): `''` falla con `Name is required` · `'   '` también falla, porque el `trim` lo deja
  vacío · `' Work '` pasa y el dato queda como `'Work'` · `'a'.repeat(101)` falla con
  `Name must be 100 characters or less`.
- **`bulkSimpleLinkItemSchema`**:
    - `url` válidas: `https://…`, `http://…`, `mailto:…`.
    - `url` inválidas, con el mensaje `Invalid URL format`: `javascript:alert(1)`, `JAVASCRIPT:alert(1)` (en
      mayúsculas), `data:text/html,hi` y `github.com` (sin protocolo).
    - `name` vacío falla con `Name is required`.
    - `name` con `'a'.repeat(101)` falla con `Name must be 100 characters or less`.
    - Una `url` válida de más de 2048 caracteres falla con `URL must be 2048 characters or less`.

Cómo:

- Usa `safeParse`, que no lanza errores sino que devuelve `{ success, data }` o `{ success, error }`:
    - Si el caso debe fallar, comprueba el mensaje: `expect(result.error?.issues[0].message).toBe('Name is required')`.
      Si el schema pasara, `error` sería `undefined` y el test fallaría igual.
    - Si el caso debe pasar: `expect(result.success).toBe(true)`, o `expect(result.data).toEqual(...)` cuando importa
      el dato transformado (por ejemplo, el `trim`).
- Cada schema tiene su propio archivo de test al lado (convención 1), aunque create y edit tengan los mismos casos. En
  los tests se prefiere que cada archivo se entienda solo, aunque se repita algo de código: si mañana cambia el schema
  de edit, cambias su test sin tocar el de create.

### Paso 4: stores de zustand

Los stores se prueban **sin React**: `getState()` devuelve el estado y las acciones, y `setState()` permite prepararlo o
resetearlo.

**`stores/toast.store.ts` (Node)**

- Empieza con `toastList` vacío.
- `addToast` agrega un toast con `id`, `message` y `variant`.
- `addToast` sin variant deja `variant` como `undefined`.
- Varios `addToast` seguidos mantienen el orden.
- `removeToast` quita solo el toast con ese `id`.
- `removeToast` con un `id` que no existe no cambia la lista.

Cómo:

- En `beforeEach`: `useToastStore.setState(useToastStore.getInitialState())`, que vuelve al estado inicial definido en
  el `create`. **Por qué:** cada store es un singleton, una sola instancia compartida por todos los tests del archivo.
  Sin resetear, el estado de un test se filtra al siguiente. Para comprobarlo,
  `npx vitest run src/stores --sequence.shuffle` corre los tests en orden aleatorio.
- Para probar una acción sola, prepara el estado con `setState` en lugar de usar otra acción: el test de `removeToast`
  arma la lista con `setState`, así no falla si se rompe `addToast`.
- `crypto.randomUUID` genera un id distinto en cada ejecución. Para comparar el toast completo, fíjalo con
  `vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-0000-0000-000000000001')` y restáuralo con
  `vi.restoreAllMocks()` en `afterEach`.

### Paso 5: hooks propios (jsdom)

Instala: `npm install -D jsdom @testing-library/react @testing-library/dom mock-match-media`

Un hook solo funciona dentro de un componente; `renderHook` crea uno invisible para poder probarlo. El valor actual
queda en `result.current`.

**`hooks/useCountdown.ts`**

- Devuelve el valor inicial.
- Baja 1 por cada segundo.
- Llega a 0 y **no baja de 0** aunque pase más tiempo.
- Con `0` como valor inicial se queda en 0.
- Si se desmonta mientras cuenta, no deja timers activos: `vi.getTimerCount()` es `1` antes de `unmount()` (para
  confirmar que había un timer) y `0` después.

Los dos casos del 0 son los **valores límite** del hook: el borde donde el contador se tiene que detener.

Cómo:

- `vi.useFakeTimers()` en `beforeEach` y `vi.useRealTimers()` en `afterEach`. **Por qué:** el test no espera segundos
  reales; `vi.advanceTimersByTime(1000)` adelanta el reloj al instante.
- El avance del reloj va dentro de `act(() => ...)`, porque cambia el estado de React y hay que dejar que React vuelva a
  renderizar.
- **Avanza de a un segundo por cada `act`** (un helper `tick(n)` que repite `act(() => vi.advanceTimersByTime(1000))`).
  Si adelantas 10 segundos en un solo `act`, el intervalo se ejecuta 10 veces antes de que React vuelva a renderizar y
  el contador termina en `-5`, algo que en el navegador no pasa.

**`useToast` (en `stores/toast.store.ts`): no se testea**

Es un atajo sin lógica: cada método solo llama a `addToast` con una variante fija, así que un test unitario repetiría la
implementación. Además, como `renderHook` necesita un `document`, obligaría a correr todo `toast.store.test.ts` en jsdom
(unos 730 ms, frente a unos 130 ms en Node). Se aplica la regla del principio: sin lógica y sin riesgo de un error grave y
silencioso, no hace falta un test unitario.

**`hooks/useDevice.ts` (el más avanzado)**

- Devuelve `desktop`, `tablet` o `mobile` según el ancho de la pantalla (1024, 600 y 400 px).
- Se actualiza cuando la pantalla cambia de tamaño.
- Al desmontarse deja de escuchar los cambios de pantalla.

Cómo:

- jsdom **no implementa** `window.matchMedia`. La librería `mock-match-media` trae uno falso pero completo: evalúa las
  media queries de verdad (incluido `rem`) contra el ancho que fija el test con `setMedia({ width })`, y dispara el
  evento `change` cuando ese ancho cruza un límite.
- Se instala con `vi.stubGlobal('matchMedia', matchMedia)` en `beforeEach`. En `afterEach`, `cleanup()` borra el ancho y
  los listeners que guardó la librería, y `vi.unstubAllGlobals()` quita el `matchMedia` falso.
- Un helper `setScreenWidth(width)` cambia el ancho. Si el hook ya está montado, va dentro de `act`, porque cambia el
  estado de React.
- Para el desmontaje: después del `unmount()` se espía `window.matchMedia` y se cambia el ancho de 400 a 1024 px, que
  cruza los dos límites. Si quedara algún listener, el hook volvería a preguntar el tamaño, así que se espera
  `not.toHaveBeenCalled()`. Este test también pasaría si el hook nunca se hubiera suscrito, pero ese caso lo atrapa el
  test de actualización.

**Por qué una librería:** un mock escrito a mano solo imita lo que el hook usa hoy. El que había describía la pantalla
con listas de queries en vez de anchos, no detectaba un listener quitado de la lista equivocada y fallaba ante un cambio
válido del hook. `mock-match-media` se comporta como el navegador, así que el test queda más legible y más estricto.

### Paso 6: `src/api/services.ts` (no se testea)

Cada función solo pasa la llamada a axios (`api.get`, `api.post`, `api.patch` o `api.delete`) y devuelve los datos de la
respuesta. Se aplica la regla del principio: no tiene lógica, y casi cualquier error se notaría la primera vez que se
usa la pantalla (una URL mal escrita o dos ids invertidos).

Normalmente estas funciones las cubren los tests de integración, que simulan la red con MSW y dejan correr el
servicio, axios y sus interceptores reales. En esta práctica la integración queda fuera del alcance.

---

## Guía de tests de componentes (fase 2)

Un test de componente **renderiza** el componente en el DOM de jsdom, lo **busca como lo ve el usuario** (por su rol, su
label o su texto) y **simula lo que hace el usuario** (clics, escribir). Comprueba lo que aparece en pantalla y lo que
el componente le pide al resto de la app (por ejemplo, llamar a `mutate`), no su estado interno.

Los hooks de datos (`src/api`) y los de MSAL se reemplazan con `vi.mock`: el componente se prueba aislado, sin React
Query, sin MSAL y sin backend. Probarlo con los hooks y los servicios reales, simulando la red con MSW, sería un test de
integración, que en esta práctica queda fuera del alcance.

| Paso | Componente                 | Conceptos nuevos                                                         |
| ---- | -------------------------- | ------------------------------------------------------------------------ |
| 7    | Setup                      | Archivo de setup, `cleanup`, matchers de jest-dom                        |
| 8    | `GenericIcon`              | `render`, `screen`, `getByText`, `toBeInTheDocument`, snapshots          |
| 9    | `Dropdown`                 | `userEvent`, `queryBy`, clic afuera, `children` como función             |
| 10   | `AuthGuard` y `GuestGuard` | `MemoryRouter` y `Routes`, `vi.mock` de una librería                     |
| 11   | `CreateChainModal`         | `getByLabelText`, `user.type`, `vi.mock` de un hook, `toBeDisabled`      |
| 12   | `DeleteChainModal`         | Fake timers con `userEvent`, ejecutar el `onSuccess` que recibe `mutate` |

No se testean los componentes sin lógica (`Line`, `Loading`, `NotFound`...), `Tooltip` (calcula su posición con
`getBoundingClientRect`, que en jsdom siempre devuelve 0) ni los que dependen del drag and drop (`ChainCard`,
`DraggableLinkCard`). Los demás repiten lo que se practica en estos pasos.

### Convenciones de los tests de componentes

Se suman a las de la fase 1.

**1. Archivo `.test.tsx` en jsdom.** El test vive al lado del componente (`Dropdown.test.tsx`), usa `.tsx` porque
renderiza JSX y declara `// @vitest-environment jsdom` en su primera línea.

**2. Buscar como el usuario**, en este orden:

1. `getByRole('button', { name: 'Sign in' })`: por su rol y su nombre accesible, como lo encuentra un lector de
   pantalla.
2. `getByLabelText('Name')`: los inputs, por su `<label>`.
3. `getByText('Page not found')`: el texto que no es interactivo.

`getByTestId` solo si no hay otra forma. **Por qué:** si el test no encuentra un botón por su rol y su nombre, una
persona con lector de pantalla tampoco, así que el test también detecta problemas de accesibilidad. Además, no depende
de las clases ni de la estructura del HTML, que cambian con el diseño.

**3. `getBy`, `queryBy` y `findBy`:**

| Variante  | Si no encuentra el elemento      | Cuándo se usa                                                         |
| --------- | -------------------------------- | --------------------------------------------------------------------- |
| `getBy`   | Lanza un error                   | El elemento tiene que estar                                           |
| `queryBy` | Devuelve `null`                  | Para comprobar que **no** está: `expect(...).not.toBeInTheDocument()` |
| `findBy`  | Espera y, si no aparece, rechaza | El elemento aparece después de algo asíncrono                         |

**4. `userEvent` en vez de `fireEvent`.** Se crea con `const user = userEvent.setup()` antes del `render`, y cada acción
lleva `await`: `await user.click(button)`. **Por qué:** `fireEvent.click` dispara solo el evento `click`; `user.click`
dispara la secuencia del navegador (`pointerdown`, `mousedown`, `focus`, `pointerup`, `mouseup`, `click`), así que el
componente reacciona como con un usuario real.

**5. Matchers de jest-dom:** `toBeInTheDocument`, `toBeDisabled`, `toBeEnabled`, `toHaveValue`, `toHaveTextContent`.
**Por qué:** se leen como una frase y, cuando fallan, el mensaje muestra el HTML que encontraron.

### Paso 7: setup de la fase 2

Instala: `npm install -D @testing-library/user-event @testing-library/jest-dom`

`src/setupTests.ts`:

```ts
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

afterEach(() => {
    cleanup();
});
```

En `vite.config.ts`, `defineConfig` pasa a importarse de `vitest/config` y se registra el archivo:

```ts
test: {
    setupFiles: ['./src/setupTests.ts'],
},
```

- **`cleanup`** desmonta lo que renderizó cada test. Testing Library lo hace solo cuando Vitest expone `afterEach` como
  global (`globals: true`), y aquí no (convención 8). Sin `cleanup`, el DOM de un test se queda para el siguiente, que
  puede encontrar elementos que no renderizó y fallar por algo que no tiene que ver con lo que prueba.
- **`@testing-library/jest-dom/vitest`** agrega los matchers y sus tipos al `expect` de Vitest. Sin él, el test falla
  con `Invalid Chai property: toBeInTheDocument`.
- **`defineConfig` de `vitest/config`** es el mismo de Vite, pero con los tipos de la clave `test`. Con el de `vite`,
  `npm run build` falla con `'test' does not exist in type 'UserConfigExport'`.
- El archivo vive en `src` para que `tsc -b` vea los tipos de los matchers al revisar los tests.
- Corre antes de **cada** archivo de test, también de los de Node. Cuesta poco: la suite pasó de unos 870 ms a unos
  900 ms.

### Paso 8: `GenericIcon`

Es el ícono por defecto de un link: un cuadrado con la inicial de su nombre.

Casos:

- Muestra la inicial en mayúscula: `github` → `G`.
- Sin nombre (`null` o `''`) muestra `?`.
- Snapshot del ícono con `size="large"` y `radius="round"`.

Cómo:

- `render(<GenericIcon name="github" />)` y después `expect(screen.getByText('G')).toBeInTheDocument()`. `screen` busca
  en todo el `document`, así que no hace falta guardar lo que devuelve `render`.
- Si `getByText` no encuentra el texto, el error muestra el HTML que se renderizó: con la función rota se ve la `g`
  minúscula en lugar de la `G`.
- `it.each([null, ''])` usa `%j` en el nombre del test, que muestra `null` y `""`. Con `%s`, el caso `''` quedaría con
  el nombre cortado.
- Snapshot: `const { asFragment } = render(...)` y `expect(asFragment()).toMatchSnapshot()`. `asFragment()` devuelve una
  copia del HTML renderizado.
- La primera vez, el snapshot **siempre pasa**: solo guarda el HTML en `__snapshots__/GenericIcon.test.tsx.snap`
  (Vitest muestra `Snapshots 1 written`). Por eso hay que leer el `.snap` antes de commitearlo: es la única vez que una
  persona revisa que ese HTML sea el correcto. Las siguientes veces lo compara, y si no coincide muestra el diff. Si el
  cambio fue a propósito, se actualiza con `npx vitest run -u`. El `.snap` se commitea junto al test.

**Por qué un solo snapshot:** falla con cualquier cambio del HTML, incluidas las clases de Tailwind. Con muchos, se
terminan actualizando sin leerlos y dejan de proteger. Sirve para HTML chico y estable como este; el comportamiento se
prueba con queries y matchers.

### Paso 9: `Dropdown`

Menú que se abre con un botón (`trigger`) y se cierra con otro clic en ese botón, con un clic afuera o desde su
contenido.

Casos:

- Empieza cerrado: su contenido no está en el DOM.
- Un clic en el trigger lo abre.
- Otro clic en el trigger lo cierra.
- Un clic afuera lo cierra.
- Un clic dentro del menú no lo cierra.
- Si `children` es una función, el `close` que recibe cierra el menú.

Cómo:

- El test le pasa su propio trigger y contenido (`trigger={<span>Options</span>}`), así el botón se busca con
  `getByRole('button', { name: 'Options' })`. Un helper `renderDropdown()` lo dibuja y `getTrigger()` lo busca.
- Cada test que hace clics es `async`, crea `const user = userEvent.setup()` antes del `render` y espera cada clic con
  `await`.
- Para comprobar que el menú está abierto, `getByText('Menu content')`; para comprobar que está cerrado,
  `queryByText('Menu content')` con `not.toBeInTheDocument()` (convención 3).
- Clic afuera: `await user.click(document.body)`.
- Para el caso de `children` como función, el test le pasa una función que dibuja un botón que llama a `close`:
  `{(close) => <button type="button" onClick={close}>New group</button>}`.

**Qué bug atrapa cada test:** en el rojo se metió un bug por vez en `Dropdown.tsx`. Con los cinco juntos, dos tests
pasaban igual, porque un bug tapaba a otro: si el menú empieza abierto, "lo abre" pasa aunque el trigger esté roto.

| Bug                                          | Tests que fallaron                                              |
| -------------------------------------------- | --------------------------------------------------------------- |
| Empieza abierto                              | Todos menos el del clic afuera                                  |
| El trigger solo abre                         | Otro clic en el trigger lo cierra                               |
| Cualquier clic lo cierra, también adentro    | Un clic dentro no lo cierra · otro clic en el trigger lo cierra |
| No escucha los clics afuera                  | Un clic afuera lo cierra                                        |
| El `close` que recibe el contenido no cierra | `children` como función                                         |

El tercero muestra por qué el trigger también cuenta como "adentro": `user.click` dispara `mousedown` y después
`click`. Si el `mousedown` del trigger cerrara el menú, el `click` lo volvería a abrir.

### Paso 10: `AuthGuard` y `GuestGuard`

Protegen las rutas: `AuthGuard` solo deja pasar con sesión y `GuestGuard` solo sin sesión. Los dos leen la sesión de
MSAL y, mientras MSAL la carga, muestran `Loading`.

Casos:

- `AuthGuard`: sin sesión redirige a `/`; con sesión muestra la ruta protegida.
- `GuestGuard`: con sesión redirige a `/home`; sin sesión muestra la ruta.
- Mientras MSAL arranca (`startup`) o procesa la vuelta de Entra (`handleRedirect`), los dos muestran `Loading`: no
  redirigen ni muestran la ruta.

Cómo:

- Rutas en memoria con páginas falsas, para ver a dónde llegó:

    ```tsx
    <MemoryRouter initialEntries={['/home']}>
        <Routes>
            <Route path="/" element={<p>Login page</p>} />
            <Route element={<AuthGuard />}>
                <Route path="/home" element={<p>Home page</p>} />
            </Route>
        </Routes>
    </MemoryRouter>
    ```

- MSAL se reemplaza con `vi.mock('@azure/msal-react', () => ({ useMsal: vi.fn(), useIsAuthenticated: vi.fn() }))`.
  Vitest sube el `vi.mock` al principio del archivo, antes de los imports, así que los guards ya reciben los hooks
  falsos.
- Un helper `mockSession({ isAuthenticated, inProgress })` fija lo que leen los guards: lo que devuelve
  `useIsAuthenticated` y el `inProgress` de `useMsal`. Los valores de `inProgress` salen de `InteractionStatus`, de
  `@azure/msal-browser`, que no se reemplaza.
- `useMsal` devuelve más campos (`instance`, `accounts`...) y TypeScript pide el objeto completo. Como los guards solo
  leen `inProgress`, el objeto falso se convierte con `as ReturnType<typeof useMsal>`.
- `Loading` no tiene texto, así que en esos casos se comprueba lo que **no** pasa: ni `Login page` ni `Home page` están
  en el DOM (`queryByText`, convención 3). Los dos estados van en un
  `it.each([InteractionStatus.Startup, InteractionStatus.HandleRedirect])`.

**Por qué se reemplaza MSAL:** sin el mock, `useMsal` necesitaría un `MsalProvider` con una `PublicClientApplication` de
verdad y una cuenta guardada en su caché para simular una sesión. Para probar qué decide el guard basta con controlar
los dos valores que lee.

### Paso 11: `CreateChainModal`

Modal para crear un grupo: un input para el nombre y el botón **Create Group**, que solo se habilita cuando el nombre es
válido.

Casos:

- Al abrirse, el input está vacío y **Create Group** está deshabilitado.
- Con solo espacios (`'   '`) sigue deshabilitado; con un nombre se habilita.
- Un clic en **Create Group** llama a `mutate` con `{ spaceId, body: { name, rank } }`, con el nombre sin los espacios
  de los bordes: `' Work '` → `'Work'`.
- Mientras crea (`isPending`), el botón dice `Creating...` y los dos botones están deshabilitados.

Las reglas del nombre (vacío, solo espacios, más de 100 caracteres) ya las prueba el schema en el paso 3: aquí basta con
ver que el botón sigue al schema. El cierre después de crear se practica en el paso 12, que ejecuta el `onSuccess` que
recibe `mutate`.

Cómo:

- `vi.mock('../../api', () => ({ useCreateChain: vi.fn() }))`, y en cada test
  `vi.mocked(useCreateChain).mockReturnValue(...)` con lo que usa el componente: `mutate` (un `vi.fn()`) e `isPending`.
  Como en el paso 10, el objeto falso se convierte con `as ReturnType<typeof useCreateChain>`.
- Se renderiza abierto y con datos fijos: `<CreateChainModal isOpen onClose={vi.fn()} spaceId="space-1" rank={1} />`.
- El modal se dibuja con `createPortal` en `document.body`, fuera del contenedor del test, pero `screen` busca en todo
  el `document`, así que lo encuentra igual (paso 8).
- El input se busca por su label, `getByLabelText('Name')` (convención 2), y se escribe con
  `await user.type(input, ' Work ')`.
- `mutate` también recibe un segundo argumento, las opciones con el `onSuccess`. Para comprobar solo el primero:
  `expect(mutate).toHaveBeenCalledWith({ spaceId: 'space-1', body: { name: 'Work', rank: 1 } }, expect.anything())`.

### Paso 12: `DeleteChainModal` (el más avanzado)

Pide confirmación para borrar un grupo y bloquea el botón **Delete** durante 3 segundos.

Casos:

- Al abrirse, el botón dice `Delete (3)` y está deshabilitado; a los 3 segundos dice `Delete` y se habilita.
- Un clic en **Delete** llama a `deleteChain` con `{ chainId, spaceId }`.
- Cuando el borrado termina bien, llama a `onClose`.
- Mientras borra, el botón dice `Deleting...` y **Cancel** está deshabilitado.
- **Cancel** llama a `onClose`.

Cómo:

- Fake timers, como en `useCountdown`, y `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })` para que
  user-event use el mismo reloj falso.
- Para el cierre, el `mutate` falso ejecuta el `onSuccess` que le pasa el componente (`mockImplementation`), como si la
  API hubiera respondido bien.

---

## Progreso

### Fase 1: unitarios

- [x] Paso 0: instalar Vitest y agregar los scripts
- [x] Paso 1: `utils/url.ts`
- [x] Paso 2: `utils/linkRank.ts`
- [x] Paso 3: schemas de zod
- [x] Paso 4: `toast.store`
- [x] Paso 5: `useCountdown` y `useDevice`
- [x] Paso 6: `api/services.ts` (no se testea)

### Fase 2: componentes

- [x] Paso 7: setup (`user-event`, `jest-dom` y `setupTests.ts`)
- [x] Paso 8: `GenericIcon`
- [x] Paso 9: `Dropdown`
- [ ] Paso 10: `AuthGuard` y `GuestGuard`
- [ ] Paso 11: `CreateChainModal`
- [ ] Paso 12: `DeleteChainModal`

### Pendiente

La práctica quedó en pausa después del paso 9. Al retomarla, se sigue en este orden (el plan detallado de cada paso está
en su sección de la guía de componentes):

1. **Paso 10, `AuthGuard` y `GuestGuard`:** a dónde lleva cada guard con sesión y sin ella, y qué muestra mientras MSAL
   carga la sesión.
2. **Paso 11, `CreateChainModal`:** el botón que se habilita con un nombre válido, lo que recibe `mutate` y los botones
   mientras crea.
3. **Paso 12, `DeleteChainModal`:** el botón **Delete** bloqueado 3 segundos, el borrado y el cierre del modal.
