import * as React from "react";
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel } from "@fluentui/react-accordion";
import { Button } from "@fluentui/react-button";
import { Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle, DialogTrigger } from "@fluentui/react-dialog";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { Slider } from "@fluentui/react-slider";
import { Text } from "@fluentui/react-text";
import { tokens } from "@fluentui/react-theme";
import { Tree, TreeItem, TreeItemLayout } from "@fluentui/react-tree";
const useStyles = makeStyles({
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
    width: "100%",
    maxWidth: "800px",
    scrollbarGutter: "stable"
  },
  controls: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingVerticalM,
    border: `${tokens.strokeWidthThicker} solid ${tokens.colorNeutralForeground3}`,
    borderRadius: tokens.borderRadiusMedium
  },
  row: {
    display: "flex",
    gap: tokens.spacingHorizontalL,
    alignItems: "start"
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    flex: 1,
    minWidth: 0
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingVerticalM,
    border: `${tokens.strokeWidthThicker} solid ${tokens.colorNeutralForeground3}`,
    borderRadius: tokens.borderRadiusMedium,
    overflow: "hidden",
    overflowWrap: "break-word",
    wordBreak: "break-word",
    width: "100%",
    boxSizing: "border-box"
  },
  codeBlock: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    backgroundColor: tokens.colorNeutralBackground1Pressed,
    borderRadius: tokens.borderRadiusMedium,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    whiteSpace: "pre",
    overflow: "auto"
  },
  accordionContainer: {
    minWidth: 0,
    overflow: "hidden",
    maxWidth: "100%"
  },
  constrainedText: {
    minWidth: 0,
    display: "block",
    overflow: "hidden",
    overflowWrap: "break-word",
    wordBreak: "break-word"
  }
});
export const DirectParams = () => {
  const classes = useStyles();
  const [duration, setDuration] = React.useState(600);
  const [outScale, setOutScale] = React.useState(0.5);
  return <div className={classes.wrapper}>
      <div className={classes.controls}>
        <Field label={`Duration: ${duration}ms (shared)`}>
          <Slider min={100} max={2e3} step={50} value={duration} onChange={(_, data) => setDuration(data.value)} />
        </Field>
        <Field label={`Dialog outScale: ${outScale.toFixed(2)}`}>
          <Slider min={0} max={1} step={0.05} value={outScale} onChange={(_, data) => setOutScale(data.value)} />
        </Field>
      </div>

      <div className={classes.section}>
        <Text weight="semibold">
          Dialog (<code>surfaceMotion</code>)
        </Text>
        <div className={classes.row}>
          <div className={classes.column}>
            <Text size={200}>Direct params (concise)</Text>
            <Dialog
    surfaceMotion={{
      duration,
      outScale
    }}
  >
              <DialogTrigger disableButtonEnhancement>
                <Button>Open Dialog</Button>
              </DialogTrigger>
              <DialogSurface>
                <DialogBody>
                  <DialogTitle>Direct param override</DialogTitle>
                  <DialogContent>
                    The <code>duration</code> and <code>outScale</code> props are passed directly on the{" "}
                    <code>surfaceMotion</code> slot object.
                  </DialogContent>
                  <DialogActions>
                    <DialogTrigger disableButtonEnhancement>
                      <Button appearance="secondary">Close</Button>
                    </DialogTrigger>
                  </DialogActions>
                </DialogBody>
              </DialogSurface>
            </Dialog>
            <div className={classes.codeBlock}>
              {`<Dialog
  surfaceMotion={{
    duration: ${duration},
    outScale: ${outScale.toFixed(2)},
  }}
>`}
            </div>
          </div>

          <div className={classes.column}>
            <Text size={200}>Children render function (verbose)</Text>
            <Dialog
    surfaceMotion={{
      children: (Motion, props) => <Motion {...props} duration={duration} outScale={outScale}>
                    {props.children}
                  </Motion>
    }}
  >
              <DialogTrigger disableButtonEnhancement>
                <Button>Open Dialog</Button>
              </DialogTrigger>
              <DialogSurface>
                <DialogBody>
                  <DialogTitle>Render function override</DialogTitle>
                  <DialogContent>
                    The same override using a <code>children</code> render function — functionally identical but more
                    verbose.
                  </DialogContent>
                  <DialogActions>
                    <DialogTrigger disableButtonEnhancement>
                      <Button appearance="secondary">Close</Button>
                    </DialogTrigger>
                  </DialogActions>
                </DialogBody>
              </DialogSurface>
            </Dialog>
            <div className={classes.codeBlock}>
              {`<Dialog
  surfaceMotion={{
    children: (Motion, props) => (
      <Motion
        {...props}
        duration={${duration}}
        outScale={${outScale.toFixed(2)}}
      >
        {props.children}
      </Motion>
    ),
  }}
>`}
            </div>
          </div>
        </div>
      </div>

      <div className={classes.section}>
        <Text weight="semibold">
          Accordion (<code>collapseMotion</code>)
        </Text>
        <Text size={200}>Same pattern — different param shape:</Text>
        <div className={classes.accordionContainer}>
          <Accordion collapsible>
            <AccordionItem value="1">
              <AccordionHeader>Panel A — tweaks via direct params</AccordionHeader>
              <AccordionPanel collapseMotion={{ duration }}>
                <div className={classes.constrainedText}>
                  <Text>
                    Expand/collapse timing controlled by <code>duration</code>
                  </Text>
                </div>
              </AccordionPanel>
            </AccordionItem>
            <AccordionItem value="2">
              <AccordionHeader>Panel B</AccordionHeader>
              <AccordionPanel collapseMotion={{ duration }}>
                <Text>Panel B content — shares the same motion params.</Text>
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        </div>
        <div className={classes.codeBlock}>
          {`<AccordionPanel
  collapseMotion={{
    duration: ${duration},
  }}
>`}
        </div>
      </div>

      <div className={classes.section}>
        <Text weight="semibold">
          Tree (<code>collapseMotion</code>)
        </Text>
        <Text size={200}>Same pattern, applied at subtree level:</Text>
        <div className={classes.accordionContainer}>
          <Tree aria-label="Direct params demo">
            <TreeItem itemType="branch">
              <TreeItemLayout>Team A</TreeItemLayout>
              <Tree collapseMotion={{ duration }}>
                <TreeItem itemType="leaf">
                  <TreeItemLayout>Alice</TreeItemLayout>
                </TreeItem>
                <TreeItem itemType="leaf">
                  <TreeItemLayout>Bob</TreeItemLayout>
                </TreeItem>
              </Tree>
            </TreeItem>
            <TreeItem itemType="branch">
              <TreeItemLayout>Team B</TreeItemLayout>
              <Tree collapseMotion={{ duration }}>
                <TreeItem itemType="leaf">
                  <TreeItemLayout>Carol</TreeItemLayout>
                </TreeItem>
                <TreeItem itemType="leaf">
                  <TreeItemLayout>Dan</TreeItemLayout>
                </TreeItem>
              </Tree>
            </TreeItem>
          </Tree>
        </div>
        <div className={classes.codeBlock}>
          {`<Tree
  collapseMotion={{
    duration: ${duration},
  }}
>`}
        </div>
      </div>
    </div>;
};

export default DirectParams;
