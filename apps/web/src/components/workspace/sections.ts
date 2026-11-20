import { BookOpen, FlaskConical, Folder, Layers3, PanelsTopLeft } from "lucide-react";

export const sections = [
  {
    slug: "projects", title: "Projects", icon: Folder,
    description: "Manage the local projects you want to work on.",
    emptyTitle: "No projects yet",
    emptyDescription: "Adding a project requires a connection to the Local Agent.",
  },
  {
    slug: "component-lab", title: "Component Lab", icon: PanelsTopLeft,
    description: "Explore component patterns and compare design variants.",
    emptyTitle: "No component variants yet",
    emptyDescription: "Project-aware component discovery and variant generation are planned for a future release.",
  },
  {
    slug: "design-knowledge", title: "Design Knowledge", icon: BookOpen,
    description: "Find design principles, articles, and interaction patterns.",
    emptyTitle: "No entries yet",
    emptyDescription: "Curated reading, patterns, and design recipes will appear here.",
  },
  {
    slug: "component-libraries", title: "Component Libraries", icon: Layers3,
    description: "Browse open-source libraries and their components.",
    emptyTitle: "No libraries indexed yet",
    emptyDescription: "The library index will include component references and implementation notes.",
  },
  {
    slug: "experiments", title: "Experiments", icon: FlaskConical,
    description: "Revisit proposals, saved previews, and applied changes.",
    emptyTitle: "No experiments yet",
    emptyDescription: "Design variants and their application history will appear here when experiments are available.",
  },
] as const;
