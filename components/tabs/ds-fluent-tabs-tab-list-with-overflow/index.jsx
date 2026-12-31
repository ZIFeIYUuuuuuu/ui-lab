import * as React from "react";
import { makeStyles, mergeClasses } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { Button } from "@fluentui/react-button";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-menu";
import { Tab, TabList } from "@fluentui/react-tabs";
import { useIsOverflowItemVisible, useOverflowMenu, Overflow, OverflowItem } from "@fluentui/react-overflow";
import { Calendar3DayRegular, Calendar3DayFilled } from "@fluentui/react-icons/svg/calendar-3-day";
import { CalendarAgendaRegular, CalendarAgendaFilled } from "@fluentui/react-icons/svg/calendar-agenda";
import { CalendarChatRegular, CalendarChatFilled } from "@fluentui/react-icons/svg/calendar-chat";
import { CalendarDayRegular, CalendarDayFilled } from "@fluentui/react-icons/svg/calendar-day";
import { CalendarMonthRegular, CalendarMonthFilled } from "@fluentui/react-icons/svg/calendar-month";
import { CalendarSearchRegular, CalendarSearchFilled } from "@fluentui/react-icons/svg/calendar-search";
import { CalendarTodayRegular, CalendarTodayFilled } from "@fluentui/react-icons/svg/calendar-today";
import { CalendarWeekStartRegular, CalendarWeekStartFilled } from "@fluentui/react-icons/svg/calendar-week-start";
import { CalendarWorkWeekRegular, CalendarWorkWeekFilled } from "@fluentui/react-icons/svg/calendar-work-week";
import { MoreHorizontalRegular, MoreHorizontalFilled } from "@fluentui/react-icons/svg/more-horizontal";
import { bundleIcon } from "@fluentui/react-icons/utils";
const Calendar3Day = bundleIcon(Calendar3DayFilled, Calendar3DayRegular);
const CalendarAgenda = bundleIcon(CalendarAgendaFilled, CalendarAgendaRegular);
const CalendarChat = bundleIcon(CalendarChatFilled, CalendarChatRegular);
const CalendarDay = bundleIcon(CalendarDayFilled, CalendarDayRegular);
const CalendarMonth = bundleIcon(CalendarMonthFilled, CalendarMonthRegular);
const CalendarSearch = bundleIcon(CalendarSearchFilled, CalendarSearchRegular);
const CalendarToday = bundleIcon(CalendarTodayFilled, CalendarTodayRegular);
const CalendarWeekStart = bundleIcon(CalendarWeekStartFilled, CalendarWeekStartRegular);
const CalendarWorkWeek = bundleIcon(CalendarWorkWeekFilled, CalendarWorkWeekRegular);
const MoreHorizontal = bundleIcon(MoreHorizontalFilled, MoreHorizontalRegular);
const tabs = [
  {
    id: "today",
    name: "Today",
    icon: <CalendarToday />
  },
  {
    id: "agenda",
    name: "Agenda",
    icon: <CalendarAgenda />
  },
  {
    id: "day",
    name: "Day",
    icon: <CalendarDay />
  },
  {
    id: "threeDay",
    name: "Three Day",
    icon: <Calendar3Day />
  },
  {
    id: "workWeek",
    name: "Work Week",
    icon: <CalendarWorkWeek />
  },
  {
    id: "week",
    name: "Week",
    icon: <CalendarWeekStart />
  },
  {
    id: "month",
    name: "Month",
    icon: <CalendarMonth />
  },
  {
    id: "search",
    name: "Search",
    icon: <CalendarSearch />
  },
  {
    id: "chat",
    name: "Conversations",
    icon: <CalendarChat />
  }
];
const OverflowMenuItem = (props) => {
  const { tab, onClick } = props;
  const isVisible = useIsOverflowItemVisible(tab.id);
  if (isVisible) {
    return null;
  }
  return <MenuItem key={tab.id} icon={tab.icon} onClick={onClick}>
      <div>{tab.name}</div>
    </MenuItem>;
};
const useOverflowMenuStyles = makeStyles({
  menu: {
    backgroundColor: tokens.colorNeutralBackground1
  },
  menuButton: {
    alignSelf: "center"
  }
});
const OverflowMenu = (props) => {
  const { onTabSelect } = props;
  const { ref, isOverflowing, overflowCount } = useOverflowMenu();
  const styles = useOverflowMenuStyles();
  const onItemClick = (tabId) => {
    onTabSelect?.(tabId);
  };
  if (!isOverflowing) {
    return null;
  }
  return <Menu hasIcons>
      <MenuTrigger disableButtonEnhancement>
        <Button
    appearance="transparent"
    className={styles.menuButton}
    ref={ref}
    icon={<MoreHorizontal />}
    aria-label={`${overflowCount} more tabs`}
    role="tab"
  />
      </MenuTrigger>
      <MenuPopover>
        <MenuList className={styles.menu}>
          {tabs.map((tab) => <OverflowMenuItem key={tab.id} tab={tab} onClick={() => onItemClick(tab.id)} />)}
        </MenuList>
      </MenuPopover>
    </Menu>;
};
const useExampleStyles = makeStyles({
  example: {
    backgroundColor: tokens.colorNeutralBackground2,
    overflow: "hidden",
    padding: "5px",
    zIndex: 0
    //stop the browser resize handle from piercing the overflow menu
  },
  horizontal: {
    height: "fit-content",
    minWidth: "150px",
    resize: "horizontal",
    width: "600px"
  },
  vertical: {
    height: "250px",
    minHeight: "100px",
    resize: "vertical",
    width: "fit-content",
    display: "flex",
    alignContent: "stretch",
    alignItems: "stretch",
    justifyContent: "stretch",
    justifyItems: "stretch"
  }
});
const HorizontalExample = () => {
  const styles = useExampleStyles();
  const [selectedTabId, setSelectedTabId] = React.useState("today");
  const onTabSelect = (tabId) => {
    setSelectedTabId(tabId);
  };
  return <div className={mergeClasses(styles.example, styles.horizontal)}>
      <Overflow minimumVisible={2}>
        <TabList selectedValue={selectedTabId} onTabSelect={(_, d) => onTabSelect(d.value)}>
          {tabs.map((tab) => {
    return <OverflowItem key={tab.id} id={tab.id} priority={tab.id === selectedTabId ? 2 : 1}>
                <Tab value={tab.id} icon={<span>{tab.icon}</span>}>
                  {tab.name}
                </Tab>
              </OverflowItem>;
  })}
          <OverflowMenu onTabSelect={onTabSelect} />
        </TabList>
      </Overflow>
    </div>;
};
const VerticalExample = () => {
  const styles = useExampleStyles();
  const [selectedTabId, setSelectedTabId] = React.useState("today");
  const onTabSelect = (tabId) => {
    setSelectedTabId(tabId);
  };
  return <div className={mergeClasses(styles.example, styles.vertical)}>
      <Overflow minimumVisible={2} overflowAxis="vertical">
        <TabList vertical selectedValue={selectedTabId} onTabSelect={(_, d) => onTabSelect(d.value)}>
          {tabs.map((tab) => {
    return <OverflowItem key={tab.id} id={tab.id} priority={tab.id === selectedTabId ? 2 : 1}>
                <Tab value={tab.id} icon={<span>{tab.icon}</span>}>
                  {tab.name}
                </Tab>
              </OverflowItem>;
  })}
          <OverflowMenu onTabSelect={onTabSelect} />
        </TabList>
      </Overflow>
    </div>;
};
const useStyles = makeStyles({
  root: {
    alignItems: "flex-start",
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    overflow: "auto",
    padding: "50px 20px",
    rowGap: "20px",
    minHeight: "600px"
    //lets the page remain at a minimum height when vertical tabs are resized
  }
});
export const WithOverflow = () => {
  const styles = useStyles();
  return <div className={styles.root}>
      <HorizontalExample />
      <VerticalExample />
    </div>;
};

export default WithOverflow;
