// Adapted from Vercel AI Elements. Copyright 2023 Vercel, Inc. Apache-2.0.
import React from "react";
import { cn } from "../../_shared/cn.js";
const Button = ({ variant, size, className, ...props }) => <button type="button" className={cn("inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-zinc-100", className)} {...props} />;
const Alert = ({ className, ...props }) => <div role="alert" className={cn("rounded-lg border bg-white p-4", className)} {...props} />;
const AlertDescription = "div";
import { createContext, useContext, useMemo } from "react";
const ConfirmationContext = createContext(
  null
);
const useConfirmation = () => {
  const context = useContext(ConfirmationContext);
  if (!context) {
    throw new Error("Confirmation components must be used within Confirmation");
  }
  return context;
};
const Confirmation = ({
  className,
  approval,
  state,
  ...props
}) => {
  const contextValue = useMemo(() => ({ approval, state }), [approval, state]);
  if (!approval || state === "input-streaming" || state === "input-available") {
    return null;
  }
  return <ConfirmationContext.Provider value={contextValue}>
      <Alert className={cn("flex flex-col gap-2", className)} {...props} />
    </ConfirmationContext.Provider>;
};
const ConfirmationTitle = ({
  className,
  ...props
}) => <AlertDescription className={cn("inline", className)} {...props} />;
const ConfirmationRequest = ({ children }) => {
  const { state } = useConfirmation();
  if (state !== "approval-requested") {
    return null;
  }
  return children;
};
const ConfirmationAccepted = ({
  children
}) => {
  const { approval, state } = useConfirmation();
  if (!approval?.approved || state !== "approval-responded" && state !== "output-denied" && state !== "output-available") {
    return null;
  }
  return children;
};
const ConfirmationRejected = ({
  children
}) => {
  const { approval, state } = useConfirmation();
  if (approval?.approved !== false || state !== "approval-responded" && state !== "output-denied" && state !== "output-available") {
    return null;
  }
  return children;
};
const ConfirmationActions = ({
  className,
  ...props
}) => {
  const { state } = useConfirmation();
  if (state !== "approval-requested") {
    return null;
  }
  return <div
    className={cn("flex items-center justify-end gap-2 self-end", className)}
    {...props}
  />;
};
const ConfirmationAction = (props) => <Button className="h-8 px-3 text-sm" type="button" {...props} />;
function Demo() {
  const [approved, set] = React.useState(void 0);
  return <Confirmation approval={{ id: "review", approved }} state={approved === void 0 ? "approval-requested" : "approval-responded"}><ConfirmationTitle><ConfirmationRequest>Allow this workspace to use the new plan?</ConfirmationRequest><ConfirmationAccepted>Plan approved.</ConfirmationAccepted><ConfirmationRejected>Plan declined.</ConfirmationRejected></ConfirmationTitle><ConfirmationActions><ConfirmationAction onClick={() => set(false)}>Decline</ConfirmationAction><ConfirmationAction onClick={() => set(true)}>Approve</ConfirmationAction></ConfirmationActions>{approved !== void 0 && <Button onClick={() => set(void 0)}>Review again</Button>}</Confirmation>;
}
export {
  Confirmation,
  ConfirmationAccepted,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationRejected,
  ConfirmationRequest,
  ConfirmationTitle,
  Demo as default
};
