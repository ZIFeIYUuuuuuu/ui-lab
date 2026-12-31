import { CommentDiscussionIcon, PeopleIcon, GitCommitIcon, PackageIcon, BookIcon, MilestoneIcon, CodeIcon, IssueOpenedIcon, GitPullRequestIcon } from "@primer/octicons-react";
import { PageLayout, NavList } from "@primer/react";
import React from "react";

const Example = () => {
  const items = [
    { href: "#", text: "Item 4", leadingVisual: CommentDiscussionIcon },
    { href: "#", text: "Item 5", leadingVisual: PeopleIcon },
    { href: "#", text: "Item 6", leadingVisual: GitCommitIcon },
    { href: "#", text: "Item 7", leadingVisual: PackageIcon },
    { href: "#", text: "Item 8", leadingVisual: BookIcon },
    { href: "#", text: "Item 9", leadingVisual: MilestoneIcon }
  ];
  return <PageLayout>
      <PageLayout.Pane position="start">
        <NavList>
          <NavList.Item href="#" aria-current="page">
            <NavList.LeadingVisual>
              <CodeIcon />
            </NavList.LeadingVisual>
            Item 1
          </NavList.Item>
          <NavList.Item href="#">
            <NavList.LeadingVisual>
              <IssueOpenedIcon />
            </NavList.LeadingVisual>
            Item 2
          </NavList.Item>
          <NavList.Item href="#">
            <NavList.LeadingVisual>
              <GitPullRequestIcon />
            </NavList.LeadingVisual>
            Item 3
          </NavList.Item>
          <NavList.GroupExpand label="Show more" items={items} />
        </NavList>
      </PageLayout.Pane>
      <PageLayout.Content />
    </PageLayout>;
};
export default Example;
