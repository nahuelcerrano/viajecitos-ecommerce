# 05 · Frontend: componentes, props, contextos y rutas

Carpeta: `Frontend/src/`

```
src/
├── main.jsx               Punto de entrada (BrowserRouter + ScrollToTop)
├── ViajecitosApp.jsx      Providers globales
├── index.css              Directivas de Tailwind + body + scrollbar (theme en ../tailwind.config.js)
├── router/                AppRouter (rutas de primer nivel)
├── context/               Cart.jsx, Filters.jsx
├── helpers/               ScrollToTop.jsx
├── services/              carritoApi.js (llamadas a la API del carrito)
├── data/                  Mocks (destinos, hoteles, ads, banks, viajes, nosotros, ico)
├── ui/components/         Navbar, Footer, Newsletter, SectionImg(+Card)
├── contacto/              Página de contacto (navbar/footer propios)
└── viajes/
    ├── routes/            ViajesRoutes (rutas internas)
    ├── pages/             Home, About, Service, Viajes, Destinos, Hoteles
    ├── components/        Secciones y tarjetas
    ├── hooks/             useFetchDestinos, useFetchHoteles, useFilters
    └── helpers/           getPageByName
```

---

## 1. Árbol de providers

```
main.jsx
└── <React.StrictMode>
    └── <BrowserRouter>
        ├── <ScrollToTop/>              sube el scroll al cambiar de ruta
        └── <ViajecitosApp/>
            └── <HeroUIProvider>        tema/contexto de HeroUI
                └── <CartProvider>      CartContext
                    └── <FiltersProvider>   FiltersContext
                        └── <AppRouter/>
```

Cualquier componente debajo de `AppRouter` puede leer `CartContext` y `FiltersContext`.

---

## 2. Rutas

### Primer nivel — `router/AppRouter.jsx`

| Ruta | Componente | Layout |
|---|---|---|
| `/contacto` | `ContactPage` | Propio: `NavbarContact` + `FooterContact` |
| `/reedirecion` | `ContactFormRedic` | Ninguno (pantalla de "gracias", vuelve a `/` a los 3,5 s) |
| `/*` | `ViajesRoutes` | `Navbar` + contenido + `Footer` |

### Rutas internas — `viajes/routes/ViajesRoutes.jsx`

| Ruta | Página | Fuente de datos principal |
|---|---|---|
| `/home` | `HomePage` | Mocks |
| `/about` | `AboutPage` | Texto fijo |
| `/servicios` | `ServicePage` | Mocks |
| `/viajes` | `ViajesPage` | **API** (destinos y hoteles) + mocks (slider) |
| `/viajes/destinos` | `DestinosPage` | **API** `/api/destino` + filtros |
| `/viajes/hoteles` | `HotelesPage` | **API** `/api/hotel` + filtros |
| `/compras` | `Cart` | `CartContext` + mock `destinos` |
| cualquier otra | `<Navigate to='/home'/>` | — |

```
/
├── contacto ─────────────► ContactPage
├── reedirecion ──────────► ContactFormRedic ──(3,5 s)──► /
└── * ────────────────────► ViajesRoutes
                             ├── home
                             ├── about
                             ├── servicios
                             ├── viajes
                             │   ├── destinos
                             │   └── hoteles
                             ├── compras
                             └── * ──► redirect /home
```

---

## 3. Contextos

### `CartContext` — `context/Cart.jsx`

El carrito vive en la **API** (`/api/Carrito`). El contexto guarda el `CarritoDto` que devuelve el backend y llama a la API a través de `services/carritoApi.js` (los componentes nunca usan `fetch` directo).

- **Id del carrito:** se guarda en `localStorage` (`viajecitos.carritoId`). Al cargar la app, si hay un id, se pide `GET /api/Carrito/{id}`; si responde 404 (carrito borrado), se descarta y se empieza de cero.
- **Creación perezosa:** el carrito se crea (`POST /api/Carrito`) recién con el primer "Comprar". Un `ref` evita crear dos carritos si se hacen varios clicks seguidos.
- **Después de cada cambio** (las operaciones devuelven 204) se vuelve a pedir el carrito con `GET` y se actualiza el estado.

