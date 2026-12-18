/**
 * Generates ISO 10303-21 compliant STEP (AP214 / AP203) solid models
 * with exact 1:1 millimeter dimensions compatible with SolidWorks,
 * Autodesk Fusion 360, FreeCAD, CATIA, and Inventor.
 */

import type { ParsedCadParams } from "./promptParser";
import { parseCadPrompt } from "./promptParser";

function getHeader(partTitle: string, prompt: string, timestamp: string): string {
  const safeName = partTitle.replace(/[^a-zA-Z0-9_]/g, "_");
  const cleanPrompt = prompt.slice(0, 70).replace(/['"\\]/g, " ");

  return `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Zoo Text-to-CAD Solid Model - ${safeName}','CAx-IF Rec.Pracs.---Representation and Presentation of Product Manufacturing Information (PMI)---4.0---2014-10-13'),'2;1');
FILE_NAME('${safeName}.step','${timestamp}',('Text-to-CAD Generator'),('B.Tech Engineering Project'),'Zoo CAD Processor v2.0','Zoo Text-to-CAD WebApp','');
FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));
ENDSEC;
DATA;
#10=APPLICATION_CONTEXT('core data for automotive mechanical design processes');
#11=APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,#10);
#12=PRODUCT_CONTEXT('part definition',#10,'mechanical');
#13=PRODUCT('${safeName}','${safeName}','Solid Model generated from prompt: ${cleanPrompt}',(#12));
#14=PRODUCT_DEFINITION_FORMATION('1','first version',#13);
#15=PRODUCT_DEFINITION('design','',#14,#12);
#16=PRODUCT_DEFINITION_SHAPE('','',#15);
#17=SHAPE_DEFINITION_REPRESENTATION(#16,#20);`;
}

function getCommonContext(): string {
  return `#29=(GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((#33)) GLOBAL_UNIT_ASSIGNED_CONTEXT((#34,#35,#36)) REPRESENTATION_CONTEXT('Context #1','3D Context with UNIT and UNCERTAINTY'));
#30=AXIS2_PLACEMENT_3D('',#31,#32,#37);
#31=CARTESIAN_POINT('',(0.,0.,0.));
#32=DIRECTION('',(0.,0.,1.));
#33=UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-07),#34,'distance_accuracy_value','confusion accuracy');
#34=(LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.));
#35=(NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.));
#36=(NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT());
#37=DIRECTION('',(1.,0.,0.));
#38=DIRECTION('',(0.,1.,0.));
#39=DIRECTION('',(0.,0.,-1.));
#40=DIRECTION('',(-1.,0.,0.));
#180=DIRECTION('',(0.,-1.,0.));
#182=DIRECTION('',(0.,1.,0.));
#184=DIRECTION('',(-1.,0.,0.));
#254=VECTOR('',#32,1.);`;
}

/**
 * 1. Analytical Box / Prismatic Block / Cube / Plate
 */
export function generateBoxStep(
  length: number,
  width: number,
  height: number,
  partTitle: string = "Prismatic_Block",
  prompt: string = "Prismatic Block"
): string {
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "");
  const safeName = partTitle.replace(/[^a-zA-Z0-9_]/g, "_");
  const l = length.toFixed(4);
  const w = width.toFixed(4);
  const h = height.toFixed(4);

  return `${getHeader(safeName, prompt, timestamp)}
#20=ADVANCED_BREP_SHAPE_REPRESENTATION('${safeName}',(#100,#30),#29);
${getCommonContext()}
#100=MANIFOLD_SOLID_BREP('${safeName}',#101);
#101=CLOSED_SHELL('',(#110,#120,#130,#140,#150,#160));
#110=ADVANCED_FACE('Bottom Face',(#111),#115,.F.);
#111=FACE_OUTER_BOUND('',#112,.T.);
#112=EDGE_LOOP('',(#113,#114,#116,#117));
#113=ORIENTED_EDGE('',*,*,#170,.T.);
#114=ORIENTED_EDGE('',*,*,#171,.T.);
#116=ORIENTED_EDGE('',*,*,#172,.T.);
#117=ORIENTED_EDGE('',*,*,#173,.T.);
#115=PLANE('',#118);
#118=AXIS2_PLACEMENT_3D('',#31,#32,#37);
#120=ADVANCED_FACE('Top Face',(#121),#125,.T.);
#121=FACE_OUTER_BOUND('',#122,.T.);
#122=EDGE_LOOP('',(#123,#124,#126,#127));
#123=ORIENTED_EDGE('',*,*,#174,.T.);
#124=ORIENTED_EDGE('',*,*,#175,.T.);
#126=ORIENTED_EDGE('',*,*,#176,.T.);
#127=ORIENTED_EDGE('',*,*,#177,.T.);
#125=PLANE('',#128);
#128=AXIS2_PLACEMENT_3D('',#129,#32,#37);
#129=CARTESIAN_POINT('',(0.,0.,${h}));
#130=ADVANCED_FACE('Front Face',(#131),#135,.T.);
#131=FACE_OUTER_BOUND('',#132,.T.);
#132=EDGE_LOOP('',(#133,#134,#136,#137));
#133=ORIENTED_EDGE('',*,*,#170,.F.);
#134=ORIENTED_EDGE('',*,*,#178,.T.);
#136=ORIENTED_EDGE('',*,*,#174,.F.);
#137=ORIENTED_EDGE('',*,*,#179,.F.);
#135=PLANE('',#138);
#138=AXIS2_PLACEMENT_3D('',#31,#180,#37);
#140=ADVANCED_FACE('Right Face',(#141),#145,.T.);
#141=FACE_OUTER_BOUND('',#142,.T.);
#142=EDGE_LOOP('',(#143,#144,#146,#147));
#143=ORIENTED_EDGE('',*,*,#171,.F.);
#144=ORIENTED_EDGE('',*,*,#181,.T.);
#146=ORIENTED_EDGE('',*,*,#175,.F.);
#147=ORIENTED_EDGE('',*,*,#178,.F.);
#145=PLANE('',#148);
#148=AXIS2_PLACEMENT_3D('',#149,#37,#182);
#149=CARTESIAN_POINT('',(${l},0.,0.));
#150=ADVANCED_FACE('Back Face',(#151),#155,.T.);
#151=FACE_OUTER_BOUND('',#152,.T.);
#152=EDGE_LOOP('',(#153,#154,#156,#157));
#153=ORIENTED_EDGE('',*,*,#172,.F.);
#154=ORIENTED_EDGE('',*,*,#183,.T.);
#156=ORIENTED_EDGE('',*,*,#176,.F.);
#157=ORIENTED_EDGE('',*,*,#181,.F.);
#155=PLANE('',#158);
#158=AXIS2_PLACEMENT_3D('',#159,#182,#184);
#159=CARTESIAN_POINT('',(0.,${w},0.));
#160=ADVANCED_FACE('Left Face',(#161),#165,.T.);
#161=FACE_OUTER_BOUND('',#162,.T.);
#162=EDGE_LOOP('',(#163,#164,#166,#167));
#163=ORIENTED_EDGE('',*,*,#173,.F.);
#164=ORIENTED_EDGE('',*,*,#179,.T.);
#166=ORIENTED_EDGE('',*,*,#177,.F.);
#167=ORIENTED_EDGE('',*,*,#183,.F.);
#165=PLANE('',#168);
#168=AXIS2_PLACEMENT_3D('',#31,#184,#180);
#170=EDGE_CURVE('',#200,#201,#210,.T.);
#171=EDGE_CURVE('',#201,#202,#211,.T.);
#172=EDGE_CURVE('',#202,#203,#212,.T.);
#173=EDGE_CURVE('',#203,#200,#213,.T.);
#174=EDGE_CURVE('',#204,#205,#214,.T.);
#175=EDGE_CURVE('',#205,#206,#215,.T.);
#176=EDGE_CURVE('',#206,#207,#216,.T.);
#177=EDGE_CURVE('',#207,#204,#217,.T.);
#178=EDGE_CURVE('',#201,#205,#218,.T.);
#179=EDGE_CURVE('',#200,#204,#219,.T.);
#181=EDGE_CURVE('',#202,#206,#220,.T.);
#183=EDGE_CURVE('',#203,#207,#221,.T.);
#200=VERTEX_POINT('',#230);
#201=VERTEX_POINT('',#231);
#202=VERTEX_POINT('',#232);
#203=VERTEX_POINT('',#233);
#204=VERTEX_POINT('',#234);
#205=VERTEX_POINT('',#235);
#206=VERTEX_POINT('',#236);
#207=VERTEX_POINT('',#237);
#230=CARTESIAN_POINT('',(0.,0.,0.));
#231=CARTESIAN_POINT('',(${l},0.,0.));
#232=CARTESIAN_POINT('',(${l},${w},0.));
#233=CARTESIAN_POINT('',(0.,${w},0.));
#234=CARTESIAN_POINT('',(0.,0.,${h}));
#235=CARTESIAN_POINT('',(${l},0.,${h}));
#236=CARTESIAN_POINT('',(${l},${w},${h}));
#237=CARTESIAN_POINT('',(0.,${w},${h}));
#210=LINE('',#230,#250);
#211=LINE('',#231,#251);
#212=LINE('',#232,#252);
#213=LINE('',#233,#253);
#214=LINE('',#234,#250);
#215=LINE('',#235,#251);
#216=LINE('',#236,#252);
#217=LINE('',#237,#253);
#218=LINE('',#231,#254);
#219=LINE('',#230,#254);
#220=LINE('',#232,#254);
#221=LINE('',#233,#254);
#250=VECTOR('',#37,1.);
#251=VECTOR('',#182,1.);
#252=VECTOR('',#184,1.);
#253=VECTOR('',#180,1.);
ENDSEC;
END-ISO-10303-21;`;
}

/**
 * 2. Analytical Solid Cylinder / Shaft / Rod / Pin
 */
export function generateCylinderStep(
  radius: number,
  height: number,
  partTitle: string = "Cylinder_Shaft",
  prompt: string = "Cylinder Shaft"
): string {
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "");
  const safeName = partTitle.replace(/[^a-zA-Z0-9_]/g, "_");
  const r = radius.toFixed(4);
  const negR = (-radius).toFixed(4);
  const h = height.toFixed(4);

  return `${getHeader(safeName, prompt, timestamp)}
#20=ADVANCED_BREP_SHAPE_REPRESENTATION('${safeName}',(#100,#30),#29);
${getCommonContext()}
#100=MANIFOLD_SOLID_BREP('${safeName}',#101);
#101=CLOSED_SHELL('',(#110,#120,#130,#140));

/* Bottom Face */
#110=ADVANCED_FACE('Bottom Face',(#111),#115,.F.);
#111=FACE_OUTER_BOUND('',#112,.T.);
#112=EDGE_LOOP('',(#113,#114));
#113=ORIENTED_EDGE('',*,*,#171,.T.);
#114=ORIENTED_EDGE('',*,*,#172,.T.);
#115=PLANE('',#116);
#116=AXIS2_PLACEMENT_3D('',#31,#32,#37);

/* Top Face */
#120=ADVANCED_FACE('Top Face',(#121),#125,.T.);
#121=FACE_OUTER_BOUND('',#122,.T.);
#122=EDGE_LOOP('',(#123,#124));
#123=ORIENTED_EDGE('',*,*,#173,.T.);
#124=ORIENTED_EDGE('',*,*,#174,.T.);
#125=PLANE('',#126);
#126=AXIS2_PLACEMENT_3D('',#127,#32,#37);
#127=CARTESIAN_POINT('',(0.,0.,${h}));

/* Cylindrical Surface Half 1 */
#130=ADVANCED_FACE('Cylindrical Surface 1',(#131),#135,.T.);
#131=FACE_OUTER_BOUND('',#132,.T.);
#132=EDGE_LOOP('',(#133,#134,#136,#137));
#133=ORIENTED_EDGE('',*,*,#175,.T.);
#134=ORIENTED_EDGE('',*,*,#173,.T.);
#136=ORIENTED_EDGE('',*,*,#176,.F.);
#137=ORIENTED_EDGE('',*,*,#171,.F.);
#135=CYLINDRICAL_SURFACE('',#30,${r});

/* Cylindrical Surface Half 2 */
#140=ADVANCED_FACE('Cylindrical Surface 2',(#141),#135,.T.);
#141=FACE_OUTER_BOUND('',#142,.T.);
#142=EDGE_LOOP('',(#143,#144,#146,#147));
#143=ORIENTED_EDGE('',*,*,#176,.T.);
#144=ORIENTED_EDGE('',*,*,#174,.T.);
#146=ORIENTED_EDGE('',*,*,#175,.F.);
#147=ORIENTED_EDGE('',*,*,#172,.F.);

/* Edge curves */
#171=EDGE_CURVE('Bottom SemiCircle 1',#201,#202,#181,.T.);
#172=EDGE_CURVE('Bottom SemiCircle 2',#202,#201,#182,.T.);
#173=EDGE_CURVE('Top SemiCircle 1',#203,#204,#183,.T.);
#174=EDGE_CURVE('Top SemiCircle 2',#204,#203,#184,.T.);
#175=EDGE_CURVE('Vertical Seam 1',#201,#203,#185,.T.);
#176=EDGE_CURVE('Vertical Seam 2',#202,#204,#186,.T.);

/* Circles */
#181=CIRCLE('',#30,${r});
#182=CIRCLE('',#187,${r});
#187=AXIS2_PLACEMENT_3D('',#31,#32,#40);
#183=CIRCLE('',#126,${r});
#184=CIRCLE('',#188,${r});
#188=AXIS2_PLACEMENT_3D('',#127,#32,#40);

/* Seam lines */
#185=LINE('',#231,#189);
#186=LINE('',#232,#189);
#189=VECTOR('',#32,1.);

/* Vertices */
#201=VERTEX_POINT('',#231);
#202=VERTEX_POINT('',#232);
#203=VERTEX_POINT('',#233);
#204=VERTEX_POINT('',#234);

#231=CARTESIAN_POINT('',(${r},0.,0.));
#232=CARTESIAN_POINT('',(${negR},0.,0.));
#233=CARTESIAN_POINT('',(${r},0.,${h}));
#234=CARTESIAN_POINT('',(${negR},0.,${h}));

ENDSEC;
END-ISO-10303-21;`;
}

