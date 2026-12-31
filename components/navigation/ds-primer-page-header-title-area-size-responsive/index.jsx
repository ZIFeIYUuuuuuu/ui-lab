import { PageHeader } from "@primer/react";
import React from "react";

const Example = () => <PageHeader>
      <PageHeader.TitleArea variant={{ narrow: "subtitle", regular: "medium", wide: "large" }}>
        <PageHeader.Title>Title variant: subtitle (narrow) → medium (regular) → large (wide)</PageHeader.Title>
      </PageHeader.TitleArea>
    </PageHeader>;
export default Example;