| Valor expuesto | Tipo | Qué hace |
|---|---|---|
| `items` | `ItemCarritoDto[]` (`{id, destinoId, hotelId, nombre, imagen, cantidad, precioUnitario, subtotal}`) | Ítems del carrito (`[]` si todavía no hay carrito) |
| `total` | number | Total calculado por la API |
| `isLoading` | boolean | `true` mientras se recupera el carrito guardado al iniciar |
| `error` | string \| null | Último error de la API (`detail` o `title` del ProblemDetails) |
| `addToCart({ destinoId } \| { hotelId })` | función → `Promise<boolean>` | Crea el carrito si hace falta y agrega 1 unidad. Devuelve `true`/`false` para el feedback del botón |
| `updateQuantity(itemId, cantidad)` | función → `Promise<boolean>` | `PUT` de la cantidad; `0` quita el ítem |
| `clearCart()` | función → `Promise<boolean>` | Vacía el carrito (el carrito sigue existiendo) |

Consumidores: `ViajesCard` (addToCart), `CartItem` (updateQuantity), `Cart` (items, total, isLoading, error, clearCart).

### `services/carritoApi.js`

Una función por endpoint: `crearCarrito`, `obtenerCarrito`, `agregarItem`, `actualizarCantidad`, `vaciarCarrito`. Todas revisan `response.ok`; si la API responde error, lanzan `ApiError` (`status` + mensaje del ProblemDetails).

### `FiltersContext` — `context/Filters.jsx`

| Valor expuesto | Tipo | Qué hace |
|---|---|---|
| `filters` | `{ DestinosPage: {continent, minPrice}, HotelesPage: {continent, minPrice} }` | Filtros guardados **por página** (valor inicial `{ continent: 'all', minPrice: 0 }`) |
| `setFilters` | setState | Actualiza los filtros |
| `currentPage` | `'default' \| 'DestinosPage' \| 'HotelesPage'` | Página activa |
| `setCurrentPage` | setState | La setean `DestinosPage` y `HotelesPage` al montarse y vuelven a `'default'` al desmontarse |

Se consume a través del hook `useFilters` (y directo en `DestinosPage` / `HotelesPage` para `setCurrentPage`).

---

## 4. Hooks y helpers

| Nombre | Archivo | Devuelve | Detalle |
|---|---|---|---|
| `useFetchDestinos()` | `viajes/hooks/useFetchDestinos.js` | `{ destinos, isLoading }` | `fetch('/api/destino')` una vez al montar |
| `useFetchHoteles()` | `viajes/hooks/useFetchHoteles.js` | `{ hoteles, isLoading }` | `fetch('/api/hotel')` una vez al montar |
| `useFilters()` | `viajes/hooks/useFilters.js` | `{ activeFilters, filterDestination(items), updateFilters(newValues) }` | Solo filtra si `currentPage` es `DestinosPage` o `HotelesPage`; en otra página devuelve la lista sin tocar. Criterio: `price >= minPrice` y (`continent === 'all'` o igual al del ítem) |
| `getPageByName(page)` | `viajes/helpers/getPageByName.js` | elementos de `viajes` (mock) con ese `page` | Valida `home, viajes, servicios, about, cart`; si no, lanza `Error` |
| `ScrollToTop` | `helpers/ScrollToTop.jsx` | `null` | Escucha `pathname` y hace scroll al tope |

---

## 5. Páginas y su árbol de componentes

Notación: `Componente(prop=valor)` · `← fuente de datos` · `→ contexto que usa`.

### Layout común (`ViajesRoutes`)

```
ViajesRoutes
├── Navbar                          estado local: fixed (scroll) · links + ícono carrito → /compras
├── <Routes> … página …
└── Footer
    ├── Newsletter                  input + botón (no envía nada)
    ├── SectionImg                  ← mock icoImg
    │   └── SectionImgCard × 6      ({id})
    └── links + íconos sociales
```

### `HomePage` (`/home`)

