// MOYAG 图标适配层：lucide → iconsax 换装的唯一咽喉(2026-09-03)。
// iconsax-react 默认 variant='Linear' color='currentColor'，className 等 props 透传至 svg，
// 故直接别名重导出即可；日后做激活态 Bulk 时在此层包装。近似/无对应字形仍走 lucide 段。
import * as React from "react";
import type { LucideIcon } from "lucide-react";
import {
  Activity as IxActivity,
  Add as IxAdd,
  ArchiveBook as IxArchiveBook,
  ArrowDown2 as IxArrowDown2,
  ArrowLeft as IxArrowLeft,
  ArrowLeft2 as IxArrowLeft2,
  ArrowRight as IxArrowRight,
  ArrowRight2 as IxArrowRight2,
  ArrowUp2 as IxArrowUp2,
  Box as IxBox,
  Box1 as IxBox1,
  Buildings2 as IxBuildings2,
  Camera as IxCamera,
  Category2 as IxCategory2,
  Chart2 as IxChart2,
  Clock as IxClock,
  CloseCircle as IxCloseCircle,
  Coin as IxCoin,
  ColorSwatch as IxColorSwatch,
  Copy as IxCopy,
  Cpu as IxCpu,
  Crown as IxCrown,
  Danger as IxDanger,
  DirectInbox as IxDirectInbox,
  DocumentDownload as IxDocumentDownload,
  DocumentText as IxDocumentText,
  DocumentUpload as IxDocumentUpload,
  Driver as IxDriver,
  Edit2 as IxEdit2,
  Eye as IxEye,
  Flash as IxFlash,
  Folder2 as IxFolder2,
  Gallery as IxGallery,
  GalleryAdd as IxGalleryAdd,
  Hashtag as IxHashtag,
  I3DRotate as IxI3DRotate,
  InfoCircle as IxInfoCircle,
  Key as IxKey,
  LampOn as IxLampOn,
  Link2 as IxLink2,
  Location as IxLocation,
  Login as IxLogin,
  Logout as IxLogout,
  MagicStar as IxMagicStar,
  Magicpen as IxMagicpen,
  MessageText as IxMessageText,
  Messages2 as IxMessages2,
  Microphone2 as IxMicrophone2,
  Paperclip as IxPaperclip,
  PenTool2 as IxPenTool2,
  Play as IxPlay,
  Profile as IxProfile,
  Refresh2 as IxRefresh2,
  RotateLeft as IxRotateLeft,
  RotateRight as IxRotateRight,
  Scissor as IxScissor,
  SearchNormal1 as IxSearchNormal1,
  Send2 as IxSend2,
  Setting4 as IxSetting4,
  Share as IxShare,
  ShieldTick as IxShieldTick,
  ShoppingBag as IxShoppingBag,
  SidebarLeft as IxSidebarLeft,
  SidebarRight as IxSidebarRight,
  Slash as IxSlash,
  Stop as IxStop,
  Text as IxText,
  TextalignCenter as IxTextalignCenter,
  TextalignLeft as IxTextalignLeft,
  TextalignRight as IxTextalignRight,
  TickCircle as IxTickCircle,
  TicketDiscount as IxTicketDiscount,
  Trash as IxTrash,
  TrendUp as IxTrendUp,
  Video as IxVideo,
  VideoSquare as IxVideoSquare,
  Wallet2 as IxWallet2,
} from "iconsax-react";

// React 19 不再支持函数组件 defaultProps,iconsax-react 的 color/variant 默认值会落空
// (color=undefined → path 无 stroke → 图标隐形),故在此显式注入;调用方 props 靠后展开可覆盖。
const asLucide = (c: unknown): LucideIcon => {
  const Ix = c as React.FC<Record<string, unknown>>;
  const W = React.forwardRef<SVGSVGElement, Record<string, unknown>>(function IconAdapter(props, ref) {
    return React.createElement(Ix, { color: "currentColor", size: 24, variant: "Linear", ref, ...props });
  });
  return W as unknown as LucideIcon;
};

