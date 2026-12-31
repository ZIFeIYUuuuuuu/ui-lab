import * as React from "react";
import { TagGroup, InteractionTag, InteractionTagPrimary, InteractionTagSecondary } from "@fluentui/react-tags";
import { Button } from "@fluentui/react-button";
import { makeStyles, makeResetStyles } from "@griffel/react";
const useContainerStyles = makeResetStyles({
  display: "flex",
  flexDirection: "column",
  rowGap: "10px"
});
const useStyles = makeStyles({
  resetButton: {
    width: "fit-content"
  }
});
const initialTags = [
  { value: "1", children: "Tag 1" },
  { value: "2", children: "Tag 2" },
  { value: "3", children: "Tag 3" }
];
const WithMultiselectTags = () => {
  const [seletedTags, setSelectedTags] = React.useState([]);
  const selectItem = (_e, { value }) => {
    if (!seletedTags) {
      return;
    }
    if (seletedTags.includes(value)) {
      setSelectedTags(seletedTags.filter((tag) => tag !== value));
    } else {
      setSelectedTags([...seletedTags, value]);
    }
  };
  return <>
      <p>Selected values: {seletedTags?.join(", ")}</p>
      <TagGroup onTagSelect={selectItem} aria-label="Tag group with Multiselect Tag">
        <InteractionTag>
          <InteractionTagPrimary>Tag 1</InteractionTagPrimary>
        </InteractionTag>
        <InteractionTag>
          <InteractionTagPrimary>Tag 2</InteractionTagPrimary>
        </InteractionTag>
        <InteractionTag>
          <InteractionTagPrimary>Tag 3</InteractionTagPrimary>
        </InteractionTag>
      </TagGroup>
    </>;
};
const useResetExample = (visibleTagsLength) => {
  const resetButtonRef = React.useRef(null);
  const firstTagRef = React.useRef(null);
  const prevVisibleTagsLengthRef = React.useRef(visibleTagsLength);
  React.useEffect(() => {
    if (visibleTagsLength === 0) {
      resetButtonRef.current?.focus();
    } else if (prevVisibleTagsLengthRef.current === 0) {
      firstTagRef.current?.focus();
    }
    prevVisibleTagsLengthRef.current = visibleTagsLength;
  }, [visibleTagsLength]);
  return { firstTagRef, resetButtonRef };
};
const DismissWithInteractionTags = () => {
  const [visibleTags, setVisibleTags] = React.useState(initialTags);
  const [seletedTags, setSelectedTags] = React.useState([]);
  const removeItem = (_e, { value }) => {
    if (seletedTags?.includes(value)) {
      setSelectedTags(seletedTags?.filter((tag) => tag !== value));
    }
    setVisibleTags([...visibleTags].filter((tag) => tag.value !== value));
  };
  const resetItems = () => setVisibleTags(initialTags);
  const selectItem = (_e, { value }) => {
    if (!seletedTags) {
      return;
    }
    if (seletedTags.includes(value)) {
      setSelectedTags(seletedTags.filter((tag) => tag !== value));
    } else {
      setSelectedTags([...seletedTags, value]);
    }
  };
  const { firstTagRef, resetButtonRef } = useResetExample(visibleTags.length);
  const styles = useStyles();
  return <>
      <p>Selected values: {seletedTags?.join(", ")}</p>
      {visibleTags.length !== 0 && <TagGroup
    onTagSelect={selectItem}
    onDismiss={removeItem}
    aria-label="Tag group with Dismissable Multiselect Tag"
  >
          {visibleTags.map((tag, index) => <InteractionTag value={tag.value} key={tag.value}>
              <InteractionTagPrimary hasSecondaryAction ref={index === 0 ? firstTagRef : null}>
                {tag.children}
              </InteractionTagPrimary>
              <InteractionTagSecondary aria-label="remove" />
            </InteractionTag>)}
        </TagGroup>}
      <Button
    onClick={resetItems}
    ref={resetButtonRef}
    disabled={visibleTags.length !== 0}
    className={styles.resetButton}
    size="small"
  >
        Reset the example
      </Button>
    </>;
};
export const Select = () => {
  const containerStyles = useContainerStyles();
  return <div className={containerStyles}>
      Example with InteractionTag:
      <WithMultiselectTags />
      Example with Dismissable InteractionTag:
      <DismissWithInteractionTags />
    </div>;
};

export default Select;
