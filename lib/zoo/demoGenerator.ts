import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { parseCadPrompt } from "./promptParser";
import { generateStepFile } from "./stepGenerator";

// Polyfill FileReader for Node.js environment if needed
if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class FileReader {
    result: ArrayBuffer | null = null;
    onloadend: (() => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;

    readAsArrayBuffer(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          if (this.onloadend) this.onloadend();
        })
        .catch((err) => {
          if (this.onerror) this.onerror(err);
        });
    }
  } as unknown as typeof globalThis.FileReader;
}

export interface GeneratedCAD {
  kcl: string;
  glbBase64: string;
  stepContent: string;
}

/**
 * Procedurally generates a CAD model, matching KCL code,
 * and ISO-10303-21 STEP solid with exact millimeter dimensions.
 */
export async function generateCadFromPrompt(
  prompt: string
): Promise<GeneratedCAD> {
  const params = parseCadPrompt(prompt);
  const scene = new THREE.Scene();

  // Engineering blue CAD material
  const material = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.35,
    metalness: 0.25,
  });

  let kcl = "";

  switch (params.shape) {
    // -------------------------------------------------------------------------
    // 1. LEGO BRICK
    // -------------------------------------------------------------------------
    case "lego": {
      const is2x2 = params.length < 20 || prompt.toLowerCase().includes("2x2");
      const cols = is2x2 ? 2 : 4;
      const rows = 2;
      const studR = params.radius; // 2.4 mm
      const studH = 1.8; // 1.8 mm

      const baseGeo = new THREE.BoxGeometry(
        params.length,
        params.height,
        params.width
      );
      const baseMesh = new THREE.Mesh(baseGeo, material);
      baseMesh.position.y = params.height / 2;
      scene.add(baseMesh);

      const studGeo = new THREE.CylinderGeometry(studR, studR, studH, 24);
      const startX = (params.length - (cols - 1) * 8.0) / 2;
      const startZ = (params.width - (rows - 1) * 8.0) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const stud = new THREE.Mesh(studGeo, material);
          stud.position.set(
            -params.length / 2 + startX + c * 8.0,
            params.height + studH / 2,
            -params.width / 2 + startZ + r * 8.0
          );
          scene.add(stud);
        }
      }

      kcl = `// Zoo KCL (KittyCAD Language)
// Prompt: ${prompt}

const length = ${params.length.toFixed(1)}
const width = ${params.width.toFixed(1)}
const height = ${params.height.toFixed(1)}
const studRadius = ${studR.toFixed(1)}
const studHeight = ${studH.toFixed(1)}

// Outer brick shell
const brick = startSketchOn('XY')
  |> startProfileAt([0, 0], %)
  |> line([length, 0], %)
  |> line([0, width], %)
  |> line([-length, 0], %)
  |> close(%)
  |> extrude(height, %)

// Top studs (${rows}x${cols} array, 8.0mm pitch)
for row in [0..${rows - 1}] {
  for col in [0..${cols - 1}] {
    startSketchOn(brick, 'top')
      |> circle([${startX.toFixed(1)} + col * 8.0, ${startZ.toFixed(1)} + row * 8.0], studRadius, %)
      |> extrude(studHeight, %)
  }
}`;
      break;
    }

    // -------------------------------------------------------------------------
    // 2. CYLINDER / SHAFT / ROD / PIN
    // -------------------------------------------------------------------------
    case "cylinder": {
      const cylGeo = new THREE.CylinderGeometry(
        params.radius,
        params.radius,
        params.height,
        48
      );
      const cylMesh = new THREE.Mesh(cylGeo, material);
      cylMesh.position.y = params.height / 2;
      scene.add(cylMesh);

      kcl = `// Zoo KCL (KittyCAD Language)
// Prompt: ${prompt}

const diameter = ${(params.radius * 2).toFixed(1)}
const radius = ${params.radius.toFixed(1)}
const height = ${params.height.toFixed(1)}

// Solid Cylinder Body
const cylinder = startSketchOn('XY')
  |> circle([0, 0], radius, %)
  |> extrude(height, %)`;
      break;
    }

    // -------------------------------------------------------------------------
    // 3. PIPE / HOLLOW CYLINDER / TUBE
    // -------------------------------------------------------------------------
    case "pipe": {
      const outerR = params.radius;
      const innerR = params.innerRadius ?? outerR * 0.75;
      const shape = new THREE.Shape();
      shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);

      const hole = new THREE.Path();
      hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      shape.holes.push(hole);

      const pipeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: params.height,
        bevelEnabled: false,
        curveSegments: 48,
      });
      pipeGeo.rotateX(-Math.PI / 2);
      const pipeMesh = new THREE.Mesh(pipeGeo, material);
      scene.add(pipeMesh);

      kcl = `// Zoo KCL (KittyCAD Language)
// Prompt: ${prompt}

const outerDiameter = ${(outerR * 2).toFixed(1)}
const innerDiameter = ${(innerR * 2).toFixed(1)}
const wallThickness = ${(outerR - innerR).toFixed(1)}
const length = ${params.height.toFixed(1)}

// Hollow Cylindrical Pipe
const pipe = startSketchOn('XY')
  |> circle([0, 0], outerDiameter / 2, %)
  |> hole(circle([0, 0], innerDiameter / 2, %), %)
  |> extrude(length, %)`;
      break;
    }

    // -------------------------------------------------------------------------
    // 4. MOUNTING FLANGE / CIRCULAR DISC
    // -------------------------------------------------------------------------
    case "flange": {
      const outerR = params.radius;
      const innerR = params.innerRadius ?? outerR * 0.35;
      const thickness = params.thickness ?? params.height;
      const holeCount = params.holeCount ?? 4;
      const holeR = params.holeRadius ?? Math.max(outerR * 0.08, 4.0);
      const boltCircleR = (outerR + innerR) / 2;

      const shape = new THREE.Shape();
      shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);

      const bore = new THREE.Path();
      bore.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      shape.holes.push(bore);

      for (let i = 0; i < holeCount; i++) {
        const angle = (i / holeCount) * Math.PI * 2;
        const hx = boltCircleR * Math.cos(angle);
        const hy = boltCircleR * Math.sin(angle);
        const boltHole = new THREE.Path();
        boltHole.absarc(hx, hy, holeR, 0, Math.PI * 2, true);
        shape.holes.push(boltHole);
      }

      const flangeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: thickness,
        bevelEnabled: false,
        curveSegments: 36,
      });
      flangeGeo.rotateX(-Math.PI / 2);
      const flangeMesh = new THREE.Mesh(flangeGeo, material);
      scene.add(flangeMesh);

      kcl = `// Zoo KCL (KittyCAD Language)
// Prompt: ${prompt}

const outerDiameter = ${(outerR * 2).toFixed(1)}
const boreDiameter = ${(innerR * 2).toFixed(1)}
const thickness = ${thickness.toFixed(1)}
const boltCircleDiameter = ${(boltCircleR * 2).toFixed(1)}
const boltHoleDiameter = ${(holeR * 2).toFixed(1)}
const numHoles = ${holeCount}

// Circular mounting flange with center bore
const flange = startSketchOn('XY')
  |> circle([0, 0], outerDiameter / 2, %)
  |> hole(circle([0, 0], boreDiameter / 2, %), %)
  |> extrude(thickness, %)

// ${holeCount} bolt holes on bolt circle
for i in [0..numHoles - 1] {
  const angle = i * (360.0 / numHoles)
  const x = (boltCircleDiameter / 2) * cos(angle)
  const y = (boltCircleDiameter / 2) * sin(angle)
  startSketchOn(flange, 'top')
    |> circle([x, y], boltHoleDiameter / 2, %)
    |> cut(thickness, %)
}`;
      break;
    }

    // -------------------------------------------------------------------------
    // 5. SPUR GEAR
    // -------------------------------------------------------------------------
    case "gear": {
      const numTeeth = params.teeth ?? 16;
      const pitchR = params.radius;
      const thickness = params.thickness ?? params.height;
      const boreR = params.innerRadius ?? pitchR * 0.25;
      const addendum = pitchR * 0.12;
      const dedendum = pitchR * 0.14;
      const outerR = pitchR + addendum;
      const rootR = pitchR - dedendum;

      const shape = new THREE.Shape();
      const totalPoints = numTeeth * 4;
      for (let i = 0; i < totalPoints; i++) {
        const toothIdx = Math.floor(i / 4);
        const step = i % 4;
        const baseAngle = (toothIdx / numTeeth) * Math.PI * 2;
        const toothSpan = (Math.PI * 2) / numTeeth;

        let r = rootR;
        let a = baseAngle;
        if (step === 0) {
          r = rootR;
          a = baseAngle;
        } else if (step === 1) {
          r = outerR;
          a = baseAngle + toothSpan * 0.25;
        } else if (step === 2) {
          r = outerR;
          a = baseAngle + toothSpan * 0.55;
        } else {
          r = rootR;
          a = baseAngle + toothSpan * 0.8;
        }

        const x = r * Math.cos(a);
        const y = r * Math.sin(a);
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();

      const bore = new THREE.Path();
      bore.absarc(0, 0, boreR, 0, Math.PI * 2, true);
      shape.holes.push(bore);

      const gearGeo = new THREE.ExtrudeGeometry(shape, {
        depth: thickness,
        bevelEnabled: false,
      });
      gearGeo.rotateX(-Math.PI / 2);
      const gearMesh = new THREE.Mesh(gearGeo, material);
      scene.add(gearMesh);

      kcl = `// Zoo KCL (KittyCAD Language)
// Prompt: ${prompt}

const numTeeth = ${numTeeth}
const pitchRadius = ${pitchR.toFixed(1)}
const thickness = ${thickness.toFixed(1)}
const boreRadius = ${boreR.toFixed(1)}

// Main gear body with central bore
const gearBody = startSketchOn('XY')
  |> circle([0, 0], pitchRadius, %)
  |> hole(circle([0, 0], boreRadius, %), %)
  |> extrude(thickness, %)

// Involute spur gear teeth pattern
for tooth in [0..numTeeth - 1] {
  const angle = (tooth * 360.0) / numTeeth
  startSketchOn('XY')
    |> toothProfile(pitchRadius, angle, %)
    |> extrude(thickness, %)
}`;
      break;
    }

    // -------------------------------------------------------------------------
    // 6. L-BRACKET
    // -------------------------------------------------------------------------
    case "bracket": {
      const l = params.length;
      const h = params.height;
      const w = params.width;
      const t = params.thickness ?? 6.0;

      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(l, 0);
      shape.lineTo(l, t);
      shape.lineTo(t, t);
      shape.lineTo(t, h);
      shape.lineTo(0, h);
      shape.closePath();

      const bracketGeo = new THREE.ExtrudeGeometry(shape, {
        depth: w,
        bevelEnabled: false,
      });
      const bracketMesh = new THREE.Mesh(bracketGeo, material);
      scene.add(bracketMesh);

      kcl = `// Zoo KCL (KittyCAD Language)
// Prompt: ${prompt}

const horizontalLength = ${l.toFixed(1)}
const verticalHeight = ${h.toFixed(1)}
const legWidth = ${w.toFixed(1)}
const wallThickness = ${t.toFixed(1)}

// L-Profile bracket sketch
const bracketProfile = startSketchOn('XY')
  |> startProfileAt([0, 0], %)
  |> line([horizontalLength, 0], %)
  |> line([0, wallThickness], %)
  |> line([-(horizontalLength - wallThickness), 0], %)
  |> line([0, verticalHeight - wallThickness], %)
  |> line([-wallThickness, 0], %)
  |> close(%)
  |> extrude(legWidth, %)`;
      break;
    }

    // -------------------------------------------------------------------------
    // 7. HEX BOLT
    // -------------------------------------------------------------------------
    case "bolt": {
      const shankR = params.radius;
      const shankLen = params.height;
      const headR = params.radius * 1.8;
      const headH = params.thickness ?? 7.0;

      const headGeo = new THREE.CylinderGeometry(headR, headR, headH, 6);
      const headMesh = new THREE.Mesh(headGeo, material);
      headMesh.position.y = headH / 2;
      scene.add(headMesh);

      const shankGeo = new THREE.CylinderGeometry(shankR, shankR, shankLen, 32);
      const shankMesh = new THREE.Mesh(shankGeo, material);
      shankMesh.position.y = -shankLen / 2;
      scene.add(shankMesh);

      kcl = `// Zoo KCL (KittyCAD Language)
// Prompt: ${prompt}

const headAcrossFlats = ${(headR * Math.sqrt(3)).toFixed(1)}
const headHeight = ${headH.toFixed(1)}
const shaftDiameter = ${(shankR * 2).toFixed(1)}
const shaftLength = ${shankLen.toFixed(1)}

// Hexagonal bolt head
const boltHead = startSketchOn('XY')
  |> polygon(6, headAcrossFlats / sqrt(3), [0, 0], %)
  |> extrude(headHeight, %)

// Threaded bolt shank
startSketchOn(boltHead, 'bottom')
  |> circle([0, 0], shaftDiameter / 2, %)
  |> extrude(shaftLength, %)`;
      break;
    }

    // -------------------------------------------------------------------------
    // 8. HEX NUT
    // -------------------------------------------------------------------------
    case "nut": {
      const boreR = params.innerRadius ?? params.radius * 0.5;
      const nutR = params.radius;
      const nutH = params.thickness ?? params.height;

      const shape = new THREE.Shape();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const x = nutR * Math.cos(a);
        const y = nutR * Math.sin(a);
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();

      const bore = new THREE.Path();
      bore.absarc(0, 0, boreR, 0, Math.PI * 2, true);
      shape.holes.push(bore);

      const nutGeo = new THREE.ExtrudeGeometry(shape, {
        depth: nutH,
        bevelEnabled: false,
      });
      nutGeo.rotateX(-Math.PI / 2);
      const nutMesh = new THREE.Mesh(nutGeo, material);
      scene.add(nutMesh);

      kcl = `// Zoo KCL (KittyCAD Language)
// Prompt: ${prompt}

const widthAcrossFlats = ${(nutR * Math.sqrt(3)).toFixed(1)}
const boreDiameter = ${(boreR * 2).toFixed(1)}
const thickness = ${nutH.toFixed(1)}

// Hex nut body with central bore
const nut = startSketchOn('XY')
  |> polygon(6, widthAcrossFlats / sqrt(3), [0, 0], %)
  |> hole(circle([0, 0], boreDiameter / 2, %), %)
  |> extrude(thickness, %)`;
      break;
    }

    // -------------------------------------------------------------------------
    // 9. BOX / CUBE / PRISMATIC BLOCK / PLATE
    // -------------------------------------------------------------------------
    case "box":
    default: {
      const boxGeo = new THREE.BoxGeometry(
        params.length,
        params.height,
        params.width
      );
      const boxMesh = new THREE.Mesh(boxGeo, material);
      boxMesh.position.y = params.height / 2;
      scene.add(boxMesh);

      kcl = `// Zoo KCL (KittyCAD Language)
// Prompt: ${prompt}

const length = ${params.length.toFixed(1)}
const width = ${params.width.toFixed(1)}
const height = ${params.height.toFixed(1)}

// Prismatic solid body
const part = startSketchOn('XY')
  |> startProfileAt([0, 0], %)
  |> line([length, 0], %)
  |> line([0, width], %)
  |> line([-length, 0], %)
  |> close(%)
  |> extrude(height, %)`;
      break;
    }
  }

  // Export scene to binary GLB
  const exporter = new GLTFExporter();
  const glbBuffer = await new Promise<Buffer>((resolve, reject) => {
    exporter.parse(
      scene,
      (result) => {
        resolve(Buffer.from(result as ArrayBuffer));
      },
      (error) => {
        reject(error);
      },
      { binary: true }
    );
  });

  // Generate ISO-10303-21 STEP Solid Model with exact millimeter dimensions
  let stepContent = "";

  // For complex multi-hole shapes (flange, gear, nut), attempt Zoo's /file/conversion/obj/step
  // using the exact 1:1 millimeter OBJ mesh if token is available
  if (["flange", "gear", "nut"].includes(params.shape)) {
    try {
      const { OBJExporter } = await import(
        "three/examples/jsm/exporters/OBJExporter.js"
      );
      const objExporter = new OBJExporter();
      const objText = objExporter.parse(scene);

      const token = process.env.ZOO_API_TOKEN;
      if (token) {
        const res = await fetch("https://api.zoo.dev/file/conversion/obj/step", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/octet-stream",
          },
          body: objText,
          signal: AbortSignal.timeout(7_500),
        });

        if (res.ok) {
          const conversionData = await res.json();
          const key = Object.keys(conversionData?.outputs ?? {}).find(
            (k) => k.endsWith(".step") || k.endsWith(".stp")
          );
          if (key && conversionData.outputs[key]) {
            stepContent = Buffer.from(
              conversionData.outputs[key],
              "base64"
            ).toString("utf-8");
          }
        }
      }
    } catch {
      // Zoo conversion timed out or network blocked; will fall back below
    }
  }

  // If Zoo conversion was skipped or failed, generate analytical B-Rep STEP solid
  if (!stepContent) {
    stepContent = generateStepFile(prompt, params, params.name);
  }

  return {
    kcl,
    glbBase64: glbBuffer.toString("base64"),
    stepContent,
  };
}