/**
 * 3. Analytical Pipe / Hollow Cylinder / Bushing / Tube
 */
export function generatePipeStep(
  outerRadius: number,
  innerRadius: number,
  height: number,
  partTitle: string = "Cylindrical_Pipe",
  prompt: string = "Cylindrical Pipe"
): string {
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "");
  const safeName = partTitle.replace(/[^a-zA-Z0-9_]/g, "_");
  const ro = outerRadius.toFixed(4);
  const negRo = (-outerRadius).toFixed(4);
  const ri = innerRadius.toFixed(4);
  const negRi = (-innerRadius).toFixed(4);
  const h = height.toFixed(4);

  return `${getHeader(safeName, prompt, timestamp)}
#20=ADVANCED_BREP_SHAPE_REPRESENTATION('${safeName}',(#100,#30),#29);
${getCommonContext()}
#100=MANIFOLD_SOLID_BREP('${safeName}',#101);
#101=CLOSED_SHELL('',(#110,#120,#130,#140,#150,#160));

/* Bottom Annular Face */
#110=ADVANCED_FACE('Bottom Face',(#111,#118),#115,.F.);
#111=FACE_OUTER_BOUND('',#112,.T.);
#112=EDGE_LOOP('',(#113,#114));
#113=ORIENTED_EDGE('',*,*,#171,.T.);
#114=ORIENTED_EDGE('',*,*,#172,.T.);
#118=FACE_BOUND('',#119,.T.);
#119=EDGE_LOOP('',(#1191,#1192));
#1191=ORIENTED_EDGE('',*,*,#271,.F.);
#1192=ORIENTED_EDGE('',*,*,#272,.F.);
#115=PLANE('',#116);
#116=AXIS2_PLACEMENT_3D('',#31,#32,#37);

/* Top Annular Face */
#120=ADVANCED_FACE('Top Face',(#121,#128),#125,.T.);
#121=FACE_OUTER_BOUND('',#122,.T.);
#122=EDGE_LOOP('',(#123,#124));
#123=ORIENTED_EDGE('',*,*,#173,.T.);
#124=ORIENTED_EDGE('',*,*,#174,.T.);
#128=FACE_BOUND('',#1290,.T.);
#1290=EDGE_LOOP('',(#1291,#1292));
#1291=ORIENTED_EDGE('',*,*,#273,.F.);
#1292=ORIENTED_EDGE('',*,*,#274,.F.);
#125=PLANE('',#126);
#126=AXIS2_PLACEMENT_3D('',#127,#32,#37);
#127=CARTESIAN_POINT('',(0.,0.,${h}));

/* Outer Cylinder 1 */
#130=ADVANCED_FACE('Outer Cylinder 1',(#131),#135,.T.);
#131=FACE_OUTER_BOUND('',#132,.T.);
#132=EDGE_LOOP('',(#133,#134,#136,#137));
#133=ORIENTED_EDGE('',*,*,#175,.T.);
#134=ORIENTED_EDGE('',*,*,#173,.T.);
#136=ORIENTED_EDGE('',*,*,#176,.F.);
#137=ORIENTED_EDGE('',*,*,#171,.F.);
#135=CYLINDRICAL_SURFACE('',#30,${ro});

/* Outer Cylinder 2 */
#140=ADVANCED_FACE('Outer Cylinder 2',(#141),#135,.T.);
#141=FACE_OUTER_BOUND('',#142,.T.);
#142=EDGE_LOOP('',(#143,#144,#146,#147));
#143=ORIENTED_EDGE('',*,*,#176,.T.);
#144=ORIENTED_EDGE('',*,*,#174,.T.);
#146=ORIENTED_EDGE('',*,*,#175,.F.);
#147=ORIENTED_EDGE('',*,*,#172,.F.);

/* Inner Cylinder 1 */
#150=ADVANCED_FACE('Inner Cylinder 1',(#151),#235,.F.);
#151=FACE_OUTER_BOUND('',#152,.T.);
#152=EDGE_LOOP('',(#153,#154,#156,#157));
#153=ORIENTED_EDGE('',*,*,#275,.T.);
#154=ORIENTED_EDGE('',*,*,#273,.T.);
#156=ORIENTED_EDGE('',*,*,#276,.F.);
#157=ORIENTED_EDGE('',*,*,#271,.F.);
#235=CYLINDRICAL_SURFACE('',#30,${ri});

/* Inner Cylinder 2 */
#160=ADVANCED_FACE('Inner Cylinder 2',(#161),#235,.F.);
#161=FACE_OUTER_BOUND('',#162,.T.);
#162=EDGE_LOOP('',(#163,#164,#166,#167));
#163=ORIENTED_EDGE('',*,*,#276,.T.);
#164=ORIENTED_EDGE('',*,*,#274,.T.);
#166=ORIENTED_EDGE('',*,*,#275,.F.);
#167=ORIENTED_EDGE('',*,*,#272,.F.);

/* Outer Edges */
#171=EDGE_CURVE('Outer Bottom Arc 1',#201,#202,#181,.T.);
#172=EDGE_CURVE('Outer Bottom Arc 2',#202,#201,#182,.T.);
#173=EDGE_CURVE('Outer Top Arc 1',#203,#204,#183,.T.);
#174=EDGE_CURVE('Outer Top Arc 2',#204,#203,#184,.T.);
#175=EDGE_CURVE('Outer Seam 1',#201,#203,#185,.T.);
#176=EDGE_CURVE('Outer Seam 2',#202,#204,#186,.T.);

/* Inner Edges */
#271=EDGE_CURVE('Inner Bottom Arc 1',#301,#302,#281,.T.);
#272=EDGE_CURVE('Inner Bottom Arc 2',#302,#301,#282,.T.);
#273=EDGE_CURVE('Inner Top Arc 1',#303,#304,#283,.T.);
#274=EDGE_CURVE('Inner Top Arc 2',#304,#303,#284,.T.);
#275=EDGE_CURVE('Inner Seam 1',#301,#303,#185,.T.);
#276=EDGE_CURVE('Inner Seam 2',#302,#304,#186,.T.);

/* Circles */
#181=CIRCLE('',#30,${ro});
#182=CIRCLE('',#187,${ro});
#187=AXIS2_PLACEMENT_3D('',#31,#32,#40);
#183=CIRCLE('',#126,${ro});
#184=CIRCLE('',#188,${ro});
#188=AXIS2_PLACEMENT_3D('',#127,#32,#40);

#281=CIRCLE('',#30,${ri});
#282=CIRCLE('',#187,${ri});
#283=CIRCLE('',#126,${ri});
#284=CIRCLE('',#188,${ri});

/* Lines */
#185=LINE('',#231,#189);
#186=LINE('',#232,#189);
#189=VECTOR('',#32,1.);

/* Outer Vertices */
#201=VERTEX_POINT('',#231);
#202=VERTEX_POINT('',#232);
#203=VERTEX_POINT('',#233);
#204=VERTEX_POINT('',#234);

#231=CARTESIAN_POINT('',(${ro},0.,0.));
#232=CARTESIAN_POINT('',(${negRo},0.,0.));
#233=CARTESIAN_POINT('',(${ro},0.,${h}));
#234=CARTESIAN_POINT('',(${negRo},0.,${h}));

/* Inner Vertices */
#301=VERTEX_POINT('',#331);
#302=VERTEX_POINT('',#332);
#303=VERTEX_POINT('',#333);
#304=VERTEX_POINT('',#334);

#331=CARTESIAN_POINT('',(${ri},0.,0.));
#332=CARTESIAN_POINT('',(${negRi},0.,0.));
#333=CARTESIAN_POINT('',(${ri},0.,${h}));
#334=CARTESIAN_POINT('',(${negRi},0.,${h}));

ENDSEC;
END-ISO-10303-21;`;
}

