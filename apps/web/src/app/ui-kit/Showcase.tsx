"use client";

/**
 * Catálogo visual de componentes: se ve en http://localhost:3000/ui-kit
 * (la ruta la define page.tsx de esta misma carpeta). Borrala o protegela antes de publicar.
 */
import { useState } from "react";
import {
  ActivityFeed, Alert, Avatar, Breadcrumb, Button, Card, Checkbox, Chip, ConfirmBar,
  DashboardLayout, DataTable, Dropzone, EmptyState, Eyebrow, FilterChips, FilterGroup,
  FilterPanel, FilterSelect, Footer, FormSection, Hero, IconBadge, InfoCard, Navbar, NotificationBell,
  NumberBadge, OptionGroup, Pagination, Pill, ProjectCard, ProjectGallery, ProjectGrid, ProjectLinks, Radio,
  ReviewChecklist, ReviewDecisionPanel, SearchInput, SectionHeading, SegmentedTabs, SelectField, SidebarItem,
  SidebarMenu, StatCard, StatGrid, StatusPill, Stepper, TagInput, TeamList, TextField, TextareaField, TopBar,
  UserMenu, LoginForm, RegisterForm, Container, ShieldCheckIcon, type ProjectSummary, type NotificationItem,
} from "@/components";

const projects: ProjectSummary[] = [
  { id: "1", title: "Sistema de gestión de turnos", summary: "Reserva y administración de turnos para centros de atención, con recordatorios automáticos.", techs: ["React", "Node.js", "PostgreSQL"], author: "Nombre Apellido y otros", year: 2026, href: "/proyectos/1" },
  { id: "2", title: "Tablero de monitoreo energético", summary: "Visualización del consumo de sensores IoT con alertas por umbral.", techs: ["Python", "PostgreSQL"], author: "Nombre Apellido", year: 2025, href: "/proyectos/2" },
  { id: "3", title: "Catálogo de emprendimientos locales", summary: "Directorio colaborativo para dar visibilidad a emprendedores del barrio.", techs: ["React", "Node.js"], author: "Nombre Apellido y otros", year: 2024, href: "/proyectos/3" },
];

type Row = { title: string; author: string; year: string; status: "en_revision" | "observado" | "aprobado" | "rechazado" };
const rows: Row[] = [
  { title: "Sistema de gestión de turnos", author: "Nombre Apellido y otros", year: "2026", status: "en_revision" },
  { title: "Plataforma de control de stock", author: "Nombre Apellido", year: "2026", status: "observado" },
  { title: "Tablero de monitoreo energético", author: "Nombre Apellido", year: "2025", status: "aprobado" },
  { title: "Reservas para canchas deportivas", author: "Nombre Apellido y otros", year: "2025", status: "rechazado" },
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-12">
      <Container>
        <Eyebrow>{title}</Eyebrow>
        <div className="mt-6 flex flex-col gap-8">{children}</div>
      </Container>
    </section>
  );
}

