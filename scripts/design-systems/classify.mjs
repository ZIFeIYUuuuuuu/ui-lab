const families = {
  button:
    "Button 按钮|CompoundButton 复合按钮|SplitButton 拆分按钮|ToggleButton 切换按钮|MenuButton 菜单按钮|ButtonGroup 按钮组|ActionList 操作列表|ActionBar 操作栏|IconButton 图标按钮|Fab 浮动按钮|Link 操作链接|SegmentedButton 分段按钮|ActionButton 动作按钮|CopyButton 复制按钮|BackToTop 返回顶部|FloatingActionButton 浮动操作按钮",
  input:
    "Input 文本框|Textarea 多行文本框|TextArea 多行文本框|TextField 文本字段|TextInput 文本输入|TextInputGroup 输入工具组|InputGroup 输入组|SearchInput 搜索输入|SearchBox 搜索框|Search 搜索|Field 表单字段|Label 表单标签|NumberInput 数字输入|NumericInput 数值输入|SpinButton 数值步进|StepInput 步长输入|Form 表单|HelperText 帮助说明|FileUpload 文件上传|FileUploader 文件选择|MultipleFileUpload 多文件上传|UploadCollection 上传列表|TimePicker 时间选择|DatePicker 日期选择|DateTimePicker 日期时间|DateRangePicker 日期范围|DynamicDateRange 动态日期|Calendar 日历|CalendarMonth 月历|CalendarLegend 日历图例|MultiInput 多值输入|InputTableSuggest 表格联想|UseTypingAnnounce 输入播报|PasswordField 密码输入|IntegerField 整数输入|EmailField 邮箱输入|NumberField 数值字段|TimeField 时间输入|DateField 日期字段|FileInput 文件选择",
  toggle:
    "Switch 开关|Checkbox 复选框|CheckBox 复选框|Radio 单选项|RadioGroup 单选组|RadioButton 单选按钮|CheckboxGroup 复选组|ToggleGroup 开关组|Toggle 切换控件|RadioButtonGroup 单选按钮组|Rating 评分输入|RatingIndicator 评分指示",
  select:
    "Select 选择器|FormSelect 表单选择器|Dropdown 下拉选择|Combobox 组合框|ComboBox 组合框|MultiComboBox 多选组合框|SwatchPicker 色样选择|ColorPicker 颜色选择|ColorPalette 色板|ColorPalettePopover 浮动色板|TagPicker 标签选择|DualListSelector 双列表选择|ProductSwitch 产品切换|Picker 选项选择|MultiSelect 多选列表",
  slider:
    "Slider 滑杆|RangeSlider 双端滑杆|ProgressStepper 步骤进度|NumberSlider 数值滑杆|Range 数值区间",
  tabs: "Tabs 选项卡|TabList 标签栏|TabContainer 标签页容器|TabGroup 标签页组|TabPanel 标签页内容|TabPanels 标签页面板",
  "badge-avatar":
    "Avatar 头像|AvatarGroup 头像组|AvatarBadge 头像标记|Badge 徽标|CounterBadge 计数徽标|PresenceBadge 状态徽标|Persona 用户身份|NotificationBadge 通知角标|Tag 标签|TagGroup 标签组|InteractionTag 交互标签|Token 词条|Tokenizer 词条集合|Icon 图标|Chip 标签项|ChipGroup 标签项组|RatingDisplay 评分显示",
  dialog:
    "Dialog 对话框|Modal 模态窗口|AboutModal 关于窗口|ConfirmationDialog 确认对话框|AlertDialog 警示弹窗|ViewSettingsDialog 视图设置|UserSettingsDialog 账户设置|Backdrop 遮罩层|Portal 浮层挂载|toMountNodeProps 自定义挂载",
  drawer:
    "Drawer 抽屉|NotificationDrawer 通知抽屉|Sidebar 侧栏|DynamicSideContent 自适应侧栏|SideNav 侧边导航|SideNavigation 侧边导航",
  toast:
    "Toast 短消息|Alert 警告提示|NotificationList 通知列表|MessageBar 消息条|MessageStrip 消息提示|Banner 通知横幅|AriaLiveAnnouncer 读屏通告|AlertGroup 提示组|Notification 通知",
  "popover-menu":
    "Popover 浮层|Menu 菜单|MenuList 菜单列表|MenuToggle 菜单开关|OverflowMenu 更多菜单|UserMenu 账户菜单|ResponsivePopover 响应式浮层|ContextMenu 上下文菜单|MenuGrid 菜单网格|MenuBar 菜单栏|Popup 弹出层|ActionMenu 操作菜单",
  tooltip:
    "Tooltip 工具提示|InfoLabel 说明标签|Hint 上下文提示|TeachingPopover 教学浮层|UseSafeZoneArea 悬浮安全区|HoverCard 悬浮信息卡",
  navigation:
    "Breadcrumb 回溯导航|Breadcrumbs 面包屑导航|Masthead 页眉导航|JumpLinks 页内跳转|Nav 导航|NavigationLayout 导航布局|SkipToContent 跳转正文|Page 页面框架|DynamicPage 动态页面|FlexibleColumnLayout 多栏布局|ShellBar 顶栏导航|BackToTop 返回顶部|Pagination 分页|Wizard 分步向导|AppLayout 应用框架|SideNavigation 侧边导航|Stepper 步骤导航",
  "data-list":
    "Table 表格|DataGrid 数据网格|Grid 栅格|DataList 数据列表|List 列表|SimpleList 基础列表|DescriptionList 描述列表|TreeView 树形视图|Tree 树形列表|Accordion 折叠面板|ExpandableSection 展开区域|Timeline 时间线|ChartArea 面积图|ChartBar 柱形图|ChartBoxPlot 箱线图|ChartBullet 子弹图|ChartDonut 环形图|ChartDonutUtilization 利用率环图|ChartLegend 图例|ChartLine 折线图|ChartPie 饼图|ChartScatter 散点图|ChartStack 堆叠图|ChartTheme 图表主题|ChartTooltip 图表提示|Sparkline 微型趋势图|Details 可折叠详情|GridPro 可编辑网格|TreeGrid 树形表格|ListBox 列表框",
  gallery:
    "Carousel 轮播|Gallery 画廊|MediaGallery 媒体画廊|Image 图片|BackgroundImage 背景图|Slideshow 幻灯片|Comparison 对比视图",
  "empty-loading":
    "BusyIndicator 忙碌指示|Progress 进度条|ProgressBar 进度条|ProgressIndicator 进度指示|Spinner 加载指示|Skeleton 骨架屏|Skeletons 骨架屏组|EmptyState 空状态|IllustratedMessage 图示反馈|ProgressRing 进度环",
  "shared-transition":
    "Collapse 高度折叠|Fade 渐隐渐显|Blur 模糊过渡|Scale 缩放过渡|Rotate 旋转过渡|Slide 滑动过渡|Motion 动效|CreateMotionComponent 动效组件|CreateMotionComponentVariant 动效配置|CreatePresenceComponent 进出场|Stagger 错峰动效|AnimatedView 动画视图",
  "gesture-physics":
    "DragDrop 拖放|DragAndDrop 拖放|Draggable 可拖动元素|SplitLayout 可调整分栏|SplitPanel 拆分面板|Resizable 尺寸调节",
  toolbar:
    "Toolbar 工具栏|Overflow 溢出管理|Bar 工具条|ClipboardCopy 剪贴板复制|ActionGroup 操作组|QuickActions 快捷操作",
  hero: "Hero 首屏|HeroBanner 首屏横幅",
  card: "Card 卡片|CardFooter 卡片页脚|Content 内容|Title 标题|Text 文本|Truncate 文本截断|Timestamp 时间戳|Panel 内容面板|ExpandableText 可展开文本|Divider 分隔线|Flex 弹性布局|Stack 堆叠布局|Split 分栏布局|Level 水平对齐|Bullseye 居中布局|OverflowContainer 溢出容器|ResizeObserver 尺寸监听|CodeBlock 代码块|Layout 布局|Provider 主题容器|ThemeShim 主题适配|Widget 信息卡|Tile 磁贴",
};
const words = Object.entries(families).flatMap(([category, entries]) =>
  entries.split("|").map((pair) => {
    const [name, zh] = pair.split(" ");
    return [name, { category, zh }];
  }),
);
export const familyMap = new Map(words);
for(const [category,items]of Object.entries({
 "input":"FieldGroup 字段组|FieldLabel 字段标签|Dropzone 拖放上传区|OtpInput 验证码输入|Textfield 文本字段|ColorField 色值字段|TagInput 标签输入|TimeInput 时间输入|ColorArea 饱和度面板|ColorWheel 色相轮",
 "data-list":"FormatBytes 字节格式化|FormatDate 日期格式化|FormatNumber 数值格式化|RelativeTime 相对时间|KnownDate 时区日期|TreeItem 树节点|MenuLabel 菜单分组说明|Counter 数值计数|CodeHighlighter 代码高亮",
 "popover-menu":"ActionMenu 操作菜单|MenuItem 菜单项|Overlay 浮层|Underlay 遮罩层",
 "tooltip":"Coachmark 功能指引|ContextualHelp 上下文帮助",
 "drawer":"Tray 触底面板",
 "card":"Asset 资源预览|MutationObserver 内容变化监听|IntersectionObserver 可见性监听|QrCode 二维码生成器",
 "button":"ClearButton 清空按钮|CloseButton 关闭按钮|PickerButton 选择按钮",
 "gallery":"Lightbox 灯箱|CarouselItem 轮播条目|AnimatedImage 动画图片|ImageComparer 图像对照|ZoomableFrame 可缩放画框",
 "badge-avatar":"StatusLight 状态灯|Tags 标签集合",
 "navigation":"BreadcrumbItem 导航路径|Scroller 滚动导航",
 "empty-loading":"Meter 量表",
 "signature-micro":"NumberTicker 数值滚动",
 "select":"Swatch 色样|Option 选项",
 "slider":"ColorSlider 色彩滑杆|SplitView 分栏视图",
 "toast":"Callout 信息提示|AlertBanner 警示横幅",
 "shared-transition":"Animation 过渡动画",
})){
 for(const entry of items.split("|")){const [name,zh]=entry.split(" ");familyMap.set(name,{zh,category})}
}

