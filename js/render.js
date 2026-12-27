// Draws the sky and the grass as two rectangles that meet at the horizon.
function drawBackground(ctx, width, height) {
  const horizonY = Math.round(height * CONFIG.horizon);

  // A gradient changes gradually between colors: 0 = its start, 1 = its end
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, CONFIG.skyColorTop);
  sky.addColorStop(1, CONFIG.skyColorBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY);

  // Plain grass; drawRoad covers it with stripes up to drawDistance
  ctx.fillStyle = CONFIG.grassColorDark;
  ctx.fillRect(0, horizonY, width, height - horizonY);
}

// Draws one cloud: circles that sit on the same line. x, bottom, size in pixels.
function drawCloud(ctx, x, bottom, size) {
  const puffs = CONFIG.cloudPuffs;
  const first = puffs[0];
  const last = puffs[puffs.length - 1];
  const baseHeight = Math.min(first.radius, last.radius) * size;

  // All the shapes are one path with one fill, so overlaps don't get whiter
  ctx.fillStyle = CONFIG.cloudColor;
  ctx.beginPath();

  for (const puff of puffs) {
    const radius = puff.radius * size;
    ctx.moveTo(x + puff.x * size + radius, bottom - radius);
    ctx.arc(x + puff.x * size, bottom - radius, radius, 0, 2 * Math.PI);
  }

  // A flat bottom between the first and the last circle
  ctx.rect(x + first.x * size, bottom - baseHeight, (last.x - first.x) * size, baseHeight);
  ctx.fill();
}

// Draws the clouds. heading = where the car points, in degrees.
// The clouds stand still around us, so a right turn moves them left on the screen.
function drawClouds(ctx, width, height, heading) {
  const spacing = 360 / CONFIG.cloudCount;
  const pixelsPerDegree = width * CONFIG.cloudPanorama / 360;
  const horizonY = height * CONFIG.horizon;

  for (let i = 0; i < CONFIG.cloudCount; i++) {
    const direction = (i + getVariation(i) / 2) * spacing; // not evenly spaced

    // The angle between us and the cloud, from -180 to 180.
    // Adding 360 before % keeps it positive (like C++, % can return a negative).
    const angle = ((direction - heading + 180) % 360 + 360) % 360 - 180;

    // Different seeds, so that size and height don't change together
    const size = height * (CONFIG.cloudSize + getVariation(i * 7) * CONFIG.cloudSizeExtra);
    const bottom = horizonY * (CONFIG.cloudTop +
      getVariation(i * 9) * (CONFIG.cloudBottom - CONFIG.cloudTop));

    drawCloud(ctx, width / 2 + angle * pixelsPerDegree, bottom, size);
  }
}

// Draws the grass of one segment, across the whole screen.
function drawGrassStripe(ctx, width, height, segment) {
  const farY = project(0, 0, segment.far, width, height).y;
  const nearY = project(0, 0, segment.near, width, height).y;
  const isLight = Math.floor(segment.index / CONFIG.grassSegmentsPerStripe) % 2 === 0;

  ctx.fillStyle = isLight ? CONFIG.grassColorLight : CONFIG.grassColorDark;
  ctx.fillRect(0, farY, width, nearY - farY);
}

// Projection: turns a world point (meters) into a screen point (pixels).
// x = right of the camera, y = height above the road,
// distance = how far ahead of the camera (must be greater than 0).
function project(x, y, distance, width, height) {
  const scale = CONFIG.focalLength * height / distance; // pixels per meter

  return {
    x: width / 2 + x * scale,
    // Rounded so that neighboring segments meet with no gap between them
    y: Math.round(height * CONFIG.horizon + (CONFIG.cameraHeight - y) * scale)
  };
}

// Draws one flat strip of a segment, halfWidth meters to each side of its center.
function drawStrip(ctx, width, height, segment, halfWidth, color) {
  const { nearX, farX, near, far } = segment;
  const nearLeft = project(nearX - halfWidth, 0, near, width, height);
  const nearRight = project(nearX + halfWidth, 0, near, width, height);
  const farLeft = project(farX - halfWidth, 0, far, width, height);
  const farRight = project(farX + halfWidth, 0, far, width, height);

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(nearLeft.x, nearLeft.y);
  ctx.lineTo(farLeft.x, farLeft.y);
  ctx.lineTo(farRight.x, farRight.y);
  ctx.lineTo(nearRight.x, nearRight.y);
  ctx.closePath();
  ctx.fill();
}

// The first segment of every lap holds the start line.
function isStartSegment(segment) {
  return (segment.index * CONFIG.segmentLength) % trackLength === 0;
}

// Draws the checkered start line over one segment.
function drawStartLine(ctx, width, height, segment) {
  const rowLength = CONFIG.segmentLength / CONFIG.startLineRows;
  const squareWidth = CONFIG.roadWidth / CONFIG.startLineColumns;
  const lineStart = segment.far - CONFIG.segmentLength; // may be behind the camera
  const slope = (segment.farX - segment.nearX) / (segment.far - segment.near);

  for (let row = 0; row < CONFIG.startLineRows; row++) {
    const near = Math.max(lineStart + row * rowLength, segment.near);
    const far = lineStart + (row + 1) * rowLength;

    if (far <= near) {
      continue; // we already passed this row
    }

    for (let column = 0; column < CONFIG.startLineColumns; column++) {
      // Center of the square, measured from the road center
      const offset = (column + 0.5) * squareWidth - CONFIG.roadWidth / 2;
      const isLight = (row + column) % 2 === 0;
      const square = {
        nearX: segment.nearX + (near - segment.near) * slope + offset,
        farX: segment.nearX + (far - segment.near) * slope + offset,
        near: near,
        far: far
      };

      drawStrip(ctx, width, height, square, squareWidth / 2,
        isLight ? CONFIG.startLineColorLight : CONFIG.startLineColorDark);
    }
  }
}

