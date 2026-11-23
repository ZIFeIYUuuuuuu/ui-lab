import { BookOpen, FlaskConical, Folder, Layers3, PanelsTopLeft } from "lucide-react";

export const sections = [
  {
    slug: "projects", title: "项目", icon: Folder,
    description: "管理本地前端项目。",
    emptyTitle: "暂无项目",
    emptyDescription: "连接本地代理后即可添加项目。",
  },
  {
    slug: "component-lab", title: "组件实验室", icon: PanelsTopLeft,
    description: "探索组件模式，比较设计变体。",
    emptyTitle: "暂无组件变体",
    emptyDescription: "后续将支持发现项目组件和生成设计变体。",
  },
  {
    slug: "design-knowledge", title: "设计知识库", icon: BookOpen,
    description: "查找设计原则、文章和交互模式。",
    emptyTitle: "暂无条目",
    emptyDescription: "设计文章、交互模式和设计方案将显示在这里。",
  },
  {
    slug: "component-libraries", title: "组件库", icon: Layers3,
    description: "浏览开源组件库及其组件。",
    emptyTitle: "暂无已收录的组件库",
    emptyDescription: "组件库索引将收录组件资料和实现说明。",
  },
  {
    slug: "experiments", title: "设计实验", icon: FlaskConical,
    description: "查看设计提案、已保存的预览和应用记录。",
    emptyTitle: "暂无设计实验",
    emptyDescription: "设计变体和应用记录将显示在这里。",
  },
] as const;
