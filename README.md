# ECOMERCE KEKEOZ — Demo ecommerce

## Qué incluye

Demo completa en HTML5 + CSS3 + JavaScript vanilla, sin frameworks ni dependencias JS.

- `index.html`: home editorial con hero, categorías, destacados y beneficios.
- `productos.html`: buscador, filtros por categoría/precio y ordenación dinámica.
- `producto.html?id=1`: ficha dinámica con galería, tallas y carrito.
- `carrito.html`: acceso al carrito persistente.
- `contacto.html`: formulario de demo.
- `404.html`: página de error.
- Drawer de carrito disponible desde todas las páginas.
- `localStorage` para persistir el carrito.
- Barra inferior móvil con Inicio, Categorías, Buscar, Favoritos y Carrito.
- Popover de categorías en móvil.
- Diseño mobile-first con breakpoints 768px y 1024px.
- Accesibilidad básica: HTML semántico, labels, alt, focus states y navegación de teclado.

## Estructura

```text
ECOMERCE KEKEOZ/
├── index.html
├── productos.html
├── producto.html
├── carrito.html
├── contacto.html
├── 404.html
├── css/
│   ├── style.css
│   ├── components.css
│   └── responsive.css
├── js/
│   ├── main.js
│   ├── products.js
│   ├── cart.js
│   └── filters.js
├── images/
│   ├── logo/
│   ├── productos/
│   ├── banners/
│   └── iconos/
└── README.md
```

## Productos y categorías

Se han incorporado las 12 imágenes entregadas por el cliente.

El Shopify proporcionado estaba protegido por contraseña durante la auditoría, por lo que no fue posible verificar desde fuera sus categorías internas. Instagram también limitó el acceso automatizado. Como respaldo, se contrastó información pública de Kekos en Vigo: se describe la actividad alrededor de medias, calcetines y leggings, además de lencería/moda. 

Por eso, para que la demo sea coherente con las 12 imágenes entregadas, se han creado estas tres familias editables:

1. Bailarinas
2. Leggings
3. Medias y lencería

**Nota importante:** el briefing menciona “moda infantil”, pero las 12 imágenes suministradas corresponden visualmente a bailarinas, leggings, medias/pantys y lencería de adulto. La demo respeta los productos realmente entregados en vez de inventar productos infantiles.

## Cambiar productos

Edita únicamente `js/products.js`.

Cada producto usa:

```js
{
  id: 1,
  nombre: "Nombre",
  precio: 19.95,
  categoria: "Categoría",
  imagenes: [
    "images/productos/imagen.png",
    "images/productos/imagen-v2.webp",
    "images/productos/imagen-v3.webp"
  ],
  descripcion: "Descripción",
  tallas: ["S","M","L"],
  destacado: true
}
```

Para añadir una categoría nueva, basta con usar el nuevo texto en `categoria`; el menú y los filtros la detectan automáticamente.

## Imágenes

Las imágenes principales son las entregadas por el cliente. Para cumplir la galería de 2–3 vistas en esta demo se han generado dos variantes ligeras (`-v2.webp` y `-v3.webp`) a partir de cada imagen original. En producción conviene sustituirlas por fotografías reales adicionales del producto.

## Ejecutar

Para una demo rápida, abre `index.html` en el navegador.

Para probarla como sitio local con un servidor:

```bash
python -m http.server 8000
```

y visita `http://localhost:8000`.

No hay backend: el checkout es simulado y el formulario muestra una confirmación local.

## Identidad visual

La paleta parte del azul turquesa dominante del logo entregado, aproximadamente:

- `#3496B8` — azul Kekos principal
- `#17627D` — azul oscuro para contraste
- `#EAF6FA` — azul muy claro
- `#D88E9C` — acento rosado
- `#17313A` — texto principal
- `#687B82` — texto secundario
- `#FFFDFC` — fondo cálido

La tipografía usa **Quicksand** para titulares y marca editorial, con **DM Sans** para interfaz y textos. La elección busca mantener el carácter redondeado y amable del logotipo sin depender de una fuente propietaria.

## Integración futura

La arquitectura está preparada para conectar:

- Shopify / Storefront API
- pasarela de pago
- clientes/usuarios
- favoritos persistentes
- CMS
- stock real
- analytics y Meta Pixel
- formulario con backend

El catálogo está desacoplado en `products.js`, por lo que no hay que modificar HTML para añadir productos.


## Mejoras estructurales de accesibilidad/SEO

Esta revisión incorpora:

- títulos del footer sin estilos inline mediante `.footer-title`;
- enlaces placeholder del footer identificados con `aria-disabled` y aviso accesible;
- newsletter con `role="form"`, `aria-labelledby` y botón `type="submit"`;
- texto alternativo descriptivo en el logo;
- menú hamburguesa móvil funcional con apertura/cierre, `aria-expanded`, foco inicial y cierre con Escape;
- meta descripción específica para la home;
- hero servido desde una ruta relativa local;
- heading semántico e identificable para “Por qué Kekos”.


## Datos locales incorporados

- Dirección: Av. das Camelias, 141, Freijeiro, 36211 Vigo, Pontevedra
- Teléfono: 986 20 53 29
- Horario publicado: lunes a sábado, 10:00–14:00 y 17:00–20:30; domingo cerrado. Se recomienda confirmar el horario antes de desplazarse.
- Actividad pública: medias, calcetines y leggings, además de categorías relacionadas con lencería, ropa interior y complementos.
- Valoración pública localizada: 4,8/5 con más de 20 reseñas en Páginas Galegas.
- La sección "Sobre nosotros" utiliza la fotografía proporcionada en la conversación.
