import { Card } from "@primer/react/experimental";
import { RepoIcon, StarIcon, KebabHorizontalIcon } from "@primer/octicons-react";
import { Button, VisuallyHidden, IconButton } from "@primer/react";
import React from "react";

const Story = ({ fullCardHitArea }) => <Card shadow={false} padding="regular">
      <Card.Icon icon={RepoIcon} />
      <Card.Heading>
        <Card.Link href="#primer-react" fullCardHitArea={fullCardHitArea}>
          primer/react
        </Card.Link>
      </Card.Heading>
      <Card.Description>
        Use fullCardHitArea to make the entire card a link. The Star action remains separate.
      </Card.Description>
      <Card.Metadata>
        <Button leadingVisual={StarIcon} size="small">
          Star <VisuallyHidden>primer/react</VisuallyHidden>
        </Button>
      </Card.Metadata>
      <Card.Action>
        <IconButton icon={KebabHorizontalIcon} aria-label="More options for primer/react" variant="invisible" />
      </Card.Action>
    </Card>;
export default function Example(){return <Story {...{ fullCardHitArea: true, children: null }}/>;}
