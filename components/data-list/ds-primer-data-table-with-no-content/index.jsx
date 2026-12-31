import { Blankslate, Table, DataTable } from "@primer/react/experimental";
import { BookIcon } from "@primer/octicons-react";
import { Label, RelativeTime, LabelGroup } from "@primer/react";
import React from "react";

function uppercase(input) {
  return input[0].toUpperCase() + input.slice(1);
}

const Example = () => {
  const exampleEmptyData = [];
  return exampleEmptyData.length === 0 ? <Blankslate border>
      <Blankslate.Visual>
        <BookIcon size="medium" />
      </Blankslate.Visual>
      <Blankslate.Heading>Blankslate heading</Blankslate.Heading>
      <Blankslate.Description>Use it to provide information when no dynamic content exists.</Blankslate.Description>
      <Blankslate.PrimaryAction href="#">Primary action</Blankslate.PrimaryAction>
      <Blankslate.SecondaryAction href="#">Secondary action link</Blankslate.SecondaryAction>
    </Blankslate> : <Table.Container>
      <Table.Title as="h2" id="repositories">
        Repositories
      </Table.Title>
      <Table.Subtitle as="p" id="repositories-subtitle">
        A subtitle could appear here to give extra context to the data.
      </Table.Subtitle>
      <DataTable
    aria-labelledby="repositories"
    aria-describedby="repositories-subtitle"
    data={exampleEmptyData}
    columns={[
      {
        header: "Repository",
        field: "name",
        rowHeader: true
      },
      {
        header: "Type",
        field: "type",
        renderCell: (row) => {
          return <Label>{uppercase(row.type)}</Label>;
        }
      },
      {
        header: "Updated",
        field: "updatedAt",
        renderCell: (row) => {
          return <RelativeTime date={new Date(row.updatedAt)} />;
        }
      },
      {
        header: "Dependabot",
        field: "securityFeatures.dependabot",
        renderCell: (row) => {
          return row.securityFeatures.dependabot.length > 0 ? <LabelGroup>
                  {row.securityFeatures.dependabot.map((feature) => {
            return <Label key={feature}>{uppercase(feature)}</Label>;
          })}
                </LabelGroup> : null;
        }
      },
      {
        header: "Code scanning",
        field: "securityFeatures.codeScanning",
        renderCell: (row) => {
          return row.securityFeatures.codeScanning.length > 0 ? <LabelGroup>
                  {row.securityFeatures.codeScanning.map((feature) => {
            return <Label key={feature}>{uppercase(feature)}</Label>;
          })}
                </LabelGroup> : null;
        }
      }
    ]}
  />
    </Table.Container>;
};
export default Example;