// A number from 0 to 1 that looks random, but is always the same for the same
// seed. With Math.random() the trees and clouds would change on every frame.
function getVariation(seed) {
  return (seed * 37 % 100) / 100;
}

// Draws an upright triangle: a flat bottom and a point at the top.
// x, bottom, top, halfWidth are in meters.
function drawTriangle(ctx, width, height, x, bottom, top, halfWidth, distance, color) {
  const left = project(x - halfWidth, bottom, distance, width, height);
  const right = project(x + halfWidth, bottom, distance, width, height);
  const point = project(x, top, distance, width, height);

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(left.x, left.y);
  ctx.lineTo(point.x, point.y);
  ctx.lineTo(right.x, right.y);
  ctx.closePath();
  ctx.fill();
}

// Draws one tree that stands on the ground at x.
function drawTree(ctx, width, height, x, distance, treeHeight) {
  const trunkHeight = CONFIG.treeTrunkHeight;
  const halfTrunk = CONFIG.treeTrunkWidth / 2;
  const halfTop = CONFIG.treeTopWidth / 2;
  const leavesHeight = treeHeight - trunkHeight;

  // The trunk
  const topLeft = project(x - halfTrunk, trunkHeight, distance, width, height);
  const bottomRight = project(x + halfTrunk, 0, distance, width, height);
  ctx.fillStyle = CONFIG.treeTrunkColor;
  ctx.fillRect(topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y);

  // The leaves: a wide triangle, and a narrower one that overlaps its top
  const lowerTop = trunkHeight + leavesHeight * CONFIG.treeLowerTop;
  const upperBottom = trunkHeight + leavesHeight * CONFIG.treeUpperBottom;

  drawTriangle(ctx, width, height, x, trunkHeight, lowerTop,
    halfTop, distance, CONFIG.treeColorDark);
  drawTriangle(ctx, width, height, x, upperBottom, treeHeight,
    halfTop * CONFIG.treeUpperWidth, distance, CONFIG.treeColorLight);
}

// Draws the two trees of a segment, one on each side of the road.
function drawSegmentTrees(ctx, width, height, segment) {
  // The same place on every lap gets the same number, and so the same trees
  const lapIndex = segment.index % (trackLength / CONFIG.segmentLength);

  if (lapIndex % CONFIG.treeSpacing !== 0) {
    return; // no trees here
  }

  const treeNumber = lapIndex / CONFIG.treeSpacing;

  for (const side of [-1, 1]) { // left, right
    const seed = treeNumber * 2 + (side === 1 ? 1 : 0); // every tree has its own seed
    const offset = CONFIG.treeOffset + getVariation(seed) * CONFIG.treeOffsetExtra;
    const treeHeight = CONFIG.treeHeight + getVariation(seed * 3) * CONFIG.treeHeightExtra;

    drawTree(ctx, width, height, segment.farX + side * offset, segment.far, treeHeight);
  }
}

// Finds where every visible segment is, relative to the camera, from near to far.
function buildSegments(cameraX, cameraZ) {
  const segments = [];
  const firstSegment = Math.floor(cameraZ / CONFIG.segmentLength);
  const segmentCount = Math.ceil(CONFIG.drawDistance / CONFIG.segmentLength);

  let roadX = -cameraX; // road center; camera moves right = road moves left
  let direction = 0;    // where the road points, 0 = straight ahead
  let distance = 0;     // from the camera

  for (let i = firstSegment; i <= firstSegment + segmentCount; i++) {
    const far = (i + 1) * CONFIG.segmentLength - cameraZ;
    const length = far - distance; // the first segment is partly behind us
    const curve = getCurve((i + 0.5) * CONFIG.segmentLength);

    // The bend changes the direction, and the direction moves the road sideways
    const farX = roadX + direction * length + curve * length * length / 2;
    direction += curve * length;

    segments.push({ index: i, nearX: roadX, farX: farX, near: distance, far: far });

    roadX = farX;
    distance = far;
  }

  return segments;
}

// Draws all visible road segments, from far to near.
// cameraX = the camera's distance from the road center, in meters.
function drawRoad(ctx, width, height, cameraX, cameraZ) {
  const roadEdge = CONFIG.roadWidth / 2;
  const curbEdge = roadEdge + CONFIG.curbWidth;
  const segments = buildSegments(cameraX, cameraZ);

  for (const segment of segments.reverse()) {
    segment.near = Math.max(segment.near, CONFIG.nearDistance);

    if (segment.far <= segment.near) {
      continue; // the whole segment is too close to the camera
    }

    const isLight = Math.floor(segment.index / CONFIG.segmentsPerStripe) % 2 === 0;
    const curbColor = isLight ? CONFIG.curbColorLight : CONFIG.curbColorDark;
    const roadColor = isLight ? CONFIG.roadColorLight : CONFIG.roadColorDark;

    drawGrassStripe(ctx, width, height, segment);

    // The curb is a wider strip, and the road covers its middle
    drawStrip(ctx, width, height, segment, curbEdge, curbColor);
    drawStrip(ctx, width, height, segment, roadEdge, roadColor);

    if (isStartSegment(segment)) {
      drawStartLine(ctx, width, height, segment);
    }

    // We go from far to near, so a near tree covers the trees behind it
    drawSegmentTrees(ctx, width, height, segment);
  }
}
