export const buildings = [
  {
    name: "460 Bryant",
    rooms: [
      ["Auditorium A", 40],
      ["Auditorium B", 40],
      ["Auditorium C", 40],
      ["Room D1", 10],
      ["Room D2", 10],
    ],
  },
  {
    name: "564 Pacific",
    rooms: [
      ["Studio E", 24],
      ["Studio F", 12],
      ["Studio G", 16],
    ],
  },
];
export const roomNames = buildings.flatMap((building) => building.rooms.map(([name]) => name));
export const ticks = 24;
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const clock = (tick) => {
  const hour = 8 + Math.floor(tick / 2);
  return (hour % 12 || 12) + (tick % 2 ? ":30" : "") + (hour >= 12 ? "pm" : "am");
};
export function offset(date, count) {
  const updated = new Date(date);
  updated.setDate(updated.getDate() + count);
  return updated;
}
export function dayKey(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
}
export function datesFor(date, week) {
  const first = week ? offset(date, -((date.getDay() + 6) % 7)) : date;
  return Array.from({ length: week ? 7 : 1 }, (_, index) => offset(first, index));
}
export function initialEvents(date) {
  const events = [
    [0, 0, 1, 2, "Sync"],
    [0, 0, 4, 6, "Hiring loop"],
    [0, 0, 12, 3, "Demo"],
    [0, 0, 15, 7, "Keynote rehearsal"],
    [0, 1, 2, 6, "Training"],
    [0, 1, 12, 3, "Interviews"],
    [0, 1, 16, 4, "Retro"],
    [0, 2, 1, 5, "Workshop"],
    [0, 2, 9, 7, "Partner summit"],
    [0, 2, 4, 3, "Webinar"],
    [0, 3, 3, 3, "Roadmap"],
    [0, 3, 7, 6, "Board meeting"],
    [0, 3, 7, 4, "Masterclass"],
    [0, 4, 4, 4, "Lunch & learn"],
    [0, 4, 11, 5, "Press preview"],
    [0, 5, 5, 3, "Standup"],
    [0, 5, 10, 7, "Onboarding day"],
    [0, 6, 5, 3, "Design review"],
    [0, 7, 2, 6, "Lighting"],
    [0, 7, 13, 7, "Editorial"],
    [1, 0, 3, 4, "Check-in"],
    [1, 2, 6, 8, "Planning"],
    [1, 5, 1, 6, "Kickoff"],
    [-1, 1, 1, 8, "Rehearsal"],
    [-1, 3, 7, 6, "Review"],
  ];
  return events.map(([day, room, start, length, title], index) => ({
    id: index + 1,
    day: dayKey(offset(date, day)),
    room: roomNames[room],
    start,
    length,
    title,
  }));
}
export function arrange(entries, dates) {
  const lastEnds = [];
  const placed = entries
    .map((entry) => ({ ...entry, offset: dates.indexOf(entry.day) * ticks + entry.start }))
    .filter((entry) => entry.offset >= 0)
    .sort((first, second) => first.offset - second.offset || first.id - second.id)
    .map((entry) => {
      let lane = lastEnds.findIndex((end) => end <= entry.offset);
      if (lane < 0) lane = lastEnds.length;
      lastEnds[lane] = entry.offset + entry.length;
      return { ...entry, lane };
    });
  return { placed, lanes: Math.max(1, lastEnds.length) };
}
export function moveEntry(entry, delta, resize, dates, room) {
  if (resize) return { ...entry, length: clamp(entry.length + delta, 1, ticks - entry.start) };
  const slot = clamp(
    dates.indexOf(entry.day) * ticks + entry.start + delta,
    0,
    dates.length * ticks - 1,
  );
  return {
    ...entry,
    day: dates[Math.floor(slot / ticks)],
    start: Math.min(slot % ticks, ticks - entry.length),
    room,
  };
}
