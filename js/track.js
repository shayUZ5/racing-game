// The track, section by section, in driving order.
// length = meters, angle = total turn in degrees (positive = right, negative = left)
// The total length should divide by 24 (one full grass stripe pattern), so that
// the stripes continue smoothly from the end of the track to its start.
// The angles should add up to 360 (a closed loop), or the clouds will jump there.
const TRACK = [
  { length: 516, angle: 0 },    // start, the long straight
  { length: 70, angle: 105 },    // turn 1
  { length: 165, angle: 0 },
  { length: 20, angle: -40 },    // turn 2
  { length: 20, angle: 0 },
  { length: 65, angle: 135 },    // turn 3
  { length: 55, angle: 0 },
  { length: 95, angle: -100 },   // turn 4
  { length: 45, angle: 0 },
  { length: 45, angle: 80 },     // turn 5
  { length: 85, angle: 0 },
  { length: 55, angle: 110 },    // turn 6
  { length: 150, angle: 0 },
  { length: 230, angle: -210 },  // turn 7, the long hairpin
  { length: 100, angle: 0 },
  { length: 55, angle: 150 },    // turn 8, the tightest
  { length: 155, angle: 0 },
  { length: 120, angle: 35 },    // turn 9, soft
  { length: 45, angle: 0 },
  { length: 45, angle: 95 }      // turn 10
];

// The length of one lap, in meters.
let trackLength = 0;

for (const section of TRACK) {
  trackLength += section.length;
}

// How sharply the road bends at position z: radians per meter.
// 0 = straight, positive = right, negative = left.
function getCurve(z) {
  const lapZ = z % trackLength; // past the end = back at the start
  let sectionEnd = 0;

  for (const section of TRACK) {
    sectionEnd += section.length;

    if (lapZ < sectionEnd) {
      return section.angle * Math.PI / 180 / section.length;
    }
  }

  return 0; // never reached: lapZ is always inside the track
}

// Which way the road points at position z, in degrees from the start direction.
// It adds up the turns that were already passed, and the passed part of this one.
function getHeading(z) {
  let remaining = z % trackLength;
  let heading = 0;

  for (const section of TRACK) {
    if (remaining < section.length) {
      return heading + section.angle * remaining / section.length;
    }

    heading += section.angle;
    remaining -= section.length;
  }

  return heading; // never reached: we always stop inside the track
}
