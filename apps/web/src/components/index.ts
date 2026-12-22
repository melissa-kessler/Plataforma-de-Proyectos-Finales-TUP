/**
 * Librería de componentes — Plataforma Proyectos Finales TSSI/TUP.
 * Importá siempre desde la raíz:  import { Button, ProjectCard } from "@/components";
 * Constantes: "@/constants"  ·  utilidades: "@/lib/cn".
 */

// Íconos
export * from "./ui/icons";

// Primitivos
export { AppLink, type AppLinkProps } from "./ui/AppLink";
export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from "./ui/Button";
export { Chip, type ChipProps, type ChipVariant, type ChipSize } from "./ui/Chip";
export { Pill, StatusPill, type PillProps, type PillTone } from "./ui/Pill";
export { Card, cardStyles, type CardProps } from "./ui/Card";
export { Avatar, type AvatarProps } from "./ui/Avatar";
export { Alert, type AlertProps, type AlertTone } from "./ui/Alert";
export { Eyebrow } from "./ui/Eyebrow";
export { NumberBadge, IconBadge } from "./ui/Badges";
export { Breadcrumb, type BreadcrumbItem } from "./ui/Breadcrumb";
export { EmptyState } from "./ui/EmptyState";
export { ConfirmBar, type ConfirmBarProps } from "./ui/ConfirmBar";
export { ProjectImage } from "./ui/ProjectImage";

// Formularios
export { Input, Textarea, Select, fieldStyles } from "./ui/forms/Input";
export { Label, Hint, FieldError, FormField, type FieldControlProps } from "./ui/forms/Field";
export { TextField, TextareaField, SelectField } from "./ui/forms/TextField";
export { Checkbox, Radio, OptionGroup } from "./ui/forms/Choice";
export { SearchInput } from "./ui/forms/SearchInput";
export { TagInput } from "./ui/forms/TagInput";
export { Dropzone } from "./ui/forms/Dropzone";

// Navegación y filtros
export { SegmentedTabs } from "./ui/navigation/SegmentedTabs";
export { FilterChips, type FilterChipOption } from "./ui/navigation/FilterChips";
export { Pagination } from "./ui/navigation/Pagination";
export { Stepper, type StepperItem } from "./ui/navigation/Stepper";
export { SidebarMenu, SidebarItem } from "./ui/navigation/SidebarMenu";
export { FilterPanel, FilterGroup, FilterSelect } from "./ui/navigation/FilterPanel";

// Datos
export { DataTable, type DataTableColumn } from "./ui/data/DataTable";
export { StatCard, StatGrid } from "./ui/data/StatCard";
export { InfoCard, DefinitionList, type DefinitionItem } from "./ui/data/InfoCard";
export { ActivityFeed, type ActivityItem } from "./ui/data/ActivityFeed";

// Layout
export { Container } from "./layout/Container";
export { TopBar } from "./layout/TopBar";
export { BrandLogo, NavLink, Navbar, type NavItem } from "./layout/Navbar";
export { UserMenu } from "./layout/UserMenu";
export {
  NotificationBell,
  type NotificationBellProps,
  type NotificationItem,
  type NotificationTone,
} from "./layout/NotificationBell";
export { Footer, type FooterColumn } from "./layout/Footer";
export { PublicHeader } from "./layout/PublicHeader";
export { PublicFooter } from "./layout/PublicFooter";
export { Hero } from "./layout/Hero";
export { SectionHeading } from "./layout/SectionHeading";
export { DashboardLayout } from "./layout/DashboardLayout";
export { SplitAuthLayout } from "./layout/SplitAuthLayout";
export { SiteLayout } from "./layout/SiteLayout";

// Proyecto
export type { ProjectSummary } from "./features/projects/types";
export { TechChips } from "./features/projects/TechChips";
export { ProjectCard, type ProjectCardVariant } from "./features/projects/ProjectCard";
export { ProjectGrid } from "./features/projects/ProjectGrid";
export { ProjectGallery, type GalleryImage } from "./features/projects/ProjectGallery";
export { TeamList, type TeamMember } from "./features/projects/TeamList";
export { ProjectLinks } from "./features/projects/ProjectLinks";
export { ProjectDetail } from "./features/projects/ProjectDetail";
export { RelatedProjects } from "./features/projects/RelatedProjects";
export type { ProjectDetailData } from "./features/projects/detail-types";
export { CheckList } from "./ui/CheckList";
export { FormSection } from "./features/projects/FormSection";
export { ReviewChecklist, type ChecklistItem } from "./features/projects/ReviewChecklist";
export { ReviewDecisionPanel, type ReviewDecision } from "./features/projects/ReviewDecisionPanel";

// Estudiantes
export { StudentCard } from "./features/students/StudentCard";
export { StudentList } from "./features/students/StudentList";
export { StudentSearchBar } from "./features/students/StudentSearchBar";
export { StudentsCta } from "./features/students/StudentsCta";
export type { StudentSummary } from "./features/students/types";

// Autenticación
export { LoginForm, type LoginValues } from "./features/auth/LoginForm";
export { RegisterForm, type RegisterValues } from "./features/auth/RegisterForm";
