# Componentes del frontend · Plataforma Proyectos Finales TUP

Componentes React reutilizables extraídos del prototipo UX/UI (9 pantallas).
Stack según RNF-001: **Next.js + TypeScript estricto + Tailwind CSS v4**.

## Dónde va cada cosa

Copiá el contenido de `src/` de este zip dentro del `src/` de tu proyecto (si te pregunta por archivos repetidos, como `app/`, combiná las carpetas):

```
src/
├── app/                         ← PÁGINAS (cada carpeta = una URL)
│   ├── (public)/                ← páginas públicas; el nombre entre paréntesis NO aparece en la URL
│   │   ├── layout.tsx           ← encabezado + pie compartidos
│   │   └── page.tsx             ← landing ("/")
│   ├── globals.css              ← ya existe; ver "Configuración" abajo
│   ├── tokens.css               ← colores, radios y sombras del diseño
│   └── ui-kit/                  ← catálogo visual de componentes (localhost:3000/ui-kit)
├── components/
│   ├── ui/                      ← piezas genéricas, SIN lógica de negocio
│   │   ├── Button, Chip, Pill, Card, Avatar, Alert, Eyebrow, Badges,
│   │   │   Breadcrumb, EmptyState, ConfirmBar, ProjectImage, AppLink, icons
│   │   ├── forms/               ← Input, Field, TextField, Choice, SearchInput, TagInput, Dropzone
│   │   ├── navigation/          ← Pagination, FilterChips, SegmentedTabs, Stepper, SidebarMenu, FilterPanel
│   │   └── data/                ← DataTable, StatCard, InfoCard, ActivityFeed
│   ├── layout/                  ← estructura de página: TopBar, Navbar, Footer, Hero, DashboardLayout…
│   ├── features/                ← piezas de una funcionalidad concreta
│   │   ├── projects/            ← ProjectCard, ProjectGallery, ReviewDecisionPanel…
│   │   └── auth/                ← LoginForm, RegisterForm
│   └── index.ts                 ← "puerta de entrada": exporta todos los componentes
├── constants/
│   └── index.ts                 ← roles, estados, carreras, límites, rutas, navegación
└── lib/
    ├── cn.ts                    ← une clases de Tailwind (lo usan todos los componentes)
    └── initials.ts              ← "Nombre Apellido" → "NA"
```

**Cómo decidir dónde crear un componente nuevo**
- ¿Se podría usar en cualquier proyecto y no sabe nada de proyectos/alumnos/docentes? → `components/ui/`
- ¿Es parte de la estructura de la página (barra, pie, contenedores)? → `components/layout/`
- ¿Sabe de una funcionalidad concreta (proyectos, usuarios, revisiones…)? → `components/features/<funcionalidad>/`
- ¿Solo se usa en una página? → dejalo junto a esa página, dentro de `app/`.

## Configuración (una sola vez)

1. Dependencias: `npm i clsx tailwind-merge`
2. En `src/app/globals.css`, debajo del import de Tailwind:
   ```css
   @import "tailwindcss";
   @import "./tokens.css";
   ```
3. Fuente Inter en `src/app/layout.tsx`:
   ```tsx
   import { Inter } from "next/font/google";
   const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
   // <html lang="es" className={inter.variable}>
   // y en tokens.css cambiá --font-sans por: var(--font-inter), system-ui, sans-serif
   ```
4. El alias `@/` apunta a `src/` (create-next-app lo configura por defecto en `tsconfig.json`: `"paths": { "@/*": ["./src/*"] }`).
5. Borrá el `src/app/page.tsx` que trae create-next-app: la landing ahora es `src/app/(public)/page.tsx` (si quedan los dos, Next.js da error por ruta duplicada).
6. Probalo: `npm run dev` y abrí `http://localhost:3000/ui-kit`.

## Cómo se importa

```tsx
import { Button, ProjectCard, Navbar } from "@/components";   // componentes
import { ROUTES, LIMITS, PROJECT_STATUS } from "@/constants"; // datos fijos
import { cn } from "@/lib/cn";                                // utilidades
```

## Constantes y variables globales

| Dónde | Qué contiene | Cómo usarlo |
|---|---|---|
| `app/tokens.css` | Variables CSS: colores (`--color-brand`…), radios, sombras, fuente, ancho de contenedor | Clases Tailwind: `bg-brand`, `text-ink-muted`, `border-line`, `rounded-card`, `shadow-lift`, `max-w-wrap`, `bg-hero` |
| `constants` → `BRAND` | Mismos colores en JS (gráficos, estilos inline, emails) | `BRAND.brand` |
| `SITE` | Nombre, franja superior, descripción y leyenda del footer | `SITE.topBarText` |
| `ROLES`, `ROLE_LABELS`, `ROLE_HOME` | Roles y panel de destino tras el login | `ROLE_HOME[user.role]` |
| `CAREERS`, `CAREER_NAMES`, `PROJECT_CATEGORIES`, `TECH_SUGGESTIONS` | Listas de negocio | `<SelectField options={CAREERS} />` |
| `PROJECT_STATUS`, `VISIBILITY`, `USER_STATUS`, `INVITATION_STATUS` | Etiqueta + color de cada estado | `<StatusPill status="aprobado" />` |
| `REVIEW_DECISIONS` | Dictámenes y cuáles exigen comentarios | |
| `LIMITS` | Máx. imágenes (5), MB por imagen (5), resumen (160), contraseña (8), SLA de revisión (15 días), tamaño de página (9) | `LIMITS.maxImages` |
| `ROUTES` | Todas las rutas de la app | `ROUTES.project(id)` |
| `NAV_LINKS`, `ADMIN_MENU` | Navegación por rol | `<Navbar links={NAV_LINKS.alumno} />` |

**Regla:** textos de estados, listas, límites y rutas se agregan o cambian SOLO en `constants/index.ts`; los colores, SOLO en `app/tokens.css` (y su espejo `BRAND`).

## Reglas de negocio ya incluidas
- `ReviewDecisionPanel`: observar/rechazar exige comentarios (RF-008).
- `ProjectLinks`: el repositorio solo se muestra si se le pasa `repoUrl`; pasalo únicamente si los autores declararon autorización de código (RF-013).
- `ConfirmBar`: confirmación explícita para ocultar/dar de baja (RF-010).
- `Dropzone`: valida formato, tamaño y cantidad (RF-005).
- `RegisterForm`: aviso de aprobación pendiente y error de correo duplicado (RF-001).

## Convenciones
- Estilos solo con clases Tailwind y tokens; sin colores hexadecimales sueltos.
- Todo `className` que recibe un componente se fusiona con `cn()` y gana sobre los estilos base.
- Los componentes con estado o eventos llevan `"use client"` arriba; el resto funciona en Server Components.
- Enlaces siempre con `AppLink` (único punto de acople con `next/link`); imágenes con `ProjectImage` (único lugar para pasar a `next/image`).
- Componente nuevo: crealo en la carpeta que corresponda, exportalo en `components/index.ts` y agregalo a `app/ui-kit/Showcase.tsx`.

## Notas
- Pensado para **Tailwind v4**. Con v3, los tokens pasan a `theme.extend` en `tailwind.config.ts` con los mismos nombres.
- Verificado: compila y renderiza (servidor y navegador) sin errores y las interacciones funcionan. No se corrió `tsc` estricto con tipos de React (no estaban disponibles): corré `npx tsc --noEmit` en el proyecto real.
- Antes de publicar, borrá o protegé la ruta `app/ui-kit/`.
