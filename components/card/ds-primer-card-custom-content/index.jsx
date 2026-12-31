import React, { useState } from "react";
import classes from "./Card.stories.module.css";
import { Card } from "@primer/react/experimental";
import { IconButton, Button, VisuallyHidden, ActionMenu, ActionList } from "@primer/react";
import { PinIcon, StarIcon, KebabHorizontalIcon } from "@primer/octicons-react";

const Example = () => {
    const [pinned, setPinned] = useState([]);
    return <div className={classes.EqualHeightGrid}>
        {["primer/react", "primer/primitives-with-a-long-unbroken-repository-name"].map((name, index) => <Card key={name} padding="regular" borderRadius="medium" shadow={false}>
            <div className={classes.ComposedBody}>
              <div className={classes.ComposedHeader}>
                <Card.Heading className={classes.ComposedHeading}>
                  <Card.Link href={`#${name}`} fullCardHitArea>
                    {name}
                  </Card.Link>
                </Card.Heading>
                <IconButton
      icon={PinIcon}
      variant="invisible"
      size="small"
      aria-label={`Pin ${name}`}
      aria-pressed={pinned.includes(name)}
      onClick={() => setPinned((value) => value.includes(name) ? value.filter((item) => item !== name) : [...value, name])}
    />
              </div>
              <Card.Description>
                {index === 0 ? "React components." : "Design tokens for color, spacing, typography, and motion, shared across GitHub interfaces."}
              </Card.Description>
              <div className={classes.ComposedFooter}>
                <Button size="small" leadingVisual={StarIcon}>
                  Star <VisuallyHidden>{name}</VisuallyHidden>
                </Button>
                <ActionMenu>
                  <ActionMenu.Anchor>
                    <IconButton
      icon={KebabHorizontalIcon}
      variant="invisible"
      size="small"
      aria-label={`More options for ${name}`}
    />
                  </ActionMenu.Anchor>
                  <ActionMenu.Overlay>
                    <ActionList>
                      <ActionList.LinkItem href={`#settings-${name}`}>Repository settings</ActionList.LinkItem>
                    </ActionList>
                  </ActionMenu.Overlay>
                </ActionMenu>
              </div>
            </div>
          </Card>)}
      </div>;
  };
export default Example;