export default function Showcase() {
  const [tab, setTab] = useState("login");
  const [tech, setTech] = useState("Todos");
  const [page, setPage] = useState(2);
  const [techs, setTechs] = useState(["React", "Node.js"]);
  const [checks, setChecks] = useState([
    { id: "a", label: "Autoría confirmada por los integrantes", checked: true },
    { id: "b", label: "Autorización para mostrar el código", checked: true },
    { id: "c", label: "Enlaces de repositorio y demo funcionan", checked: false },
  ]);
  const [notifs, setNotifs] = useState<NotificationItem[]>([
    { id: "1", title: "Tu proyecto fue aprobado", text: "Tablero de monitoreo energético ya es público.", time: "Hace 1 día" },
    { id: "2", title: "Tu proyecto fue observado", text: "Plataforma de control de stock tiene comentarios.", time: "Hace 3 días" },
    { id: "3", title: "Tu cuenta fue habilitada", text: "Ya podés cargar proyectos.", time: "Hace 2 semanas", read: true },
  ]);

  return (
    <div className="bg-white">
      <TopBar text="Tecnicatura Universitaria en Programación" links={[{ label: "Aulas Virtuales ↗", href: "https://example.com" }, { label: "Contacto", href: "/contacto" }]} />
      <Navbar links={[{ label: "Inicio", href: "/", active: true }, { label: "Proyectos", href: "/proyectos" }, { label: "Estudiantes", href: "/estudiantes" }]}>
        <NotificationBell items={notifs} onMarkAllRead={() => setNotifs((n) => n.map((x) => ({ ...x, read: true })))} />
        <UserMenu name="Nombre Apellido" logoutHref="/" />
      </Navbar>
      <Hero
        size="lg"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Proyectos Finales" }]}
        badges={<Chip variant="onHero" size="lg" className="text-base">Portafolio institucional</Chip>}
        title="Proyectos Finales TUP"
        description="Los trabajos finales de la Tecnicatura Universitaria en Programación, validados por docentes y abiertos a todos."
        actions={<><Button variant="white" size="lg" rightIcon={<span aria-hidden>↗</span>} href="/proyectos">Explorar proyectos</Button><Button variant="ghost" size="lg" href="/login">Publicar mi proyecto</Button></>}
      />

      <Block title="Botones, chips y estados">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primario</Button><Button variant="outline">Outline</Button><Button variant="link">Rechazar</Button>
          <Button size="sm">Pequeño</Button><Button disabled>Deshabilitado</Button>
          <span className="rounded-field bg-brand p-2"><Button variant="white">White</Button> <Button variant="ghost">Ghost</Button></span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Chip>React</Chip><Chip size="md" onRemove={() => {}}>PostgreSQL</Chip>
          <StatusPill status="en_revision" /><StatusPill status="observado" /><StatusPill status="aprobado" /><StatusPill status="rechazado" />
          <Pill tone="approved">Público</Pill><Pill tone="neutral">Privado</Pill>
          <Avatar name="Nombre Apellido" /><Avatar name="Nombre Apellido" tone="brand" />
          <NumberBadge n={1} /><IconBadge><ShieldCheckIcon /></IconBadge>
        </div>
        <Breadcrumb tone="light" items={[{ label: "‹ Proyectos asignados", href: "/panel" }, { label: "Sistema de gestión de turnos" }]} />
        <div className="grid gap-4 md:grid-cols-2">
          <Alert tone="success" title="Proyecto aprobado.">Se notificó al alumno autor. <a className="font-bold underline" href="#">Volver a mis proyectos</a></Alert>
          <Alert tone="error" title="Proyecto observado.">El alumno recibirá tus comentarios.</Alert>
          <Alert tone="note" title="Tiempo de revisión.">El equipo docente se propone responder en menos de 15 días hábiles.</Alert>
          <ConfirmBar title="¿Ocultar este proyecto?" onCancel={() => {}} onConfirm={() => {}}>Pasará a privado y dejará de verse en el catálogo.</ConfirmBar>
        </div>
      </Block>

      <Block title="Proyectos">
        <SectionHeading eyebrow="PROYECTOS APROBADOS" title="Últimos trabajos publicados" action={<Button variant="outline" href="/proyectos" rightIcon={<span aria-hidden>↗</span>}>Ver todos los proyectos</Button>} />
        <ProjectGrid columns={3}>{projects.map((p) => <ProjectCard key={p.id} project={p} variant="featured" />)}</ProjectGrid>
        <ProjectGrid>{projects.map((p) => <ProjectCard key={p.id} project={p} variant="catalog" />)}</ProjectGrid>
        <ProjectGrid>{projects.map((p) => <ProjectCard key={p.id} project={p} variant="compact" />)}</ProjectGrid>
        <ProjectCard project={projects[0]!} variant="row" />
      </Block>

      <Block title="Catálogo: búsqueda y filtros">
        <div className="flex flex-wrap items-start gap-10">
          <div className="w-[280px]">
            <FilterPanel onClear={() => {}}>
              <FilterSelect id="anio" label="AÑO" options={["Todos los años", "2026", "2025"]} />
              <FilterGroup legend="TIPO DE PROYECTO"><Checkbox label="Aplicación web" /><Checkbox label="Análisis de datos" /></FilterGroup>
            </FilterPanel>
          </div>
          <div className="min-w-0 flex-1 basis-[500px]">
            <SearchInput aria-label="Buscar proyectos" placeholder="Buscar por título, tecnología o estudiante" />
            <FilterChips className="mt-5" label="Filtrar por tecnología" value={tech} onChange={setTech} options={["Todos", "React", "Node.js", "Python", "Java"].map((v) => ({ value: v, label: v }))} />
            <Pagination page={page} pageCount={9} onPageChange={setPage} />
            <EmptyState className="mt-8" title="Sin coincidencias" action={<Button variant="outline">Limpiar filtros</Button>}>No encontramos proyectos con esos filtros.</EmptyState>
          </div>
        </div>
      </Block>

      <Block title="Detalle de proyecto">
        <div className="flex flex-wrap items-start gap-12">
          <div className="min-w-0 flex-[1_1_640px]"><ProjectGallery images={[{}, {}, {}, {}]} /></div>
          <div className="flex w-[380px] flex-col gap-5">
            <ProjectLinks demoUrl="https://example.com" repoUrl="https://github.com/org/repo" />
            <InfoCard title="Equipo"><TeamList members={[{ name: "Nombre Apellido", role: "Desarrollo Full Stack", href: "/estudiantes/1" }]} /></InfoCard>
          </div>
        </div>
      </Block>

      <Block title="Formularios">
        <div className="grid max-w-[900px] gap-6">
          <FormSection n={1} title="Datos generales">
            <TextField label="Título del proyecto" placeholder="Ej.: Sistema de gestión de turnos" required />
            <TextField label="Resumen corto" hint="Máximo 160 caracteres. Se muestra en las tarjetas del catálogo." />
            <TextField label="Demo en producción" error="Ingresá una URL válida." defaultValue="htp:/mal" />
            <TextareaField label="Descripción completa" rows={4} />
            <div className="grid grid-cols-2 gap-4"><SelectField label="Año" options={["2026", "2025"]} /></div>
          </FormSection>
          <FormSection n={2} title="Tecnologías y enlaces"><TagInput value={techs} onChange={setTechs} suggestions={["React", "Node.js", "Java"]} /></FormSection>
          <FormSection n={3} title="Imágenes"><Dropzone onFiles={() => {}} /></FormSection>
          <FormSection n={4} title="Visibilidad y autorización">
            <OptionGroup legend="Visibilidad del proyecto"><Radio name="v" defaultChecked label={<><b>Público.</b> Aparece en el catálogo una vez aprobado.</>} /><Radio name="v" label={<><b>Privado.</b> Lo ven solo los autores y los docentes.</>} /></OptionGroup>
            <Checkbox label={<>Declaro tener autorización para publicar el <b>código</b>.</>} />
          </FormSection>
          <Card padding="md"><Stepper current={1} items={[{ title: "En revisión", text: "Queda asignado a un docente." }, { title: "Dictamen docente", text: "Aprobado, observado o rechazado." }, { title: "Publicado", text: "Aparece en el catálogo." }]} /></Card>
        </div>
      </Block>

      <Block title="Ingreso y registro">
        <div className="grid gap-8 md:grid-cols-2">
          <Card padding="lg" className="shadow-auth">
            <SegmentedTabs label="Acceso" value={tab} onChange={setTab} options={[{ value: "login", label: "Ingresar" }, { value: "reg", label: "Registrarme" }]} />
            <div className="mt-8">{tab === "login" ? <LoginForm onSubmit={() => {}} error="Credenciales incorrectas o cuenta no habilitada." /> : <RegisterForm onSubmit={() => {}} />}</div>
          </Card>
          <Card padding="lg" className="shadow-auth"><RegisterForm onSubmit={() => {}} emailError="Ese correo ya está registrado." /></Card>
        </div>
      </Block>

      <Block title="Paneles docente y administrador">
        <DashboardLayout
          sidebar={<SidebarMenu label="Panel docente"><SidebarItem active label="Proyectos asignados" badge={3} /><SidebarItem label="Estudiantes" /><SidebarItem href="/proyectos" label="Catálogo público" /><Alert tone="note" title="Rol docente." className="mt-5">Revisás los proyectos que te asignaron.</Alert></SidebarMenu>}
        >
          <h1 className="text-[40px] font-bold tracking-[-0.8px]">Proyectos asignados a mí</h1>
          <StatGrid><StatCard value={3} label="En revisión" /><StatCard value={1} label="Observados" /><StatCard value={2} label="Aprobados" /><StatCard value={1} label="Rechazados" /></StatGrid>
          <div className="mt-8" />
          <DataTable<Row>
            label="Proyectos asignados"
            getRowKey={(r) => r.title}
            rows={rows}
            columns={[
              { key: "t", header: "Proyecto", width: "2.2fr", cell: (r) => <span className="text-base font-semibold">{r.title}</span> },
              { key: "a", header: "Estudiantes", width: "1.5fr", cell: (r) => <span className="text-[15px] text-ink-muted">{r.author}</span> },
              { key: "y", header: "Año", width: ".7fr", cell: (r) => <b>{r.year}</b> },
              { key: "s", header: "Estado", width: "1.2fr", cell: (r) => <StatusPill status={r.status} /> },
              { key: "x", header: "Acción", width: ".9fr", cell: (r) => <Button variant="outline" size="sm" href="/revision">{r.status === "en_revision" ? "Revisar" : "Ver"}</Button> },
            ]}
          />
          <h2 className="mt-10 mb-4 text-2xl font-bold">Actividad reciente</h2>
          <ActivityFeed label="Actividad reciente" items={[{ id: "1", text: "Se aprobó la cuenta de un estudiante", time: "Hoy 10:12", tone: "success" }, { id: "2", text: "Falló el envío de un correo", time: "Ayer 18:40", tone: "danger" }, { id: "3", text: "Se creó una cuenta de docente", time: "Hace 2 días", tone: "brand" }]} />
          <div className="mt-8 grid max-w-[420px] gap-5">
            <ReviewChecklist items={checks} onToggle={(id, v) => setChecks((c) => c.map((x) => (x.id === id ? { ...x, checked: v } : x)))} />
            <ReviewDecisionPanel onDecision={() => {}} />
          </div>
        </DashboardLayout>
      </Block>

      <Footer
        description="Plataforma de Proyectos Finales de la Tecnicatura Superior en Sistemas Informáticos y la Tecnicatura Universitaria en Programación."
        columns={[{ title: "Explorar", links: [{ label: "Proyectos", href: "/proyectos" }] }, { title: "Acceso", links: [{ label: "Ingresar", href: "/login" }] }]}
        legal="Universidad Tecnológica Nacional · Facultad Regional Buenos Aires"
      />
    </div>
  );
}