```
HomePage
├── PageHeader(page='home')
│   └── HeroBanner                  ({id, page, title, subtitle}) ← mock viajes
├── RecorridoSection                ← mock destinos.slice(0, 4)
│   └── RecorridoCard × 4           ({id, country, name, price})
├── AdSection                       ← mock ads
│   └── ImageSlider(ads)            estado local: currentIndex, avanza cada 5 s
├── DestinoSection                  ← mock destinos.slice(4, 11)
│   └── DestinoCard × 7             ({id, country, city, price})
├── OfertaSection                   ← mock ad_verano
│   └── OfertaCard × N              ({id, title, description, off})
└── NosotrosSection                 ← mock nosotros
    └── NosotrosCard × 4            ({id, title, description})
```

### `AboutPage` (`/about`)

```
AboutPage
├── PageHeader(page='about') → HeroBanner
└── AboutSection                    texto fijo (lorem ipsum)
```

### `ServicePage` (`/servicios`)

```
ServicePage
├── PageHeader(page='servicios') → HeroBanner
├── ServicesTours                   ← mock destinos.slice(13, 19)
│   └── ToursCards × 6              ({id, name, alt, price, discount, bank, rating, guide})
├── ServicesDiscount                ← mock ad_verano
│   └── OfertaCard × N              (reutilizado de OfertaSection)
└── ServicesBanks                   ← mock creditCard, debitCard, banks (sin props)
```

### `ViajesPage` (`/viajes`)

```
ViajesPage
├── PageHeader(page='viajes') → HeroBanner
├── ViajesSection(numCardsToShow=8) ← API /api/destino   → useFilters (sin filtrar: page 'default')
│   └── ViajesCard × 8              → CartContext.addToCart
├── Button "Ver más" → /viajes/destinos
├── ViajesAdSection                 ← mock ad_viajes
│   └── ImageSlider(ads)
├── HotelSection(numCardstoShow=8)  ← API /api/hotel
│   └── ViajesCard × 8              (reutilizado para hoteles)
└── Button "Ver más" → /viajes/hoteles
```

### `DestinosPage` (`/viajes/destinos`) y `HotelesPage` (`/viajes/hoteles`)

```
DestinosPage                        al montar: setCurrentPage('DestinosPage')
├── PageHeader(page='viajes') → HeroBanner
├── DestinoFilters                  → useFilters (activeFilters, updateFilters)
└── ViajesSection(numCardsToShow=34)
    └── ViajesCard × ≤34

HotelesPage                         al montar: setCurrentPage('HotelesPage')
├── PageHeader(page='viajes') → HeroBanner
├── DestinoFilters                  (mismo componente, filtros guardados aparte)
└── HotelSection(numCardstoShow=24)
    └── ViajesCard × ≤24
```

### `Cart` (`/compras`)

```
Cart                                → CartContext (items, total, isLoading, error, clearCart)
├── PageHeader(page='cart') → HeroBanner
├── mensaje de error (si la API falló) · "Cargando carrito..." · "carrito vacío"
├── CartItem × items  ← API (ItemCarritoDto)
│     ({id, nombre, imagen, cantidad, precioUnitario, subtotal})
│     → CartContext (updateQuantity)   "−" = cantidad−1 (0 quita) · "+" = cantidad+1 (deshabilitado en 99)
└── Total · "Seguir comprando" → /viajes/destinos · "Terminar compra" → clearCart()
```

### `ContactPage` (`/contacto`)

```
ContactPage
├── NavbarContact
├── ContactForm                     react-hook-form: name, lastname, email, number, message
│     onSubmit → navigate('/reedirecion')  (no envía datos a ningún lado)
└── FooterContact
```

---

## 6. Referencia de props por componente

**Recibe** = props de entrada. **Envía** = qué dispara hacia afuera (en este proyecto no hay callbacks por props: toda la comunicación hacia arriba pasa por Context o por navegación).

