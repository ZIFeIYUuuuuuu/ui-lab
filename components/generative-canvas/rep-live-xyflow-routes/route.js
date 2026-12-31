const gutter = 15;

function blocked(from, to, boxes) {
  if (from.x === to.x) {
    return boxes.some(
      (box) =>
        from.x > box.left &&
        from.x < box.right &&
        Math.max(from.y, to.y) > box.top &&
        Math.min(from.y, to.y) < box.bottom,
    );
  }
  return boxes.some(
    (box) =>
      from.y > box.top &&
      from.y < box.bottom &&
      Math.max(from.x, to.x) > box.left &&
      Math.min(from.x, to.x) < box.right,
  );
}

function simplify(points) {
  return points.filter((point, index) => {
    if (index === 0 || index === points.length - 1) return true;
    const prev = points[index - 1],
      next = points[index + 1];
    return !((prev.x === point.x && point.x === next.x) || (prev.y === point.y && point.y === next.y));
  });
}

function gridPoint(point) {
  return { x: Math.round(point.x * 100) / 100, y: Math.round(point.y * 100) / 100 };
}

export function route(source, target, rectangles) {
  const start = gridPoint(source);
  const finish = gridPoint(target);
  const boxes = rectangles.map(({ x, y, width, height }) => ({
    left: x - gutter,
    right: x + width + gutter,
    top: y - gutter,
    bottom: y + height + gutter,
  }));
  const first = { x: start.x + gutter, y: start.y };
  const last = { x: finish.x - gutter, y: finish.y };
  const sorted = (values) => [...new Set(values)].sort((left, right) => left - right);
  const columns = sorted([first.x, last.x, ...boxes.flatMap((box) => [box.left, box.right])]);
  const rows = sorted([first.y, last.y, ...boxes.flatMap((box) => [box.top, box.bottom])]);
  const goalColumn = columns.indexOf(last.x),
    goalRow = rows.indexOf(last.y);
  const queue = [
    { col: columns.indexOf(first.x), row: rows.indexOf(first.y), axis: 0, cost: 0, via: null },
  ];
  const visited = new Set();
  while (queue.length) {
    queue.sort((left, right) => right.cost - left.cost);
    const current = queue.pop();
    const key = [current.col, current.row, current.axis].join(":");
    if (visited.has(key)) continue;
    visited.add(key);
    if (current.col === goalColumn && current.row === goalRow) {
      const points = [finish];
      for (let step = current; step; step = step.via)
        points.unshift({ x: columns[step.col], y: rows[step.row] });
      return simplify([start, ...points]);
    }
    const from = { x: columns[current.col], y: rows[current.row] };
    for (const [dx, dy] of [
      [1, 0],
      [0, 1],
      [0, -1],
      [-1, 0],
    ]) {
      const col = current.col + dx,
        row = current.row + dy;
      if (col < 0 || row < 0 || col >= columns.length || row >= rows.length) continue;
      const to = { x: columns[col], y: rows[row] };
      if (blocked(from, to, boxes)) continue;
      const axis = dx ? 0 : 1;
      const cost =
        current.cost +
        Math.abs(to.x - from.x) +
        Math.abs(to.y - from.y) +
        (current.axis === axis ? 0 : 22);
      queue.push({ col, row, axis, cost, via: current });
    }
  }
  return [];
}

export function pathOf(points) {
  if (points.length < 2) return "";
  let path = "M" + points[0].x + "," + points[0].y;
  for (let index = 1; index < points.length - 1; index++) {
    const before = points[index - 1],
      corner = points[index],
      after = points[index + 1];
    const radius = Math.min(
      6,
      Math.hypot(before.x - corner.x, before.y - corner.y) / 2,
      Math.hypot(after.x - corner.x, after.y - corner.y) / 2,
    );
    const near = (point) => [
      corner.x + Math.sign(point.x - corner.x) * radius,
      corner.y + Math.sign(point.y - corner.y) * radius,
    ];
    path += " L" + near(before) + " Q" + corner.x + "," + corner.y + " " + near(after);
  }
  const last = points.at(-1);
  return path + " L" + last.x + "," + last.y;
}
