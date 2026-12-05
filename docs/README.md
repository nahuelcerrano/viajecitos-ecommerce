# Documentación técnica — Viajecitos

E-commerce de viajes: SPA en React que consume una API REST en .NET 10 con PostgreSQL en Docker.
Esta carpeta describe **cómo está hecho el proyecto hoy** (relevado del código el 07/11/2026). Si cambia el código, actualizar el documento que corresponda en el mismo commit.

| # | Documento | Contenido |
|---|---|---|
| 01 | [Tecnologías y paquetes](01-tecnologias-y-paquetes.md) | Stack, versiones, NuGet y npm con para qué se usa cada uno |
| 02 | [Cómo ejecutar](02-como-ejecutar.md) | Comandos de Docker, .NET, EF Core (migraciones) y Yarn |
| 03 | [Arquitectura](03-arquitectura.md) | Diagrama de capas en ASCII, equivalencia con N-Capas de DAS, flujo de una petición |
| 04 | [Backend: modelo de clases](04-backend-modelo-de-clases.md) | Entidades, interfaces, repositorios, controladores, relaciones y endpoints |
| 05 | [Frontend: componentes](05-frontend-componentes.md) | Providers, rutas, contextos, hooks, árbol de componentes y props |

## Estado actual

| Área | Estado |
|---|---|
| Base de datos (Docker + migraciones) | ✅ Migraciones automáticas al iniciar la API · credenciales fuera del repo |
| API de catálogo (Destino, Hotel) | ✅ `GET` listado y por id |
| Carrito en backend | ✅ `CarritoController` + `CarritoService` (crear, ver, agregar, cambiar cantidad, quitar, vaciar) |
| Capa de servicios (BLL) | ✅ `Viajecitos.Services`: reglas de negocio, DTOs y excepciones; los controladores solo manejan HTTP |
| DTOs | 🟡 Solo el carrito (en la BLL); Destino y Hotel exponen la entidad |
| Front conectado a la API | 🟡 Catálogo (`ViajesSection`, `HotelSection`: `/viajes`, `/viajes/destinos`, `/viajes/hoteles`) y carrito (`/compras`). Home, servicios y nosotros siguen con mocks |
| Carrito en front | ✅ Usa la API (`CartContext` + `services/carritoApi.js`); el id del carrito se guarda en `localStorage` (09/11/2026) |
| Estilos del front | ✅ Solo Tailwind con theme propio en `tailwind.config.js` (09/11/2026, ver [05 § 8](05-frontend-componentes.md#8-estilos-y-theme)) |
| Checkout / autenticación | ❌ Pendiente |

## Repositorio, ramas y deploy

- Repo: <https://github.com/nahuelcerrano/viajecitos-ecommerce> (antes `viajecitos-react`; GitHub redirige las URLs viejas).
- `main`: rama de desarrollo integrado. Las ramas `feat/...` y `refactor/...` salen de `main` y vuelven con `git merge --no-ff`.
- `demo`: rama que despliega **Vercel** a producción. Es la versión del front que funciona solo con mocks, porque en Vercel no hay backend. Cuando la API esté publicada, Vercel vuelve a desplegar `main` y `demo` se puede borrar.

## Problemas detectados

Encontrados al leer el código para esta documentación. **No se corrigió nada**: quedan listados para resolverlos en tareas aparte.

### Backend / infraestructura

1. ~~**Volumen de Docker mal montado.** `docker-compose.yml` monta `postgres_data:/var/lib/postgresql/postgres_data`; Postgres escribe en `/var/lib/postgresql/data`. Los datos se pierden al recrear el contenedor.~~ **Resuelto (07/11/2026):** ahora monta en `/var/lib/postgresql/data`.
2. ~~**`EnsureCreatedAsync()` en `DbInitializer`.** No usa migraciones. Si la API arranca antes de `dotnet ef database update`, crea las tablas sin historial y las migraciones posteriores fallan. Conviene reemplazarlo por `context.Database.MigrateAsync()`.~~ **Resuelto (07/11/2026):** la API aplica las migraciones al arrancar.
3. ~~**Contraseña de la base versionada.** `appsettings.json` (que sí se sube a Git) tiene `Password=password123`. Para desarrollo local alcanza, pero lo prolijo es moverla a *User Secrets* o a `appsettings.Development.json` (que ya está en `.gitignore`).~~ **Resuelto (07/11/2026):** la API la lee de *User Secrets* y Docker Compose de `.env` (hay un `.env.example` de plantilla). Ojo: `password123` sigue en el historial de Git, por eso conviene usar otra contraseña.
4. ~~**Sin regla "destino O hotel" en `ItemCarrito`.** Nada impide un ítem con los dos ids o con ninguno.~~ **Resuelto (08/11/2026):** lo valida `CarritoService` en la BLL (400).
5. ~~**El seeding depende de la carpeta de ejecución** (`Directory.GetCurrentDirectory()`). Usar `AppContext.BaseDirectory` y copiar los JSON al output lo haría independiente.~~ **Resuelto (07/11/2026):** se hizo exactamente eso.

### Frontend

6. ~~**"Comprar" no funciona con datos de la API.** `ViajesCard` llama `addToCart(guid)`, pero `CartContext` solo tiene claves `country1…N` del mock: `undefined + 1` da `NaN`. Además `Cart` recorre el mock `destinos`, así que los ítems que vienen de la API (y todos los hoteles) nunca aparecen en el carrito. Se resuelve al conectar el carrito con la API.~~ **Resuelto (09/11/2026):** el carrito del front pasó a la API; `ViajesCard` manda `destinoId` u `hotelId` según la prop `tipo` y `/compras` muestra lo que devuelve `GET /api/Carrito/{id}` (destinos y hoteles).
7. **`DestinoCard` espera la prop `city`**, pero los destinos tienen `name`: en el home las tarjetas muestran el país sin ciudad.
8. **Links rotos a `/contact`** en `Footer` y `FooterContact` (la ruta es `/contacto`): caen en el comodín y van a `/home`.
9. ~~**`removeFromCart` permite cantidades negativas.**~~ **Resuelto (09/11/2026):** el "−" manda `cantidad − 1` a la API y en `0` el ítem se quita.
10. **Hooks de fetch sin control de error HTTP.** No revisan `response.ok`; un 404/500 termina en error de parseo o en lista vacía sin aviso al usuario.
11. **Código muerto:** `viajes/pages/index.js` exporta `TripPage` y `OfficePage`, que no existen; `data/verano.js` no se usa; `ViajesSection` y `HotelSection` importan mocks que ya no usan; `useFetchDestinos` importa `use` sin usarlo.
12. **Prop con nombre inconsistente:** `numCardsToShow` (ViajesSection) vs `numCardstoShow` (HotelSection).
13. **Detalles visuales pendientes de la migración a Tailwind (09/11/2026).** En la migración se mantuvo a propósito el aspecto anterior; quedan para corregir:
    - El botón "Contacto" del `Navbar` usa `bg-rose-700` en vez de `bg-primary`.
    - En `Cart`, la lista tiene `leading-[60px]` (herencia de una regla global vieja de `ul`) y la descripción de cada ítem queda muy espaciada.
    - Clases que no existen en Tailwind y no hacen nada: `grid-row-1/2/3` (`ServicesBanks`, `ToursCards`), `grid-rows-0` (`ServicesTours`), `h-100` (`Newsletter`).
    - `#131313` en los botones del carrito: último hex fuera del theme.
    - Otros pesos: `font-extrabold` (`CartItem`, `ServicesBanks`, `ToursCards`), `font-semibold` (subtítulo del `HeroBanner`) y `<b>` (precio en `CartItem`) siguen más gruesos que el 500 elegido.

### README principal

14. ~~El *Roadmap* marca como hechos la conexión al backend, la autenticación y los hoteles en el carrito, que todavía están pendientes. También menciona un formulario de **registro** que no existe (solo hay contacto).~~ **Resuelto (07/11/2026):** Roadmap actualizado, se quitó "Registro", se corrigió la ruta de instalación (`cd viajecitos-react/Frontend`) y se agregó el link a esta carpeta.
