import * as React from "react";
import { TagPicker, TagPickerList, TagPickerInput, TagPickerControl, TagPickerOption, TagPickerGroup, tagPickerGroupClassNames, useTagPickerContext_unstable } from "@fluentui/react-tag-picker";
import { makeStyles } from "@griffel/react";
import { useOverflowCount, Overflow, OverflowItem } from "@fluentui/react-overflow";
import { Tag } from "@fluentui/react-tags";
import { Avatar } from "@fluentui/react-avatar";
import { ChevronDownRegular } from "@fluentui/react-icons/svg/chevron-down";
import { ChevronUpRegular } from "@fluentui/react-icons/svg/chevron-up";
const useStyles = makeStyles({
  focusedExpandIcon: { alignSelf: "flex-end" },
  countButton: { minWidth: 0 },
  control: {
    flexWrap: "nowrap",
    display: "flex",
    flexGrow: 1,
    minWidth: 0,
    overflow: "hidden",
    [`& > .${tagPickerGroupClassNames.root}`]: {
      flexWrap: "nowrap"
    },
    ":focus-within": {
      flexWrap: "wrap",
      [`& > .${tagPickerGroupClassNames.root}`]: {
        flexWrap: "wrap"
      }
    }
  }
});
const options = [
  "John Doe",
  "Jane Doe",
  "Max Mustermann",
  "Erika Mustermann",
  "Pierre Dupont",
  "Amelie Dupont",
  "Mario Rossi",
  "Maria Rossi"
];
const ExpandIcon = (props) => {
  const overflowCount = useOverflowCount();
  if (props.open) {
    return <ChevronUpRegular />;
  }
  if (overflowCount === 0 || props.focus) {
    return <ChevronDownRegular />;
  }
  return null;
};
const OverFlowCountTag = (props) => {
  const overflowCount = useOverflowCount();
  const styles = useStyles();
  if (overflowCount === 0) {
    return null;
  }
  return <Tag
    as="span"
    role={void 0}
    dismissible={false}
    aria-hidden
    tabIndex={-1}
    {...props}
    className={styles.countButton}
  >
      +{overflowCount}
    </Tag>;
};
const CustomTagPickerInput = React.forwardRef(
  ({ focus, onMouseDown, placeholder, ...rest }, ref) => {
    const overflowCount = useOverflowCount();
    const selectedOptionsAmount = useTagPickerContext_unstable((ctx) => ctx.selectedOptions.length);
    return <TagPickerInput
      ref={ref}
      {...rest}
      placeholder={selectedOptionsAmount === 0 || overflowCount > 0 && focus ? placeholder : void 0}
    />;
  }
);
export const SingleLine = () => {
  const styles = useStyles();
  const [open, setOpen] = React.useState(false);
  const [selectedOptions, setSelectedOptions] = React.useState([]);
  const inputRef = React.useRef(null);
  const onOptionSelect = (e, data) => {
    setSelectedOptions(data.selectedOptions);
  };
  const tagPickerOptions = options.filter((option) => !selectedOptions.includes(option));
  const [hasFocus, setFocus] = React.useState(false);
  const handleOpenChange = (_, data) => setOpen(data.open);
  const handleFocus = () => {
    setFocus(true);
  };
  const handleBlur = (event) => {
    if (event.currentTarget.contains(event.relatedTarget)) {
      return;
    }
    setFocus(false);
  };
  const handleOverflowCountTagMouseDown = (event) => {
    event.preventDefault();
    inputRef.current?.focus();
  };
  return <TagPicker
    open={open}
    onOpenChange={handleOpenChange}
    onOptionSelect={onOptionSelect}
    selectedOptions={selectedOptions}
  >
      {
    /* 24 = min input size */
  }
      {
    /* 30 = padding right */
  }
      {
    /* 2 = gap between input and tags */
  }
      {
    /* 4 = gap between tags */
  }
      <Overflow minimumVisible={1} padding={24 + 30 + 2 + selectedOptions.length * 4}>
        <TagPickerControl
    style={{ maxWidth: 400 }}
    expandIcon={{
      className: hasFocus ? styles.focusedExpandIcon : void 0,
      children: <ExpandIcon focus={hasFocus} open={open} />
    }}
    onFocus={handleFocus}
    onBlur={handleBlur}
    className={styles.control}
  >
          <TagPickerGroup>
            {selectedOptions.map((option) => <OverflowItem id={option} key={option}>
                <Tag
    style={hasFocus ? { display: "inline-grid" } : void 0}
    key={option}
    shape="rounded"
    media={<Avatar aria-hidden name={option} color="colorful" />}
    value={option}
  >
                  {option}
                </Tag>
              </OverflowItem>)}
            {!open && !hasFocus ? <OverFlowCountTag onMouseDown={handleOverflowCountTagMouseDown} /> : null}
          </TagPickerGroup>
          <CustomTagPickerInput
    ref={inputRef}
    focus={hasFocus}
    placeholder="Select Employees"
    aria-label="Select Employees"
  />
        </TagPickerControl>
      </Overflow>
      <TagPickerList>
        {tagPickerOptions.length > 0 ? tagPickerOptions.map((option) => <TagPickerOption
    secondaryContent="Microsoft FTE"
    media={<Avatar shape="square" aria-hidden name={option} color="colorful" />}
    value={option}
    key={option}
  >
                {option}
              </TagPickerOption>) : "No options available"}
      </TagPickerList>
    </TagPicker>;
};

export default SingleLine;
