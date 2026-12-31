import * as React from "react";
import { AppItem, Hamburger, NavCategory, NavCategoryItem, NavDivider, NavDrawer, NavDrawerBody, NavDrawerHeader, NavItem, NavSectionHeader, NavSubItem, NavSubItemGroup } from "@fluentui/react-nav";
import { Button } from "@fluentui/react-button";
import { Label } from "@fluentui/react-label";
import { Switch } from "@fluentui/react-switch";
import { Tooltip } from "@fluentui/react-tooltip";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { useId } from "@fluentui/react-utilities";
import { Board20Filled, Board20Regular } from "@fluentui/react-icons/svg/board";
import { BoxMultiple20Filled, BoxMultiple20Regular } from "@fluentui/react-icons/svg/box-multiple";
import { DataArea20Filled, DataArea20Regular } from "@fluentui/react-icons/svg/data-area";
import { DocumentBulletListMultiple20Filled, DocumentBulletListMultiple20Regular } from "@fluentui/react-icons/svg/document-bullet-list-multiple";
import { HeartPulse20Filled, HeartPulse20Regular } from "@fluentui/react-icons/svg/heart-pulse";
import { MegaphoneLoud20Filled, MegaphoneLoud20Regular } from "@fluentui/react-icons/svg/megaphone-loud";
import { NotePin20Filled, NotePin20Regular } from "@fluentui/react-icons/svg/note-pin";
import { People20Filled, People20Regular } from "@fluentui/react-icons/svg/people";
import { PeopleStar20Filled, PeopleStar20Regular } from "@fluentui/react-icons/svg/people-star";
import { Person20Filled, Person20Regular } from "@fluentui/react-icons/svg/person";
import { PersonLightbulb20Filled, PersonLightbulb20Regular } from "@fluentui/react-icons/svg/person-lightbulb";
import { PersonSearch20Filled, PersonSearch20Regular } from "@fluentui/react-icons/svg/person-search";
import { PreviewLink20Filled, PreviewLink20Regular } from "@fluentui/react-icons/svg/preview-link";
import { bundleIcon } from "@fluentui/react-icons/utils";
import { PersonCircle32Regular } from "@fluentui/react-icons/svg/person-circle";
const useStyles = makeStyles({
  root: {
    overflow: "hidden",
    display: "flex",
    height: "600px"
  },
  nav: {
    minWidth: "200px"
  },
  content: {
    flex: "1",
    padding: "16px",
    display: "grid",
    justifyContent: "flex-start",
    alignItems: "flex-start"
  },
  field: {
    display: "flex",
    marginTop: "4px",
    marginLeft: "8px",
    flexDirection: "column",
    gridRowGap: tokens.spacingVerticalS
  }
});
const Person = bundleIcon(Person20Filled, Person20Regular);
const Dashboard = bundleIcon(Board20Filled, Board20Regular);
const Announcements = bundleIcon(MegaphoneLoud20Filled, MegaphoneLoud20Regular);
const EmployeeSpotlight = bundleIcon(PersonLightbulb20Filled, PersonLightbulb20Regular);
const Search = bundleIcon(PersonSearch20Filled, PersonSearch20Regular);
const PerformanceReviews = bundleIcon(PreviewLink20Filled, PreviewLink20Regular);
const JobPostings = bundleIcon(NotePin20Filled, NotePin20Regular);
const Interviews = bundleIcon(People20Filled, People20Regular);
const HealthPlans = bundleIcon(HeartPulse20Filled, HeartPulse20Regular);
const TrainingPrograms = bundleIcon(BoxMultiple20Filled, BoxMultiple20Regular);
const CareerDevelopment = bundleIcon(PeopleStar20Filled, PeopleStar20Regular);
const Analytics = bundleIcon(DataArea20Filled, DataArea20Regular);
const Reports = bundleIcon(DocumentBulletListMultiple20Filled, DocumentBulletListMultiple20Regular);
const navItemValueList = [
  { parent: "1", children: [] },
  { parent: "2", children: [] },
  { parent: "3", children: [] },
  { parent: "4", children: [] },
  { parent: "5", children: [] },
  { parent: "6", children: ["7", "8"] },
  { parent: "9", children: [] },
  { parent: "10", children: [] },
  { parent: "11", children: ["12", "13"] },
  { parent: "14", children: [] },
  { parent: "15", children: [] },
  { parent: "16", children: ["17", "18"] },
  { parent: "19", children: [] },
  { parent: "20", children: [] }
];
const getRandomPage = () => {
  const randomIndex = Math.floor(Math.random() * navItemValueList.length);
  const randomItem = navItemValueList[randomIndex];
  if (randomItem.children.length === 0) {
    return { newSelectedCategory: void 0, newSelectedValue: randomItem.parent };
  } else {
    const randomChildIndex = Math.floor(Math.random() * randomItem.children.length);
    return { newSelectedCategory: randomItem.parent, newSelectedValue: randomItem.children[randomChildIndex] };
  }
};
export const Controlled = () => {
  const styles = useStyles();
  const multipleLabelId = useId("multiple-label");
  const [openCategories, setOpenCategories] = React.useState(["6", "11"]);
  const [selectedCategoryValue, setSelectedCategoryValue] = React.useState("6");
  const [selectedValue, setSelectedValue] = React.useState("7");
  const [isMultiple, setIsMultiple] = React.useState(true);
  const handleCategoryToggle = (_, data) => {
    if (data.value === void 0 && data.categoryValue) {
      setOpenCategories([data.categoryValue]);
    }
    if (isMultiple) {
      if (openCategories.includes(data.categoryValue)) {
        setOpenCategories(openCategories.filter((category) => category !== data.categoryValue));
      } else {
        setOpenCategories([...openCategories, data.categoryValue]);
      }
    } else {
      if (openCategories.includes(data.categoryValue)) {
        setOpenCategories([]);
      } else {
        setOpenCategories([data.categoryValue]);
      }
    }
  };
  const handleItemSelect = (event, data) => {
    setSelectedCategoryValue(data.categoryValue);
    setSelectedValue(data.value);
  };
  const renderHamburgerWithToolTip = () => {
    return <Tooltip content="Navigation" relationship="label">
        <Hamburger />
      </Tooltip>;
  };
  const handleNavigationClick = () => {
    const { newSelectedCategory, newSelectedValue } = getRandomPage();
    setSelectedCategoryValue(newSelectedCategory);
    setSelectedValue(newSelectedValue);
  };
  const handleMultipleChange = (_, data) => {
    setIsMultiple(data.checked);
    if (data.checked) {
      setOpenCategories(["6", "11"]);
    } else {
      setOpenCategories(["6"]);
    }
  };
  return <div className={styles.root}>
      <NavDrawer
    onNavCategoryItemToggle={handleCategoryToggle}
    onNavItemSelect={handleItemSelect}
    tabbable={true}
    openCategories={openCategories}
    selectedValue={selectedValue}
    selectedCategoryValue={selectedCategoryValue}
    type={"inline"}
    open={true}
    className={styles.nav}
  >
        <NavDrawerHeader>{renderHamburgerWithToolTip()}</NavDrawerHeader>

        <NavDrawerBody>
          <AppItem icon={<PersonCircle32Regular />} as="a">
            Contoso HR
          </AppItem>
          <NavItem icon={<Dashboard />} value="1">
            Dashboard
          </NavItem>
          <NavItem icon={<Announcements />} value="2">
            Announcements
          </NavItem>
          <NavItem icon={<EmployeeSpotlight />} value="3">
            Employee Spotlight
          </NavItem>
          <NavItem icon={<Search />} value="4">
            Profile Search
          </NavItem>
          <NavItem icon={<PerformanceReviews />} value="5">
            Performance Reviews
          </NavItem>
          <NavSectionHeader>Employee Management</NavSectionHeader>
          <NavCategory value="6">
            <NavCategoryItem icon={<JobPostings />}>Job Postings</NavCategoryItem>
            <NavSubItemGroup>
              <NavSubItem value="7">Openings</NavSubItem>
              <NavSubItem value="8">Submissions</NavSubItem>
            </NavSubItemGroup>
          </NavCategory>
          <NavItem icon={<Interviews />} value="9">
            Interviews
          </NavItem>

          <NavSectionHeader>Benefits</NavSectionHeader>
          <NavItem icon={<HealthPlans />} value="10">
            Health Plans
          </NavItem>
          <NavCategory value="11">
            <NavCategoryItem icon={<Person />} value="12">
              Retirement
            </NavCategoryItem>
            <NavSubItemGroup>
              <NavSubItem value="13">Plan Information</NavSubItem>
              <NavSubItem value="14">Fund Performance</NavSubItem>
            </NavSubItemGroup>
          </NavCategory>

          <NavSectionHeader>Learning</NavSectionHeader>
          <NavItem icon={<TrainingPrograms />} value="15">
            Training Programs
          </NavItem>
          <NavCategory value="16">
            <NavCategoryItem icon={<CareerDevelopment />}>Career Development</NavCategoryItem>
            <NavSubItemGroup>
              <NavSubItem value="17">Career Paths</NavSubItem>
              <NavSubItem value="18">Planning</NavSubItem>
            </NavSubItemGroup>
          </NavCategory>
          <NavDivider />
          <NavItem target="_blank" icon={<Analytics />} value="19">
            Workforce Data
          </NavItem>
          <NavItem icon={<Reports />} value="20">
            Reports
          </NavItem>
        </NavDrawerBody>
      </NavDrawer>
      <div className={styles.content}>
        <div className={styles.field}>
          <Button appearance="primary" onClick={handleNavigationClick}>
            Navigate
          </Button>
          <Label id={multipleLabelId}>Categories</Label>
          <Switch
    checked={isMultiple}
    onChange={(_, data) => handleMultipleChange(_, data)}
    label={isMultiple ? "Multiple" : "Single"}
    aria-labelledby={multipleLabelId}
  />
        </div>
      </div>
    </div>;
};

export default Controlled;