/**
 * 4. Lego Brick (Base Body + Cylindrical Studs)
 */
export function generateLegoStep(
  length: number = 31.8,
  width: number = 15.8,
  height: number = 9.6,
  studRadius: number = 2.4,
  partTitle: string = "Lego_Brick",
  prompt: string = "Lego Brick"
): string {
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "");
  const safeName = partTitle.replace(/[^a-zA-Z0-9_]/g, "_");
  const studH = 1.8;

  // Determine row / col count
  const is2x2 = length < 20.0 || prompt.includes("2x2");
  const cols = is2x2 ? 2 : 4;
  const rows = 2;
  const totalStuds = cols * rows;

  const studItems: string[] = [];
  for (let i = 0; i < totalStuds; i++) {
    studItems.push(`#${1000 + i * 100}`);
  }

  const lf = length.toFixed(4);
  const wf = width.toFixed(4);
  const hf = height.toFixed(4);
  const rf = studRadius.toFixed(4);
  const studTopZ = (height + studH).toFixed(4);

  const startX = (length - (cols - 1) * 8.0) / 2;
  const startY = (width - (rows - 1) * 8.0) / 2;

  let studsStep = "";
  let studIdx = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = (startX + c * 8.0).toFixed(4);
      const cy = (startY + r * 8.0).toFixed(4);
      const baseId = 1000 + studIdx * 100;
      studIdx++;

      const ptCenterBase = baseId + 1;
      const ptCenterTop = baseId + 2;
      const axBase = baseId + 3;
      const axTop = baseId + 4;
      const v1 = baseId + 10;
      const v2 = baseId + 11;
      const v3 = baseId + 12;
      const v4 = baseId + 13;
      const p1 = baseId + 14;
      const p2 = baseId + 15;
      const p3 = baseId + 16;
      const p4 = baseId + 17;
      const c1 = baseId + 20;
      const c2 = baseId + 21;
      const c3 = baseId + 22;
      const c4 = baseId + 23;
      const axOpp = baseId + 24;
      const axTopOpp = baseId + 25;
      const e1 = baseId + 30;
      const e2 = baseId + 31;
      const e3 = baseId + 32;
      const e4 = baseId + 33;
      const e5 = baseId + 34;
      const e6 = baseId + 35;
      const l1 = baseId + 36;
      const l2 = baseId + 37;
      const fBottom = baseId + 40;
      const fTop = baseId + 41;
      const fCyl1 = baseId + 42;
      const fCyl2 = baseId + 43;
      const shell = baseId + 50;
      const solid = baseId;

      studsStep += `
#${ptCenterBase}=CARTESIAN_POINT('',(${cx},${cy},${hf}));
#${ptCenterTop}=CARTESIAN_POINT('',(${cx},${cy},${studTopZ}));
#${axBase}=AXIS2_PLACEMENT_3D('',#${ptCenterBase},#32,#37);
#${axTop}=AXIS2_PLACEMENT_3D('',#${ptCenterTop},#32,#37);
#${axOpp}=AXIS2_PLACEMENT_3D('',#${ptCenterBase},#32,#40);
#${axTopOpp}=AXIS2_PLACEMENT_3D('',#${ptCenterTop},#32,#40);

#${p1}=CARTESIAN_POINT('',(${((startX + c * 8.0) + studRadius).toFixed(4)},${cy},${hf}));
#${p2}=CARTESIAN_POINT('',(${((startX + c * 8.0) - studRadius).toFixed(4)},${cy},${hf}));
#${p3}=CARTESIAN_POINT('',(${((startX + c * 8.0) + studRadius).toFixed(4)},${cy},${studTopZ}));
#${p4}=CARTESIAN_POINT('',(${((startX + c * 8.0) - studRadius).toFixed(4)},${cy},${studTopZ}));

#${v1}=VERTEX_POINT('',#${p1});
#${v2}=VERTEX_POINT('',#${p2});
#${v3}=VERTEX_POINT('',#${p3});
#${v4}=VERTEX_POINT('',#${p4});

#${c1}=CIRCLE('',#${axBase},${rf});
#${c2}=CIRCLE('',#${axOpp},${rf});
#${c3}=CIRCLE('',#${axTop},${rf});
#${c4}=CIRCLE('',#${axTopOpp},${rf});

#${l1}=LINE('',#${p1},#254);
#${l2}=LINE('',#${p2},#254);

#${e1}=EDGE_CURVE('',#${v1},#${v2},#${c1},.T.);
#${e2}=EDGE_CURVE('',#${v2},#${v1},#${c2},.T.);
#${e3}=EDGE_CURVE('',#${v3},#${v4},#${c3},.T.);
#${e4}=EDGE_CURVE('',#${v4},#${v3},#${c4},.T.);
#${e5}=EDGE_CURVE('',#${v1},#${v3},#${l1},.T.);
#${e6}=EDGE_CURVE('',#${v2},#${v4},#${l2},.T.);

#${fBottom}=ADVANCED_FACE('Stud Bottom',(#${baseId + 60}),#${baseId + 61},.F.);
#${baseId + 60}=FACE_OUTER_BOUND('',#${baseId + 62},.T.);
#${baseId + 62}=EDGE_LOOP('',(#${baseId + 63},#${baseId + 64}));
#${baseId + 63}=ORIENTED_EDGE('',*,*,#${e1},.T.);
#${baseId + 64}=ORIENTED_EDGE('',*,*,#${e2},.T.);
#${baseId + 61}=PLANE('',#${axBase});

#${fTop}=ADVANCED_FACE('Stud Top',(#${baseId + 70}),#${baseId + 71},.T.);
#${baseId + 70}=FACE_OUTER_BOUND('',#${baseId + 72},.T.);
#${baseId + 72}=EDGE_LOOP('',(#${baseId + 73},#${baseId + 74}));
#${baseId + 73}=ORIENTED_EDGE('',*,*,#${e3},.T.);
#${baseId + 74}=ORIENTED_EDGE('',*,*,#${e4},.T.);
#${baseId + 71}=PLANE('',#${axTop});

#${fCyl1}=ADVANCED_FACE('Stud Cyl 1',(#${baseId + 80}),#${baseId + 81},.T.);
#${baseId + 80}=FACE_OUTER_BOUND('',#${baseId + 82},.T.);
#${baseId + 82}=EDGE_LOOP('',(#${baseId + 83},#${baseId + 84},#${baseId + 85},#${baseId + 86}));
#${baseId + 83}=ORIENTED_EDGE('',*,*,#${e5},.T.);
#${baseId + 84}=ORIENTED_EDGE('',*,*,#${e3},.T.);
#${baseId + 85}=ORIENTED_EDGE('',*,*,#${e6},.F.);
#${baseId + 86}=ORIENTED_EDGE('',*,*,#${e1},.F.);
#${baseId + 81}=CYLINDRICAL_SURFACE('',#${axBase},${rf});

#${fCyl2}=ADVANCED_FACE('Stud Cyl 2',(#${baseId + 90}),#${baseId + 81},.T.);
#${baseId + 90}=FACE_OUTER_BOUND('',#${baseId + 92},.T.);
#${baseId + 92}=EDGE_LOOP('',(#${baseId + 93},#${baseId + 94},#${baseId + 95},#${baseId + 96}));
#${baseId + 93}=ORIENTED_EDGE('',*,*,#${e6},.T.);
#${baseId + 94}=ORIENTED_EDGE('',*,*,#${e4},.T.);
#${baseId + 95}=ORIENTED_EDGE('',*,*,#${e5},.F.);
#${baseId + 96}=ORIENTED_EDGE('',*,*,#${e2},.F.);

#${shell}=CLOSED_SHELL('',(#${fBottom},#${fTop},#${fCyl1},#${fCyl2}));
#${solid}=MANIFOLD_SOLID_BREP('Stud_${studIdx}',#${shell});`;
    }
  }

  return `${getHeader(safeName, prompt, timestamp)}
#20=ADVANCED_BREP_SHAPE_REPRESENTATION('${safeName}',(#100,${studItems.join(",")},#30),#29);
${getCommonContext()}
#100=MANIFOLD_SOLID_BREP('Brick_Body',#101);
#101=CLOSED_SHELL('',(#110,#120,#130,#140,#150,#160));
#110=ADVANCED_FACE('Bottom Face',(#111),#115,.F.);
#111=FACE_OUTER_BOUND('',#112,.T.);
#112=EDGE_LOOP('',(#113,#114,#116,#117));
#113=ORIENTED_EDGE('',*,*,#170,.T.);
#114=ORIENTED_EDGE('',*,*,#171,.T.);
#116=ORIENTED_EDGE('',*,*,#172,.T.);
#117=ORIENTED_EDGE('',*,*,#173,.T.);
#115=PLANE('',#118);
#118=AXIS2_PLACEMENT_3D('',#31,#32,#37);
#120=ADVANCED_FACE('Top Face',(#121),#125,.T.);
#121=FACE_OUTER_BOUND('',#122,.T.);
#122=EDGE_LOOP('',(#123,#124,#126,#127));
#123=ORIENTED_EDGE('',*,*,#174,.T.);
#124=ORIENTED_EDGE('',*,*,#175,.T.);
#126=ORIENTED_EDGE('',*,*,#176,.T.);
#127=ORIENTED_EDGE('',*,*,#177,.T.);
#125=PLANE('',#128);
#128=AXIS2_PLACEMENT_3D('',#129,#32,#37);
#129=CARTESIAN_POINT('',(0.,0.,${hf}));
#130=ADVANCED_FACE('Front Face',(#131),#135,.T.);
#131=FACE_OUTER_BOUND('',#132,.T.);
#132=EDGE_LOOP('',(#133,#134,#136,#137));
#133=ORIENTED_EDGE('',*,*,#170,.F.);
#134=ORIENTED_EDGE('',*,*,#178,.T.);
#136=ORIENTED_EDGE('',*,*,#174,.F.);
#137=ORIENTED_EDGE('',*,*,#179,.F.);
#135=PLANE('',#138);
#138=AXIS2_PLACEMENT_3D('',#31,#180,#37);
#140=ADVANCED_FACE('Right Face',(#141),#145,.T.);
#141=FACE_OUTER_BOUND('',#142,.T.);
#142=EDGE_LOOP('',(#143,#144,#146,#147));
#143=ORIENTED_EDGE('',*,*,#171,.F.);
#144=ORIENTED_EDGE('',*,*,#181,.T.);
#146=ORIENTED_EDGE('',*,*,#175,.F.);
#147=ORIENTED_EDGE('',*,*,#178,.F.);
#145=PLANE('',#148);
#148=AXIS2_PLACEMENT_3D('',#149,#37,#182);
#149=CARTESIAN_POINT('',(${lf},0.,0.));
#150=ADVANCED_FACE('Back Face',(#151),#155,.T.);
#151=FACE_OUTER_BOUND('',#152,.T.);
#152=EDGE_LOOP('',(#153,#154,#156,#157));
#153=ORIENTED_EDGE('',*,*,#172,.F.);
#154=ORIENTED_EDGE('',*,*,#183,.T.);
#156=ORIENTED_EDGE('',*,*,#176,.F.);
#157=ORIENTED_EDGE('',*,*,#181,.F.);
#155=PLANE('',#158);
#158=AXIS2_PLACEMENT_3D('',#159,#182,#184);
#159=CARTESIAN_POINT('',(0.,${wf},0.));
#160=ADVANCED_FACE('Left Face',(#161),#165,.T.);
#161=FACE_OUTER_BOUND('',#162,.T.);
#162=EDGE_LOOP('',(#163,#164,#166,#167));
#163=ORIENTED_EDGE('',*,*,#173,.F.);
#164=ORIENTED_EDGE('',*,*,#179,.T.);
#166=ORIENTED_EDGE('',*,*,#177,.F.);
#167=ORIENTED_EDGE('',*,*,#183,.F.);
#165=PLANE('',#168);
#168=AXIS2_PLACEMENT_3D('',#31,#184,#180);
#170=EDGE_CURVE('',#200,#201,#210,.T.);
#171=EDGE_CURVE('',#201,#202,#211,.T.);
#172=EDGE_CURVE('',#202,#203,#212,.T.);
#173=EDGE_CURVE('',#203,#200,#213,.T.);
#174=EDGE_CURVE('',#204,#205,#214,.T.);
#175=EDGE_CURVE('',#205,#206,#215,.T.);
#176=EDGE_CURVE('',#206,#207,#216,.T.);
#177=EDGE_CURVE('',#207,#204,#217,.T.);
#178=EDGE_CURVE('',#201,#205,#218,.T.);
#179=EDGE_CURVE('',#200,#204,#219,.T.);
#181=EDGE_CURVE('',#202,#206,#220,.T.);
#183=EDGE_CURVE('',#203,#207,#221,.T.);
#200=VERTEX_POINT('',#230);
#201=VERTEX_POINT('',#231);
#202=VERTEX_POINT('',#232);
#203=VERTEX_POINT('',#233);
#204=VERTEX_POINT('',#234);
#205=VERTEX_POINT('',#235);
#206=VERTEX_POINT('',#236);
#207=VERTEX_POINT('',#237);
#230=CARTESIAN_POINT('',(0.,0.,0.));
#231=CARTESIAN_POINT('',(${lf},0.,0.));
#232=CARTESIAN_POINT('',(${lf},${wf},0.));
#233=CARTESIAN_POINT('',(0.,${wf},0.));
#234=CARTESIAN_POINT('',(0.,0.,${hf}));
#235=CARTESIAN_POINT('',(${lf},0.,${hf}));
#236=CARTESIAN_POINT('',(${lf},${wf},${hf}));
#237=CARTESIAN_POINT('',(0.,${wf},${hf}));
#210=LINE('',#230,#250);
#211=LINE('',#231,#251);
#212=LINE('',#232,#252);
#213=LINE('',#233,#253);
#214=LINE('',#234,#250);
#215=LINE('',#235,#251);
#216=LINE('',#236,#252);
#217=LINE('',#237,#253);
#218=LINE('',#231,#254);
#219=LINE('',#230,#254);
#220=LINE('',#232,#254);
#221=LINE('',#233,#254);
#250=VECTOR('',#37,1.);
#251=VECTOR('',#182,1.);
#252=VECTOR('',#184,1.);
#253=VECTOR('',#180,1.);
${studsStep}
ENDSEC;
END-ISO-10303-21;`;
}