| Componente | Recibe (props) | Envía / efectos | Usado en |
|---|---|---|---|
| `PageHeader` | `page: string` | — | Todas las páginas de viajes, `Cart` |
| `HeroBanner` | `id, page, title, subtitle` (spread de `viajes`) | — | `PageHeader` |
| `RecorridoCard` | `id, country, name, price` | — | `RecorridoSection` |
| `DestinoCard` | `id, country, city, price` | — | `DestinoSection` |
| `OfertaCard` | `id, title, description, off` | — | `OfertaSection`, `ServicesDiscount` |
| `NosotrosCard` | `id, title, description` | — | `NosotrosSection` |
| `ImageSlider` | `ads: Array<{id, title, subtitle, description}>` | — | `AdSection`, `ViajesAdSection` |
| `ViajesSection` | `numCardsToShow: number` | Pasa `tipo='destino'` a cada `ViajesCard` | `ViajesPage`, `DestinosPage` |
| `HotelSection` | `numCardstoShow: number` *(con "t" minúscula)* | Pasa `tipo='hotel'` a cada `ViajesCard` | `ViajesPage`, `HotelesPage` |
| `ViajesCard` | `tipo: 'destino' \| 'hotel'` + `id/Id, url/Url, imageId/ImageId, name/Name, description/Description, price/Price` (acepta mock o API) | `addToCart({ destinoId })` o `addToCart({ hotelId })` vía `CartContext`; el botón muestra "Agregando...", "Agregado ✓" o "Error, reintentá" | `ViajesSection`, `HotelSection` |
| `DestinoFilters` | — | `updateFilters({minPrice})`, `updateFilters({continent})` vía `useFilters` | `DestinosPage`, `HotelesPage` |
| `ToursCards` | `id, name, alt, price, discount, bank, rating, guide` | — | `ServicesTours` |
| `CartItem` | `id, nombre, imagen, cantidad, precioUnitario, subtotal` (`ItemCarritoDto`) | `updateQuantity(id, cantidad ± 1)` vía `CartContext` | `Cart` |
| `SectionImgCard` | `id` | — | `SectionImg` |
| Resto (`Navbar`, `Footer`, `Newsletter`, `SectionImg`, `AboutSection`, `AdSection`, `ViajesAdSection`, `OfertaSection`, `NosotrosSection`, `RecorridoSection`, `DestinoSection`, `ServicesTours`, `ServicesDiscount`, `ServicesBanks`, `ContactForm`, `ContactFormRedic`, `NavbarContact`, `FooterContact`) | ninguna | Navegación (`Link`, `useNavigate`) | — |

---

## 7. Datos mock (`src/data/`)

| Export | Archivo | Forma | Usado por |
|---|---|---|---|
| `destinos` | `destinos.js` | `{id:'countryN', url, country, continent, name, alt, description, price:'400' (string), discount, bank, rating?, guide?}` | `RecorridoSection`, `DestinoSection`, `ServicesTours` |
| `hoteles` | `hoteles.js` | `{id, url:'hoteles', country, continent, name, alt, description, price}` | Importado en `HotelSection` pero ya no se usa (lo pisa el hook) |
| `viajes` | `viajes.js` | `{id, page, title, subtitle}` (imagen y textos del hero) | `getPageByName` |
| `ads`, `ad_viajes`, `ad_verano` | `ads.js` | `{id, title, subtitle?, description, off?}` | Sliders y ofertas |
| `creditCard`, `debitCard`, `banks` | `banks.js` | `{id, name, discount, img}` | `ServicesBanks` |
| `nosotros` | `nosotros.js` | `{id, title, description}` | `NosotrosSection` |
| `icoImg` | `ico.js` | `{id}` | `SectionImg` |
| `adVerano` | `verano.js` | — | **No se exporta en `index.js`; archivo sin uso** |

Imágenes: todas en `Frontend/public/` y se arman como `/{carpeta}/{id}.jpg` (`countries/`, `hoteles/`, `ads/`, `backgrounds/`, `ico/`).

### Diferencia de forma entre mock y API

| Campo | Mock | API (JSON camelCase) |
|---|---|---|
| id | `'country1'` / `'mirador_del_lago'` | Guid (`'3f2a…'`) |
| imagen | se usa `id` | se usa `imageId` |
| price | string (`'400'`) | number (`400`) |

