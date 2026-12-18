export interface ParsedCadParams {
  shape:
    | "lego"
    | "box"
    | "cylinder"
    | "pipe"
    | "flange"
    | "gear"
    | "bracket"
    | "bolt"
    | "nut";
  name: string;
  length: number;
  width: number;
  height: number;
  radius: number;
  innerRadius?: number;
  thickness?: number;
  holeRadius?: number;
  holeCount?: number;
  teeth?: number;
  units: "mm";
}

/**
 * Extracts explicit labeled numbers from a text prompt.
 * e.g., "50mm diameter" -> 50, "height 100" -> 100
 */
function extractValue(
  text: string,
  regexList: RegExp[],
  defaultVal: number
): number {
  for (const re of regexList) {
    const match = text.match(re);
    if (match && match[1]) {
      const val = parseFloat(match[1]);
      if (!isNaN(val) && val > 0) return val;
    }
  }
  return defaultVal;
}

export function parseCadPrompt(prompt: string): ParsedCadParams {
  const p = prompt.toLowerCase();

  // Try 3D dimension pattern first: e.g. "50x30x20", "50 x 30 x 20 mm", "50mm x 30mm x 20mm"
  const dim3 = p.match(
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:x|×|\*|by)\s*(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:x|×|\*|by)\s*(\d+(?:\.\d+)?)/
  );

  // Try 2D dimension pattern: e.g. "50x30", "50 x 30 mm" (not followed by another x)
  const dim2 = p.match(
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:x|×|\*|by)\s*(\d+(?:\.\d+)?)(?!\s*(?:x|×|\*|by)\s*\d+)/
  );

  // Explicit dimension patterns
  const diameterRegexes = [
    /(?:diameter|dia|od)\s*[:=]?\s*(\d+(?:\.\d+)?)/,
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:diameter|dia|od)\b/,
  ];
  const radiusRegexes = [
    /(?:radius|rad|r)\s*[:=]?\s*(\d+(?:\.\d+)?)/,
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:radius|rad)\b/,
  ];
  const heightRegexes = [
    /(?:height|h|high|tall)\s*[:=]?\s*(\d+(?:\.\d+)?)/,
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:height|high|tall)\b/,
  ];
  const lengthRegexes = [
    /(?:length|len|long)\s*[:=]?\s*(\d+(?:\.\d+)?)/,
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:length|long|len)\b/,
  ];
  const widthRegexes = [
    /(?:width|w|wide)\s*[:=]?\s*(\d+(?:\.\d+)?)/,
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:width|wide)\b/,
  ];
  const thicknessRegexes = [
    /(?:thickness|thick|depth|deep)\s*[:=]?\s*(\d+(?:\.\d+)?)/,
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:thickness|thick|depth)\b/,
  ];
  const boreRegexes = [
    /(?:bore|inner diameter|id|inner dia)\s*[:=]?\s*(\d+(?:\.\d+)?)/,
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:bore|inner diameter|id)\b/,
  ];
  const holeSizeRegexes = [
    /(\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:hole|holes)\b/,
    /(?:hole|holes)\s*(?:of|diameter|dia|size)?\s*[:=]?\s*(\d+(?:\.\d+)?)/,
  ];

  // 1. LEGO / BRICK
  if (p.includes("lego") || p.includes("brick")) {
    const is2x2 = p.includes("2x2") || p.includes("2 x 2");
    let l = is2x2 ? 15.8 : 31.8;
    let w = 15.8;
    let h = 9.6;

    if (dim3) {
      l = parseFloat(dim3[1]);
      w = parseFloat(dim3[2]);
      h = parseFloat(dim3[3]);
    }

    return {
      shape: "lego",
      name: "Lego_Brick",
      length: l,
      width: w,
      height: h,
      radius: 2.4,
      units: "mm",
    };
  }

  // 2. GEAR / SPROCKET
  if (p.includes("gear") || p.includes("sprocket") || p.includes("cog")) {
    let dia = extractValue(p, diameterRegexes, 0);
    if (!dia) dia = extractValue(p, radiusRegexes, 0) * 2;
    if (!dia && dim2) dia = parseFloat(dim2[1]);
    if (!dia) dia = 60.0;

    let th = extractValue(p, thicknessRegexes, 0);
    if (!th) th = extractValue(p, heightRegexes, 0);
    if (!th && dim2) th = parseFloat(dim2[2]);
    if (!th) th = 12.0;

    const tMatch = p.match(/(\d+)\s*(?:tooth|teeth|t\b)/);
    const teeth = tMatch ? parseInt(tMatch[1], 10) : 16;

    const boreDia = extractValue(p, boreRegexes, dia * 0.25);

    return {
      shape: "gear",
      name: "Spur_Gear",
      length: dia,
      width: dia,
      height: th,
      radius: dia / 2,
      innerRadius: boreDia / 2,
      thickness: th,
      teeth,
      units: "mm",
    };
  }

  // 3. FLANGE / MOUNTING DISC
  if (
    p.includes("flange") ||
    (p.includes("disc") && !p.includes("shaft")) ||
    (p.includes("plate") && p.includes("circular"))
  ) {
    let dia = extractValue(p, diameterRegexes, 0);
    if (!dia) dia = extractValue(p, radiusRegexes, 0) * 2;
    if (!dia && dim2) dia = parseFloat(dim2[1]);
    if (!dia) dia = 100.0;

    let th = extractValue(p, thicknessRegexes, 0);
    if (!th) th = extractValue(p, heightRegexes, 0);
    if (!th && dim2) th = parseFloat(dim2[2]);
    if (!th) th = 12.0;

    const boreDia = extractValue(p, boreRegexes, dia * 0.35);

    const hCountMatch = p.match(/(\d+)\s*(?:bolt|screw|mounting)?\s*holes/);
    const holeCount = hCountMatch ? parseInt(hCountMatch[1], 10) : 4;

    const holeDia = extractValue(p, holeSizeRegexes, 10.0);

    return {
      shape: "flange",
      name: "Mounting_Flange",
      length: dia,
      width: dia,
      height: th,
      radius: dia / 2,
      innerRadius: boreDia / 2,
      thickness: th,
      holeRadius: holeDia / 2,
      holeCount,
      units: "mm",
    };
  }

  // 4. PIPE / TUBE / BUSHING
  if (
    p.includes("pipe") ||
    p.includes("tube") ||
    p.includes("hollow cylinder") ||
    p.includes("bushing")
  ) {
    let dia = extractValue(p, diameterRegexes, 0);
    if (!dia) dia = extractValue(p, radiusRegexes, 0) * 2;
    if (!dia && dim2) dia = parseFloat(dim2[1]);
    if (!dia) dia = 50.0;

    let len = extractValue(p, lengthRegexes, 0);
    if (!len) len = extractValue(p, heightRegexes, 0);
    if (!len && dim2) len = parseFloat(dim2[2]);
    if (!len) len = 100.0;

    const wall = extractValue(p, thicknessRegexes, 4.0);
    let innerR = dia / 2 - wall;
    const boreDia = extractValue(p, boreRegexes, 0);
    if (boreDia > 0) innerR = boreDia / 2;
    if (innerR <= 0 || innerR >= dia / 2) innerR = (dia / 2) * 0.75;

    return {
      shape: "pipe",
      name: "Cylindrical_Pipe",
      length: dia,
      width: dia,
      height: len,
      radius: dia / 2,
      innerRadius: innerR,
      thickness: wall,
      units: "mm",
    };
  }

  // 5. CYLINDER / SHAFT / ROD / PIN
  if (
    p.includes("cylinder") ||
    p.includes("shaft") ||
    p.includes("rod") ||
    p.includes("pin") ||
    p.includes("bar")
  ) {
    let dia = extractValue(p, diameterRegexes, 0);
    if (!dia) dia = extractValue(p, radiusRegexes, 0) * 2;
    if (!dia && dim2) dia = parseFloat(dim2[1]);
    if (!dia) dia = 40.0;

    let len = extractValue(p, lengthRegexes, 0);
    if (!len) len = extractValue(p, heightRegexes, 0);
    if (!len && dim2) len = parseFloat(dim2[2]);
    if (!len) len = 80.0;

    return {
      shape: "cylinder",
      name: "Cylinder_Shaft",
      length: dia,
      width: dia,
      height: len,
      radius: dia / 2,
      units: "mm",
    };
  }

  // 6. BRACKET / L-BRACKET
  if (p.includes("bracket") || p.includes("mount") || p.includes("angle iron")) {
    let l = 60.0;
    let h = 50.0;
    let w = 40.0;

    if (dim3) {
      l = parseFloat(dim3[1]);
      h = parseFloat(dim3[2]);
      w = parseFloat(dim3[3]);
    } else {
      l = extractValue(p, lengthRegexes, 60.0);
      h = extractValue(p, heightRegexes, 50.0);
      w = extractValue(p, widthRegexes, 40.0);
    }

    const th = extractValue(p, thicknessRegexes, 6.0);
    const holeDia = extractValue(p, holeSizeRegexes, 8.0);

    return {
      shape: "bracket",
      name: "L_Bracket",
      length: l,
      width: w,
      height: h,
      radius: l / 2,
      thickness: th,
      holeRadius: holeDia / 2,
      units: "mm",
    };
  }

  // 7. BOLT / SCREW
  if (p.includes("bolt") || p.includes("screw") || p.includes("fastener")) {
    let shankDia = 10.0;
    const mMatch = p.match(/m(\d+)/);
    if (mMatch) shankDia = parseFloat(mMatch[1]);
    else shankDia = extractValue(p, diameterRegexes, 10.0);

    let len = extractValue(p, lengthRegexes, 0);
    if (!len && dim2) len = parseFloat(dim2[2]);
    if (!len) len = 45.0;

    return {
      shape: "bolt",
      name: "Hex_Bolt",
      length: shankDia * 1.8,
      width: shankDia * 1.8,
      height: len,
      radius: shankDia / 2,
      thickness: shankDia * 0.7,
      units: "mm",
    };
  }

  // 8. NUT / HEX NUT
  if (p.includes("nut")) {
    let boreDia = 10.0;
    const mMatch = p.match(/m(\d+)/);
    if (mMatch) boreDia = parseFloat(mMatch[1]);
    else boreDia = extractValue(p, diameterRegexes, 10.0);

    const acrossFlats = boreDia * 1.8;
    const th = extractValue(p, thicknessRegexes, boreDia * 0.8);

    return {
      shape: "nut",
      name: "Hex_Nut",
      length: acrossFlats,
      width: acrossFlats,
      height: th,
      radius: acrossFlats / 2,
      innerRadius: boreDia / 2,
      thickness: th,
      units: "mm",
    };
  }

  // 9. DEFAULT: BOX / CUBE / RECTANGULAR BLOCK / PLATE
  let l = 50.0;
  let w = 40.0;
  let h = 25.0;

  if (p.includes("cube")) {
    const cubeVal = extractValue(p, [
      /(\d+(?:\.\d+)?)\s*(?:mm)?\s*cube/,
      /cube\s*(?:of)?\s*(\d+(?:\.\d+)?)/,
    ], 40.0);
    l = cubeVal;
    w = cubeVal;
    h = cubeVal;
  }

  if (dim3) {
    l = parseFloat(dim3[1]);
    w = parseFloat(dim3[2]);
    h = parseFloat(dim3[3]);
  } else {
    l = extractValue(p, lengthRegexes, l);
    w = extractValue(p, widthRegexes, w);
    h = extractValue(p, heightRegexes, h);
    const th = extractValue(p, thicknessRegexes, 0);
    if (th > 0) h = th;
  }

  let holeR: number | undefined;
  const holeDia = extractValue(p, holeSizeRegexes, 0);
  if (holeDia > 0) {
    holeR = holeDia / 2;
  } else if (p.includes("hole")) {
    holeR = Math.min(l, w) * 0.2;
  }

  return {
    shape: "box",
    name: p.includes("plate") ? "Mounting_Plate" : "Prismatic_Block",
    length: l,
    width: w,
    height: h,
    radius: Math.min(l, w) / 2,
    holeRadius: holeR,
    units: "mm",
  };
}