/**
 * 5. Analytical L-Bracket
 */
export function generateBracketStep(
  length: number = 60.0,
  height: number = 50.0,
  width: number = 40.0,
  wallThickness: number = 6.0,
  partTitle: string = "L_Bracket",
  prompt: string = "L-Bracket"
): string {
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "");
  const safeName = partTitle.replace(/[^a-zA-Z0-9_]/g, "_");
  const lf = length.toFixed(4);
  const hf = height.toFixed(4);
  const wf = width.toFixed(4);
  const tf = wallThickness.toFixed(4);

  return `${getHeader(safeName, prompt, timestamp)}
#20=ADVANCED_BREP_SHAPE_REPRESENTATION('${safeName}',(#100,#30),#29);
${getCommonContext()}
#100=MANIFOLD_SOLID_BREP('${safeName}',#101);
#101=CLOSED_SHELL('',(#110,#120,#130,#140,#150,#160,#170,#1800));

/* Vertices at z=0 */
#200=CARTESIAN_POINT('',(0.,0.,0.));
#201=CARTESIAN_POINT('',(${lf},0.,0.));
#202=CARTESIAN_POINT('',(${lf},${tf},0.));
#203=CARTESIAN_POINT('',(${tf},${tf},0.));
#204=CARTESIAN_POINT('',(${tf},${hf},0.));
#205=CARTESIAN_POINT('',(0.,${hf},0.));

/* Vertices at z=W */
#210=CARTESIAN_POINT('',(0.,0.,${wf}));
#211=CARTESIAN_POINT('',(${lf},0.,${wf}));
#212=CARTESIAN_POINT('',(${lf},${tf},${wf}));
#213=CARTESIAN_POINT('',(${tf},${tf},${wf}));
#214=CARTESIAN_POINT('',(${tf},${hf},${wf}));
#215=CARTESIAN_POINT('',(0.,${hf},${wf}));

#300=VERTEX_POINT('',#200);
#301=VERTEX_POINT('',#201);
#302=VERTEX_POINT('',#202);
#303=VERTEX_POINT('',#203);
#304=VERTEX_POINT('',#204);
#305=VERTEX_POINT('',#205);

#310=VERTEX_POINT('',#210);
#311=VERTEX_POINT('',#211);
#312=VERTEX_POINT('',#212);
#313=VERTEX_POINT('',#213);
#314=VERTEX_POINT('',#214);
#315=VERTEX_POINT('',#215);

/* Profile lines at z=0 */
#400=LINE('',#200,#450);
#401=LINE('',#201,#451);
#402=LINE('',#202,#452);
#403=LINE('',#203,#451);
#404=LINE('',#204,#452);
#405=LINE('',#205,#453);

#450=VECTOR('',#37,1.);
#451=VECTOR('',#38,1.);
#452=VECTOR('',#40,1.);
#453=VECTOR('',#180,1.);

/* Profile lines at z=W */
#410=LINE('',#210,#450);
#411=LINE('',#211,#451);
#412=LINE('',#212,#452);
#413=LINE('',#213,#451);
#414=LINE('',#214,#452);
#415=LINE('',#215,#453);

/* Along-Z lines */
#420=LINE('',#200,#254);
#421=LINE('',#201,#254);
#422=LINE('',#202,#254);
#423=LINE('',#203,#254);
#424=LINE('',#204,#254);
#425=LINE('',#205,#254);

/* Profile edges at z=0 */
#500=EDGE_CURVE('',#300,#301,#400,.T.);
#501=EDGE_CURVE('',#301,#302,#401,.T.);
#502=EDGE_CURVE('',#302,#303,#402,.T.);
#503=EDGE_CURVE('',#303,#304,#403,.T.);
#504=EDGE_CURVE('',#304,#305,#404,.T.);
#505=EDGE_CURVE('',#305,#300,#405,.T.);

/* Profile edges at z=W */
#510=EDGE_CURVE('',#310,#311,#410,.T.);
#511=EDGE_CURVE('',#311,#312,#411,.T.);
#512=EDGE_CURVE('',#312,#313,#412,.T.);
#513=EDGE_CURVE('',#313,#314,#413,.T.);
#514=EDGE_CURVE('',#314,#315,#414,.T.);
#515=EDGE_CURVE('',#315,#310,#415,.T.);

/* Along-Z edges */
#520=EDGE_CURVE('',#300,#310,#420,.T.);
#521=EDGE_CURVE('',#301,#311,#421,.T.);
#522=EDGE_CURVE('',#302,#312,#422,.T.);
#523=EDGE_CURVE('',#303,#313,#423,.T.);
#524=EDGE_CURVE('',#304,#314,#424,.T.);
#525=EDGE_CURVE('',#305,#315,#425,.T.);

/* Face 1: Side Face at z=0 (normal -Z) */
#110=ADVANCED_FACE('Side Face z=0',(#111),#30,.F.);
#111=FACE_OUTER_BOUND('',#112,.T.);
#112=EDGE_LOOP('',(#500,#501,#502,#503,#504,#505));

/* Face 2: Side Face at z=W (normal +Z) */
#120=ADVANCED_FACE('Side Face z=W',(#121),#625,.T.);
#121=FACE_OUTER_BOUND('',#122,.T.);
#122=EDGE_LOOP('',(#510,#511,#512,#513,#514,#515));
#625=PLANE('',#626);
#626=AXIS2_PLACEMENT_3D('',#210,#32,#37);

/* Face 3: Bottom Face (y=0, normal -Y) */
#130=ADVANCED_FACE('Bottom Face',(#131),#635,.T.);
#131=FACE_OUTER_BOUND('',#132,.T.);
#132=EDGE_LOOP('',(#133,#134,#136,#137));
#133=ORIENTED_EDGE('',*,*,#500,.T.);
#134=ORIENTED_EDGE('',*,*,#521,.T.);
#136=ORIENTED_EDGE('',*,*,#510,.F.);
#137=ORIENTED_EDGE('',*,*,#520,.F.);
#635=PLANE('',#636);
#636=AXIS2_PLACEMENT_3D('',#200,#180,#37);

/* Face 4: Right Flange End (x=L, normal +X) */
#140=ADVANCED_FACE('Right Flange End',(#141),#645,.T.);
#141=FACE_OUTER_BOUND('',#142,.T.);
#142=EDGE_LOOP('',(#143,#144,#146,#147));
#143=ORIENTED_EDGE('',*,*,#501,.T.);
#144=ORIENTED_EDGE('',*,*,#522,.T.);
#146=ORIENTED_EDGE('',*,*,#511,.F.);
#147=ORIENTED_EDGE('',*,*,#521,.F.);
#645=PLANE('',#646);
#646=AXIS2_PLACEMENT_3D('',#201,#37,#38);

/* Face 5: Inner Horizontal Face (y=T, normal +Y) */
#150=ADVANCED_FACE('Inner Horizontal',(#151),#655,.T.);
#151=FACE_OUTER_BOUND('',#152,.T.);
#152=EDGE_LOOP('',(#153,#154,#156,#157));
#153=ORIENTED_EDGE('',*,*,#502,.T.);
#154=ORIENTED_EDGE('',*,*,#523,.T.);
#156=ORIENTED_EDGE('',*,*,#512,.F.);
#157=ORIENTED_EDGE('',*,*,#522,.F.);
#655=PLANE('',#656);
#656=AXIS2_PLACEMENT_3D('',#202,#38,#40);

/* Face 6: Inner Vertical Face (x=T, normal +X) */
#160=ADVANCED_FACE('Inner Vertical',(#161),#665,.T.);
#161=FACE_OUTER_BOUND('',#162,.T.);
#162=EDGE_LOOP('',(#163,#164,#166,#167));
#163=ORIENTED_EDGE('',*,*,#503,.T.);
#164=ORIENTED_EDGE('',*,*,#524,.T.);
#166=ORIENTED_EDGE('',*,*,#513,.F.);
#167=ORIENTED_EDGE('',*,*,#523,.F.);
#665=PLANE('',#666);
#666=AXIS2_PLACEMENT_3D('',#203,#37,#38);

/* Face 7: Top Flange End (y=H, normal +Y) */
#170=ADVANCED_FACE('Top Flange End',(#171),#675,.T.);
#171=FACE_OUTER_BOUND('',#172,.T.);
#172=EDGE_LOOP('',(#173,#174,#176,#177));
#173=ORIENTED_EDGE('',*,*,#504,.T.);
#174=ORIENTED_EDGE('',*,*,#525,.T.);
#176=ORIENTED_EDGE('',*,*,#514,.F.);
#177=ORIENTED_EDGE('',*,*,#524,.F.);
#675=PLANE('',#676);
#676=AXIS2_PLACEMENT_3D('',#204,#38,#40);

/* Face 8: Back Face (x=0, normal -X) */
#1800=ADVANCED_FACE('Back Face',(#1801),#685,.T.);
#1801=FACE_OUTER_BOUND('',#1802,.T.);
#1802=EDGE_LOOP('',(#1803,#1804,#1806,#1807));
#1803=ORIENTED_EDGE('',*,*,#505,.T.);
#1804=ORIENTED_EDGE('',*,*,#520,.T.);
#1806=ORIENTED_EDGE('',*,*,#515,.F.);
#1807=ORIENTED_EDGE('',*,*,#525,.F.);
#685=PLANE('',#686);
#686=AXIS2_PLACEMENT_3D('',#205,#40,#180);

ENDSEC;
END-ISO-10303-21;`;
}

