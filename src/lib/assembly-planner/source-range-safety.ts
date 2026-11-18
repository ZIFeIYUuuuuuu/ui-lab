export type SourceRange = Readonly<{
  sourceMediaId: string;
  sourceInPts: number;
  sourceOutPts: number;
}>;

export function sourceRangesOverlap(left: SourceRange, right: SourceRange) {
  return left.sourceMediaId === right.sourceMediaId
    && left.sourceInPts < right.sourceOutPts
    && right.sourceInPts < left.sourceOutPts;
}

export function conflictsWithSourceRange(candidate: SourceRange, selectedRanges: readonly SourceRange[]) {
  return selectedRanges.some((selected) => sourceRangesOverlap(candidate, selected));
}

export function findOverlappingSourceRanges(ranges: readonly SourceRange[]) {
  for (let currentIndex = 0; currentIndex < ranges.length; currentIndex += 1) {
    for (let previousIndex = 0; previousIndex < currentIndex; previousIndex += 1) {
      const current = ranges[currentIndex]!;
      const previous = ranges[previousIndex]!;
      if (sourceRangesOverlap(current, previous)) return { previous, current } as const;
    }
  }
  return null;
}
