export const FORM_SHAPES = [
  { value: "djembe", label: "Djembe" },
  { value: "djembes", label: "Djembes" },
  { value: "dunun", label: "Dunun" },
  { value: "dununs", label: "Dununs" },
  { value: "tama", label: "Tama" },
  { value: "tama-preso", label: "Tama preso" },
  { value: "balafon", label: "Balafon" },
  { value: "balafon-lateral", label: "Balafon lateral" },
  { value: "balafon-frontal", label: "Balafon frontal" },
  { value: "flautas", label: "Flautas" },
  { value: "koma-set", label: "Koma set" },
  { value: "baro-bells", label: "Baro bells" },
  { value: "xl-set", label: "XL set" },
  { value: "sege-sege", label: "Sege-sege" },
  { value: "dancarina-amarelo", label: "Dançarina amarela" },
  { value: "dancarina-marrom", label: "Dançarina marrom" },
] as const;

export const FORM_POSITIONS = [
  { value: "top-left", label: "Canto superior esquerdo" },
  { value: "top-right", label: "Canto superior direito" },
  { value: "bottom-left", label: "Canto inferior esquerdo" },
  { value: "bottom-right", label: "Canto inferior direito" },
] as const;

export const FORM_OPACITIES = [
  { value: "20", label: "20%" },
  { value: "40", label: "40%" },
  { value: "60", label: "60%" },
  { value: "80", label: "80%" },
  { value: "100", label: "100%" },
] as const;

export type FormShape = (typeof FORM_SHAPES)[number]["value"];
export type FormPosition = (typeof FORM_POSITIONS)[number]["value"];
export type FormOpacity = (typeof FORM_OPACITIES)[number]["value"];

export type FormMark = {
  name: FormShape;
  position: FormPosition;
  opacity: number;
};

const FORM_VALUES = new Set<string>(FORM_SHAPES.map((item) => item.value));
const POSITION_VALUES = new Set<string>(FORM_POSITIONS.map((item) => item.value));
const OPACITY_VALUES = new Set<string>(FORM_OPACITIES.map((item) => item.value));

export function isFormShape(value: unknown): value is FormShape {
  return typeof value === "string" && FORM_VALUES.has(value);
}

function asPosition(value: unknown, fallback: FormPosition): FormPosition {
  return typeof value === "string" && POSITION_VALUES.has(value)
    ? (value as FormPosition)
    : fallback;
}

function asOpacity(value: unknown, fallback: FormOpacity): number {
  const key =
    typeof value === "string" && OPACITY_VALUES.has(value) ? value : fallback;
  return Number(key) / 100;
}

export function noticiaMarks(item: {
  form1?: string;
  form2?: string;
  form1Pos?: string;
  form2Pos?: string;
  form1Opacity?: string;
  form2Opacity?: string;
}): FormMark[] {
  const marks: FormMark[] = [];
  const form1 = isFormShape(item.form1) ? item.form1 : "balafon";
  marks.push({
    name: form1,
    position: asPosition(item.form1Pos, "bottom-right"),
    opacity: asOpacity(item.form1Opacity, "60"),
  });
  if (isFormShape(item.form2)) {
    marks.push({
      name: item.form2,
      position: asPosition(item.form2Pos, "top-right"),
      opacity: asOpacity(item.form2Opacity, "60"),
    });
  }
  return marks;
}