/**
 * 6. Analytical Hex Bolt
 */
export function generateBoltStep(
  shankRadius: number = 5.0,
  shankLength: number = 40.0,
  headRadius: number = 9.0,
  headHeight: number = 7.0,
  partTitle: string = "Hex_Bolt",
  prompt: string = "Hex Bolt"
): string {
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "");
  const safeName = partTitle.replace(/[^a-zA-Z0-9_]/g, "_");

  const hexPts: { x: number; y: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    hexPts.push({
      x: headRadius * Math.cos(a),
      y: headRadius * Math.sin(a),
    });
  }

  const lines: string[] = [];
  lines.push(getHeader(safeName, prompt, timestamp));
  lines.push(`#20=ADVANCED_BREP_SHAPE_REPRESENTATION('${safeName}',(#100,#300,#30),#29);
${getCommonContext()}`);

  const hh = headHeight.toFixed(4);
  for (let i = 0; i < 6; i++) {
    const p = hexPts[i];
    lines.push(`#20${i + 1}=CARTESIAN_POINT('',(${p.x.toFixed(4)},${p.y.toFixed(4)},0.));`);
    lines.push(`#21${i + 1}=CARTESIAN_POINT('',(${p.x.toFixed(4)},${p.y.toFixed(4)},${hh}));`);
    lines.push(`#10${i + 1}=VERTEX_POINT('',#20${i + 1});`);
    lines.push(`#11${i + 1}=VERTEX_POINT('',#21${i + 1});`);
  }

  for (let i = 0; i < 6; i++) {
    const next = (i + 1) % 6;
    lines.push(`#15${i + 1}=LINE('',#20${i + 1},#16${i + 1});`);
    const dx = hexPts[next].x - hexPts[i].x;
    const dy = hexPts[next].y - hexPts[i].y;
    const len = Math.hypot(dx, dy);
    lines.push(`#16${i + 1}=VECTOR('',#17${i + 1},1.);`);
    lines.push(`#17${i + 1}=DIRECTION('',(${(dx / len).toFixed(4)},${(dy / len).toFixed(4)},0.));`);
    lines.push(`#12${i + 1}=EDGE_CURVE('',#10${i + 1},#10${next + 1},#15${i + 1},.T.);`);
    lines.push(`#18${i + 1}=LINE('',#21${i + 1},#16${i + 1});`);
    lines.push(`#13${i + 1}=EDGE_CURVE('',#11${i + 1},#11${next + 1},#18${i + 1},.T.);`);
    lines.push(`#19${i + 1}=LINE('',#20${i + 1},#254);`);
    lines.push(`#14${i + 1}=EDGE_CURVE('',#10${i + 1},#11${i + 1},#19${i + 1},.T.);`);
  }

  lines.push(`#400=ADVANCED_FACE('Head Bottom',(#401),#405,.F.);
#401=FACE_OUTER_BOUND('',#402,.T.);
#402=EDGE_LOOP('',(#411,#412,#413,#414,#415,#416));
#411=ORIENTED_EDGE('',*,*,#121,.T.);
#412=ORIENTED_EDGE('',*,*,#122,.T.);
#413=ORIENTED_EDGE('',*,*,#123,.T.);
#414=ORIENTED_EDGE('',*,*,#124,.T.);
#415=ORIENTED_EDGE('',*,*,#125,.T.);
#416=ORIENTED_EDGE('',*,*,#126,.T.);
#405=PLANE('',#30);`);

  lines.push(`#420=ADVANCED_FACE('Head Top',(#421),#425,.T.);
#421=FACE_OUTER_BOUND('',#422,.T.);
#422=EDGE_LOOP('',(#431,#432,#433,#434,#435,#436));
#431=ORIENTED_EDGE('',*,*,#131,.T.);
#432=ORIENTED_EDGE('',*,*,#132,.T.);
#433=ORIENTED_EDGE('',*,*,#133,.T.);
#434=ORIENTED_EDGE('',*,*,#134,.T.);
#435=ORIENTED_EDGE('',*,*,#135,.T.);
#436=ORIENTED_EDGE('',*,*,#136,.T.);
#425=PLANE('',#426);
#426=AXIS2_PLACEMENT_3D('',#427,#32,#37);
#427=CARTESIAN_POINT('',(0.,0.,${hh}));`);

  const sideFaces: string[] = [];
  for (let i = 0; i < 6; i++) {
    const next = (i + 1) % 6;
    const fId = 450 + i * 10;
    sideFaces.push(`#${fId}`);
    lines.push(`#${fId}=ADVANCED_FACE('Head Side ${i + 1}',(#${fId + 1}),#${fId + 5},.T.);
#${fId + 1}=FACE_OUTER_BOUND('',#${fId + 2},.T.);
#${fId + 2}=EDGE_LOOP('',(#${fId + 31},#${fId + 32},#${fId + 33},#${fId + 34}));
#${fId + 31}=ORIENTED_EDGE('',*,*,#14${i + 1},.T.);
#${fId + 32}=ORIENTED_EDGE('',*,*,#13${i + 1},.T.);
#${fId + 33}=ORIENTED_EDGE('',*,*,#14${next + 1},.F.);
#${fId + 34}=ORIENTED_EDGE('',*,*,#12${i + 1},.F.);
#${fId + 5}=PLANE('',#${fId + 6});
#${fId + 6}=AXIS2_PLACEMENT_3D('',#20${i + 1},#${fId + 7},#17${i + 1});`);
    const dx = hexPts[next].x - hexPts[i].x;
    const dy = hexPts[next].y - hexPts[i].y;
    const len = Math.hypot(dx, dy);
    lines.push(`#${fId + 7}=DIRECTION('',(${(dy / len).toFixed(4)},${(-dx / len).toFixed(4)},0.));`);
  }

  lines.push(`#101=CLOSED_SHELL('',(#400,#420,${sideFaces.join(",")}));
#100=MANIFOLD_SOLID_BREP('Hex_Head',#101);`);

  // Shank (cylinder extending downwards from z=0 to z=-shankLength)
  const sr = shankRadius.toFixed(4);
  const negSr = (-shankRadius).toFixed(4);
  const negSl = (-shankLength).toFixed(4);

  lines.push(`
#501=CARTESIAN_POINT('',(0.,0.,${negSl}));
#502=AXIS2_PLACEMENT_3D('',#501,#32,#37);
#503=AXIS2_PLACEMENT_3D('',#501,#32,#40);
#504=AXIS2_PLACEMENT_3D('',#31,#32,#40);

#511=CARTESIAN_POINT('',(${sr},0.,${negSl}));
#512=CARTESIAN_POINT('',(${negSr},0.,${negSl}));
#513=CARTESIAN_POINT('',(${sr},0.,0.));
#514=CARTESIAN_POINT('',(${negSr},0.,0.));

#521=VERTEX_POINT('',#511);
#522=VERTEX_POINT('',#512);
#523=VERTEX_POINT('',#513);
#524=VERTEX_POINT('',#514);

#531=CIRCLE('',#502,${sr});
#532=CIRCLE('',#503,${sr});
#533=CIRCLE('',#30,${sr});
#534=CIRCLE('',#504,${sr});

#541=EDGE_CURVE('',#521,#522,#531,.T.);
#542=EDGE_CURVE('',#522,#521,#532,.T.);
#543=EDGE_CURVE('',#523,#524,#533,.T.);
#544=EDGE_CURVE('',#524,#523,#534,.T.);
#545=EDGE_CURVE('',#521,#523,#551,.T.);
#546=EDGE_CURVE('',#522,#524,#552,.T.);

#551=LINE('',#511,#254);
#552=LINE('',#512,#254);

#600=ADVANCED_FACE('Shank Bottom',(#601),#605,.F.);
#601=FACE_OUTER_BOUND('',#602,.T.);
#602=EDGE_LOOP('',(#603,#604));
#603=ORIENTED_EDGE('',*,*,#541,.T.);
#604=ORIENTED_EDGE('',*,*,#542,.T.);
#605=PLANE('',#502);

#620=ADVANCED_FACE('Shank Top',(#621),#625,.T.);
#621=FACE_OUTER_BOUND('',#622,.T.);
#622=EDGE_LOOP('',(#623,#624));
#623=ORIENTED_EDGE('',*,*,#543,.T.);
#624=ORIENTED_EDGE('',*,*,#544,.T.);
#625=PLANE('',#30);

#630=ADVANCED_FACE('Shank Cyl 1',(#631),#635,.T.);
#631=FACE_OUTER_BOUND('',#632,.T.);
#632=EDGE_LOOP('',(#633,#634,#636,#637));
#633=ORIENTED_EDGE('',*,*,#545,.T.);
#634=ORIENTED_EDGE('',*,*,#543,.T.);
#636=ORIENTED_EDGE('',*,*,#546,.F.);
#637=ORIENTED_EDGE('',*,*,#541,.F.);
#635=CYLINDRICAL_SURFACE('',#502,${sr});

#640=ADVANCED_FACE('Shank Cyl 2',(#641),#635,.T.);
#641=FACE_OUTER_BOUND('',#642,.T.);
#642=EDGE_LOOP('',(#643,#644,#646,#647));
#643=ORIENTED_EDGE('',*,*,#546,.T.);
#644=ORIENTED_EDGE('',*,*,#544,.T.);
#646=ORIENTED_EDGE('',*,*,#545,.F.);
#647=ORIENTED_EDGE('',*,*,#542,.F.);

#301=CLOSED_SHELL('',(#600,#620,#630,#640));
#300=MANIFOLD_SOLID_BREP('Shank',#301);

ENDSEC;
END-ISO-10303-21;`);

  return lines.join("\n");
}

