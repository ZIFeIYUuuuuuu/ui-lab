import { Dialog as D } from "radix-ui";
export const Dialog = D.Root,
  DialogClose = D.Close,
  DialogContent = D.Content,
  DialogDescription = D.Description,
  DialogFooter = "footer",
  DialogHeader = "header",
  DialogTitle = D.Title;
export type DialogDescriptionProps = React.ComponentProps<typeof D.Description>;
export type DialogTitleProps = React.ComponentProps<typeof D.Title>;
