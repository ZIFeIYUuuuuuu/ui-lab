import React from "react";
import {
  TestResults,
  TestResultsHeader,
  TestResultsSummary,
  TestResultsProgress,
  TestResultsContent,
  TestSuite,
  TestSuiteName,
  TestSuiteContent,
  Test,
  TestStatus,
  TestName,
} from "./index";
const checks = ["fetch", "ReadableStream"].map((name) => ({
  name,
  status: name in window ? ("passed" as const) : ("failed" as const),
}));
export default function Demo() {
  return (
    <TestResults
      summary={{
        passed: checks.filter((check) => check.status === "passed").length,
        failed: checks.filter((check) => check.status === "failed").length,
        total: checks.length,
        skipped: 0,
      }}
    >
      <TestResultsHeader>
        <TestResultsSummary />
      </TestResultsHeader>
      <TestResultsProgress />
      <TestResultsContent>
        <TestSuite
          defaultOpen
          name="Browser APIs"
          status={
            checks.every((check) => check.status === "passed")
              ? "passed"
              : "failed"
          }
        >
          <TestSuiteName />
          <TestSuiteContent>
            {checks.map((check) => (
              <Test key={check.name} className="py-1" {...check}>
                <TestStatus />
                <TestName />
              </Test>
            ))}
          </TestSuiteContent>
        </TestSuite>
      </TestResultsContent>
    </TestResults>
  );
}