export const Activity = asLucide(IxActivity);
export const AlertTriangle = asLucide(IxDanger);
export const AlignCenter = asLucide(IxTextalignCenter);
export const AlignLeft = asLucide(IxTextalignLeft);
export const AlignRight = asLucide(IxTextalignRight);
export const ArrowLeft = asLucide(IxArrowLeft);
export const ArrowRight = asLucide(IxArrowRight);
export const Ban = asLucide(IxSlash);
export const BarChart3 = asLucide(IxChart2);
export const Box = asLucide(IxBox);
export const Building2 = asLucide(IxBuildings2);
export const Camera = asLucide(IxCamera);
export const CheckCircle = asLucide(IxTickCircle);
export const CheckCircle2 = asLucide(IxTickCircle);
export const ChevronDown = asLucide(IxArrowDown2);
export const ChevronLeft = asLucide(IxArrowLeft2);
export const ChevronRight = asLucide(IxArrowRight2);
export const ChevronUp = asLucide(IxArrowUp2);
export const Clock = asLucide(IxClock);
export const Coins = asLucide(IxCoin);
export const Copy = asLucide(IxCopy);
export const Cpu = asLucide(IxCpu);
export const Crown = asLucide(IxCrown);
export const Download = asLucide(IxDocumentDownload);
export const Eye = asLucide(IxEye);
export const FileText = asLucide(IxDocumentText);
export const FileUp = asLucide(IxDocumentUpload);
export const Film = asLucide(IxVideoSquare);
export const FolderKanban = asLucide(IxFolder2);
export const Hash = asLucide(IxHashtag);
export const HelpCircle = asLucide(IxInfoCircle);
export const Image = asLucide(IxGallery);
export const ImagePlus = asLucide(IxGalleryAdd);
export const Images = asLucide(IxGallery);
export const Inbox = asLucide(IxDirectInbox);
export const KeyRound = asLucide(IxKey);
export const LayoutGrid = asLucide(IxCategory2);
export const LibraryBig = asLucide(IxArchiveBook);
export const Lightbulb = asLucide(IxLampOn);
export const Link2 = asLucide(IxLink2);
export const LogIn = asLucide(IxLogin);
export const LogOut = asLucide(IxLogout);
export const MapPin = asLucide(IxLocation);
export const MessageCircle = asLucide(IxMessageText);
export const MessagesSquare = asLucide(IxMessages2);
export const Mic = asLucide(IxMicrophone2);
export const Package = asLucide(IxBox1);
export const Palette = asLucide(IxColorSwatch);
export const PanelRightClose = asLucide(IxSidebarLeft);
export const PanelRightOpen = asLucide(IxSidebarRight);
export const Paperclip = asLucide(IxPaperclip);
export const PenLine = asLucide(IxEdit2);
export const PenTool = asLucide(IxPenTool2);
export const Pencil = asLucide(IxEdit2);
export const Play = asLucide(IxPlay);
export const PlugZap = asLucide(IxFlash);
export const Plus = asLucide(IxAdd);
export const Redo2 = asLucide(IxRotateRight);
export const RefreshCcw = asLucide(IxRefresh2);
export const RefreshCw = asLucide(IxRefresh2);
export const Rotate3d = asLucide(IxI3DRotate);
export const RotateCcw = asLucide(IxRotateLeft);
export const Scissors = asLucide(IxScissor);
export const ScrollText = asLucide(IxDocumentText);
export const Search = asLucide(IxSearchNormal1);
export const Send = asLucide(IxSend2);
export const Server = asLucide(IxDriver);
export const Settings2 = asLucide(IxSetting4);
export const Share2 = asLucide(IxShare);
export const ShieldCheck = asLucide(IxShieldTick);
export const ShoppingBag = asLucide(IxShoppingBag);
export const Sparkles = asLucide(IxMagicStar);
export const Square = asLucide(IxStop);
export const Ticket = asLucide(IxTicketDiscount);
export const Trash2 = asLucide(IxTrash);
export const TrendingUp = asLucide(IxTrendUp);
export const Type = asLucide(IxText);
export const Undo2 = asLucide(IxRotateLeft);
export const Upload = asLucide(IxDocumentUpload);
export const User = asLucide(IxProfile);
export const Video = asLucide(IxVideo);
export const Wallet = asLucide(IxWallet2);
export const Wand2 = asLucide(IxMagicpen);
export const XCircle = asLucide(IxCloseCircle);
export const Zap = asLucide(IxFlash);

// 无对应/近似待定：维持 lucide 原字形
export {
  AlertCircle,
  Aperture,
  Archive,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Bot,
  BringToFront,
  Check,
  Circle,
  Clapperboard,
  Diamond,
  FileImage,
  FilePlus2,
  FolderOpen,
  Frame,
  Hand,
  Hexagon,
  History,
  Library,
  Loader2,
  LoaderCircle,
  Maximize,
  Maximize2,
  Megaphone,
  MessageSquarePlus,
  Minimize2,
  MoreHorizontal,
  MoreVertical,
  MousePointer2,
  PanelLeftClose,
  Plug,
  SendToBack,
  ShieldAlert,
  SkipForward,
  Star,
  Table2,
  TextCursorInput,
  Unlink,
  Users,
  VectorSquare,
  X,
} from "lucide-react";
export type { LucideIcon } from "lucide-react";