`ViajesCard` ya contempla las dos formas; el resto de los componentes solo entiende la forma del mock.

---

## 8. Estilos y theme

Todo el estilo es con clases de **Tailwind** (+ los componentes de HeroUI). No hay archivos `.css` por componente. Migración hecha el 09/11/2026 (rama `refactor/tailwind-theme`).

### Dónde vive cada cosa

| Archivo | Qué tiene |
|---|---|
| `tailwind.config.js` | **Theme del proyecto** (fuente única de colores, fuentes, tamaños, sombras, gradientes, animaciones) + plugin `text-shadow` + theme de HeroUI |
| `src/index.css` | `@tailwind base/components/utilities`, `body` (`bg-surface font-sans antialiased`), `scroll-smooth` y estilos de la scrollbar |
| `index.html` | `<link>` a Google Fonts |

### Tokens del theme

| Tipo | Clase(s) | Valor | Dónde se usa |
|---|---|---|---|
| Color | `primary` | `#dc143c` | Newsletter, badge "% OFF", puntitos del slider. Definido en el theme de **HeroUI**, así que también aplica a `<Button color="primary">` |
| Color | `secondary` | `#dc146b` | Theme de HeroUI (parte del gradiente del navbar) |
| Color | `surface` / `surface-alt` | `#ebebeb` / `#efefef` | Fondo del `body` / bordes de cards |
| Color | `ink` | `#20222d` | Fondo del footer |
| Color | `muted` | `#808080` | Textos secundarios (descripciones de cards) |
| Color | `sky` | `#9fe9ff` | Títulos del slider |
| Color | `accent-blue` · `accent-mint` · `accent-green` · `accent-emerald` · `accent-deep` | `#25aae1` · `#40e495` · `#30dd8a` · `#2bb673` · `#30a071` | Botones "Comprar" y "Ver más", badge de rating de tours |
| Fuente | `font-sans` | Maven Pro (400–900) | Todo el sitio (default) |
| Fuente | `font-logo` | Italianno | Logo "Viajecitos" |
| Fuente | `font-display` | Gabarito 500 | Textos del slider |
| Tamaño | `text-hero` · `text-logo` | `3.125rem` · `4rem` | Título del `HeroBanner` · logo |
| Ancho | `max-w-site` | `1100px` | Contenedor del contenido (`max-w-site mx-auto`) |
| Sombra | `shadow-card` · `shadow-cart` · `shadow-accent` | — | `ViajesCard` · carrito · botón "Comprar" |
| Text-shadow | `text-shadow` · `-lg` · `-primary` · `-hero` | — | Navbar, slider, `RecorridoCard`, `HeroBanner` |
| Fondo | `bg-nav-gradient` · `bg-accent-gradient` · `bg-oferta-verano` · `bg-form` | — | Navbar fijo · botón "Comprar" · sección Paquetes Especiales · formulario de contacto |
| Animación | `animate-slide-in-down` · `animate-fade-in` | 1s · 0.5s | Navbar al scrollear / arriba de todo |

### Convenciones

- **Colores siempre desde el theme** (`bg-primary`, `text-muted`, `from-accent-blue`…), nunca un hex en el JSX. Si hace falta uno nuevo, se agrega a `tailwind.config.js`.
- **Pesos de fuente:** `font-medium` (500) para títulos y textos destacados; `font-bold` (700) solo en el logo.
- **Imágenes dinámicas:** solo la URL va en `style={{ backgroundImage: `url(...)` }}`; tamaño, posición y demás van como clases (`bg-cover bg-center`).
- **Ojo con `text-sm`, `text-base`, `text-xl`…:** además del tamaño setean `line-height`. Si un elemento necesita conservar un `line-height` propio (por ej. el navbar con `leading-[60px]`), hay que ponerlo explícito.
- **Valores puntuales** que no están en la escala de Tailwind se escriben con corchetes (`h-[350px]`, `pb-[60px]`) en vez de crear un `.css`.