const phrases = {
  Anatomy:"结构与用法",AllowMultiple:"允许多选",Content:"内容组合",HandlingEvents:"事件响应",Formatting:"格式化",Label:"标签关联",Labels:"标签关联",Duration:"显示时间",Countdown:"自动关闭计时",Closable:"手动关闭",HelpText:"帮助说明",Usage:"基本用法",Removable:"逐项移除",Toggle:"切换",ShowPassword:"查看密码",Clearable:"一键清除",CharacterCounter:"字符计数",Localization:"本地化",NestedAccordions:"多层折叠",Filterable:"可筛选",Dropdowns:"下拉选项",CustomContent:"自定义内容",ButtonGroup:"组合按钮",Toggles:"开关操作",MaxLength:"字数限制",NestedMenus:"多层菜单",InputType:"输入类型",Density:"信息密度",Single:"单项选择",Events:"事件处理",Options:"选项组合",Customizing:"扩展行为",Responsive:"响应式排版",HorizontalScrolling:"横向滚动",ValueLabel:"数值提示",Orientation:"方向切换",PrefixAndSuffix:"前后缀",SupportingText:"辅助说明",WithClearButton:"清除输入",AllowEmpty:"允许清空",ConstraintValidation:"约束校验",ManualValidation:"手动校验",Submenus:"二级菜单",FormatOptions:"格式选项",StepSize:"步长调整",MinAndMax:"限制范围",LoadingState:"加载状态",ErrorHandling:"错误处理",CustomValidation:"自定义校验",ScrollableContent:"滚动内容",SelectionMode:"选择模式",ControllingTheSelection:"受控选取",EmptyState:"空结果",Animation:"动画切换",Dismissal:"关闭操作",UsingForms:"表单联动",Controls:"播放控制",Mode:"切换模式",Dynamic:"动态内容",Vertical:"纵向排布",ExpandedInitially:"初始展开",HelpTextSlot:"帮助插槽",
  Basic: "基础用法",
  Default: "标准交互",
  Controlled: "受控状态",
  Uncontrolled: "内部状态",
  Required: "必填校验",
  Collapsible: "允许全部收起",
  Multiple: "多项展开",
  Expanded: "初始展开",
  Filtering: "筛选",
  Grouping: "分组",
  Grouped: "分组条目",
  SingleSelect: "单项选择",
  MultiSelect: "多项选择",
  MultipleSelection: "多项勾选",
  ColumnSizing: "列宽调整",
  ColumnSorting: "列排序",
  Sorting: "排序",
  Dismiss: "手动关闭",
  Dismissible: "可关闭",
  Selection: "条目选择",
  Placeholder: "占位说明",
  Typeahead: "输入联想",
  KeyboardNavigation: "键盘导航",
  CustomFormatting: "自定义格式",
  MinMax: "上下限",
  Validation: "输入校验",
  Search: "搜索",
  Scrollable: "独立滚动",
  ShowMore: "展开更多",
  Loading: "加载反馈",
  Layout: "布局组合",
  Tabs: "页签",
  Positioning: "锚点定位",
  Position: "位置控制",
  Action: "执行操作",
  Actions: "上下文操作",
  Overflow: "溢出处理",
  Status: "状态提示",
  Truncation: "文本截断",
  ClearIcon: "一键清空",
  Invalid: "错误反馈",
  NoData: "无数据",
  Nested: "多级嵌套",
  WithHelpText: "辅助说明",
  WithLongText: "长文本处理",
  WithTooltip: "补充提示",
  WithCount: "计数",
  WithStatus: "状态展示",
  WithLabel: "关联标签",
  ControllingOpenAndClose: "程序化开合",
  BasicUsage: "基本用法",
  ControlledSelection: "受控选择",
  Dismissed: "关闭反馈",
  Step: "步长设置",
  Checked: "勾选状态",
  ReadOnly: "只读",
  DisabledItems: "不可用条目",
  DateRange: "日期范围",
  CustomTrigger: "自定义触发",
  DataGrid: "数据网格",
  InfiniteScroll: "连续加载",
  Pagination: "分页",
  Searchable: "可检索",
  IconPosition: "图标位置",
  BasicExample: "基本用法",
  Settings: "设置",
  Expandable: "展开详情",
  StickyHeader: "固定表头",
  DefinitionList: "术语与释义",
  Draggable: "拖动调整",
  DragAndDrop: "拖放",
  Resize: "调整尺寸",
  Reorder: "重排",
  Editable: "行内编辑",
  SelectAll: "全选",
  Tree: "层级内容",
  Range: "区间选择",
  Overview: "概览",
  VerticalOverflow: "垂直溢出",
  BasicSelection: "条目选取",
};
export function splitWords(name) {
  return name
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim();
}
export function identify(family, detail) {
  const known = familyMap.get(family) ?? { category: "card", zh: splitWords(family) };
  const variant = phrases[detail] || splitWords(detail);
  const zhName = known.zh + " · " + variant;
  const format =
    /Table|DataGrid|Page|Grid|Tree|Wizard|Shell|Toolbar|Column|Timeline|Layout|Notification|Drop|Gallery|Carousel|Page|Form|Chart|SideNavigation/.test(
      family,
    )
      ? "canvas"
      : /button|dialog|toast|popover-menu|tooltip|toggle|badge-avatar/.test(known.category)
        ? "fit"
        : /select|slider|input/.test(known.category)
          ? "control"
          : "panel";
  const scene = [
    "input",
    "slider",
    "toggle",
    "button",
    "select",
    "badge-avatar",
    "toast",
    "tooltip",
    "popover-menu",
    "dialog",
  ].includes(known.category)
    ? "micro"
    : "editorial";
  return { ...known, zhName, variant, format, scene };
}
