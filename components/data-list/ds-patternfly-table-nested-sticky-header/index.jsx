import React from "react";
import { useState } from "react";
import { Table, Thead, Tr, Th, Tbody, Td, InnerScrollContainer } from "@patternfly/react-table";
import { Stack } from "@patternfly/react-core/dist/esm/layouts/Stack/Stack.js";
import { StackItem } from "@patternfly/react-core/dist/esm/layouts/Stack/StackItem.js";
import { Timestamp } from "@patternfly/react-core/dist/esm/components/Timestamp/Timestamp.js";
export const TableNestedHeaders = () => {
  const connections = [
    {
      source: { podName: "api-pod-source-name", port: { num: 443, protocol: "HTTPS" } },
      destination: { podName: "api-pod-destination-name", port: { num: 24, protocol: "SMTP" } },
      timestamp: "2021-06-22T19:58:24.000Z",
      protocol: "TCP",
      flowRate: "1.9 Kbps",
      traffic: "2.1 KB",
      packets: 3
    },
    {
      source: { podName: "api-pod-source2-name", port: { num: 80, protocol: "HTTP" } },
      destination: { podName: "api-pod-destination2-name", port: { num: 24, protocol: "SMTP" } },
      timestamp: "2021-06-22T21:42:01.000Z",
      protocol: "UDP",
      flowRate: "3.4 Kbps",
      traffic: "6.1 KB",
      packets: 7
    }
  ];
  const columnNames = {
    pods: "Pods",
    source: "Source",
    destination: "Destination",
    datetime: "Date & Time",
    ports: "Ports",
    protocol: "Protocol",
    flowRate: "Flow rate",
    traffic: "Traffic",
    packets: "Packets"
  };
  const [activeSortIndex, setActiveSortIndex] = useState(null);
  const [activeSortDirection, setActiveSortDirection] = useState(null);
  const getSortableRowValues = (connection) => {
    const { source, destination, timestamp, protocol, flowRate, traffic, packets } = connection;
    return [
      source.podName,
      destination.podName,
      timestamp,
      source.port.num,
      destination.port.num,
      protocol,
      flowRate,
      traffic,
      packets
    ];
  };
  let sortedConnections = connections;
  if (activeSortIndex !== null) {
    sortedConnections = connections.sort((a, b) => {
      const aValue = getSortableRowValues(a)[activeSortIndex];
      const bValue = getSortableRowValues(b)[activeSortIndex];
      if (typeof aValue === "number") {
        if (activeSortDirection === "asc") {
          return aValue - bValue;
        }
        return bValue - aValue;
      } else {
        if (activeSortDirection === "asc") {
          return aValue.localeCompare(bValue);
        }
        return bValue.localeCompare(aValue);
      }
    });
  }
  const getSortParams = (columnIndex) => ({
    sortBy: {
      index: activeSortIndex,
      direction: activeSortDirection
    },
    onSort: (_event, index, direction) => {
      setActiveSortIndex(index);
      setActiveSortDirection(direction);
    },
    columnIndex
  });
  return <div style={{ height: "250px" }}>
      <InnerScrollContainer>
        <Table aria-label="Nested column headers table" gridBreakPoint="" isStickyHeader>
          <Thead hasNestedHeader>
            <Tr>
              <Th hasRightBorder colSpan={3}>
                {columnNames.pods}
              </Th>
              <Th hasRightBorder colSpan={2}>
                {columnNames.ports}
              </Th>
              <Th modifier="fitContent" hasRightBorder rowSpan={2} sort={getSortParams(5)}>
                {columnNames.protocol}
              </Th>
              <Th modifier="fitContent" hasRightBorder rowSpan={2} sort={getSortParams(6)}>
                {columnNames.flowRate}
              </Th>
              <Th modifier="fitContent" hasRightBorder rowSpan={2} sort={getSortParams(7)}>
                {columnNames.traffic}
              </Th>
              <Th modifier="fitContent" rowSpan={2} sort={getSortParams(8)}>
                {columnNames.packets}
              </Th>
            </Tr>
            <Tr>
              <Th isSubheader sort={getSortParams(0)}>
                {columnNames.source}
              </Th>
              <Th isSubheader sort={getSortParams(1)}>
                {columnNames.destination}
              </Th>
              <Th isSubheader modifier="fitContent" hasRightBorder sort={getSortParams(2)}>
                {columnNames.datetime}
              </Th>
              <Th isSubheader modifier="fitContent" sort={getSortParams(3)}>
                {columnNames.source}
              </Th>
              <Th isSubheader modifier="fitContent" hasRightBorder sort={getSortParams(4)}>
                {columnNames.destination}
              </Th>
            </Tr>
            <Tr isBorderRow aria-hidden="true">
              <Td colSpan={9} />
            </Tr>
          </Thead>
          <Tbody>
            {sortedConnections.map((connection) => <Tr key={connection.source.podName}>
                <Td dataLabel={columnNames.source}>{connection.source.podName}</Td>
                <Td dataLabel={columnNames.destination}>{connection.destination.podName}</Td>
                <Td dataLabel={columnNames.datetime}>
                  <div>
                    <Timestamp dateFormat="full" timeFormat="medium" date={new Date(connection.timestamp)} />
                  </div>
                </Td>
                <Td dataLabel={columnNames.source}>
                  <Stack>
                    <StackItem>
                      <span>{connection.source.port.num}</span>
                    </StackItem>
                    <StackItem>
                      <small>({connection.source.port.protocol})</small>
                    </StackItem>
                  </Stack>
                </Td>
                <Td dataLabel={columnNames.destination}>
                  <Stack>
                    <StackItem>
                      <span>{connection.destination.port.num}</span>
                    </StackItem>
                    <StackItem>
                      <small>({connection.destination.port.protocol})</small>
                    </StackItem>
                  </Stack>
                </Td>
                <Td dataLabel={columnNames.protocol}>{connection.protocol}</Td>
                <Td dataLabel={columnNames.flowRate}>{connection.flowRate}</Td>
                <Td dataLabel={columnNames.traffic}>{connection.traffic}</Td>
                <Td dataLabel={columnNames.packets}>{connection.packets}</Td>
              </Tr>)}
          </Tbody>
        </Table>
      </InnerScrollContainer>
    </div>;
};

export default TableNestedHeaders;