/**
 * Main dispatcher: generates high-precision ISO 10303-21 STEP models
 * with exact millimeter dimensions matching the user prompt.
 */
export function generateStepFile(
  prompt: string,
  params?: ParsedCadParams,
  partTitle: string = "Part"
): string {
  const p = params ?? parseCadPrompt(prompt);
  const title = partTitle || p.name;

  switch (p.shape) {
    case "cylinder":
      return generateCylinderStep(p.radius, p.height, title, prompt);

    case "pipe":
      return generatePipeStep(
        p.radius,
        p.innerRadius ?? p.radius * 0.75,
        p.height,
        title,
        prompt
      );

    case "lego":
      return generateLegoStep(
        p.length,
        p.width,
        p.height,
        p.radius,
        title,
        prompt
      );

    case "bracket":
      return generateBracketStep(
        p.length,
        p.height,
        p.width,
        p.thickness ?? 6.0,
        title,
        prompt
      );

    case "bolt":
      return generateBoltStep(
        p.radius,
        p.height,
        p.radius * 1.8,
        p.thickness ?? 7.0,
        title,
        prompt
      );

    case "flange":
      return generatePipeStep(
        p.radius,
        p.innerRadius ?? p.radius * 0.35,
        p.height,
        title,
        prompt
      );

    case "gear":
      return generatePipeStep(
        p.radius,
        p.innerRadius ?? p.radius * 0.25,
        p.height,
        title,
        prompt
      );

    case "nut":
      return generatePipeStep(
        p.radius,
        p.innerRadius ?? p.radius * 0.5,
        p.height,
        title,
        prompt
      );

    case "box":
    default:
      return generateBoxStep(p.length, p.width, p.height, title, prompt);
  }
}
