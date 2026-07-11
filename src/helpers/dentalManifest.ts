import type { ModelItem, ModelType, Arch, ModelFormat } from "@/types";

const QUADRANTS = [1, 2, 3, 4] as const;
const POSITIONS = [1, 2, 3, 4, 5, 6, 7] as const;

// FDI ids present in the dataset: 11–17, 21–27, 31–37, 41–47
const TOOTH_IDS = QUADRANTS.flatMap((q) => POSITIONS.map((p) => `${q}${p}`));

// The full default set, generated from the pattern so it stays in sync
// with the provided assets without a 58-line hardcoded list.
export const DEFAULT_FILES: string[] = [
  ...TOOTH_IDS.map((id) => `${id}.stl`),
  ...TOOTH_IDS.map((id) => `${id}_alveolar.stl`),
  "upper_base.stl",
  "lower_base.stl",
];

const COLOR_BY_TYPE: Record<ModelType, string> = {
  tooth: "#f1ece0", // ivory
  alveolar: "#cf9a94", // gum/bone pink
  base: "#c7b8a6", // neutral
  other: "#dcd6ca",
};

function parseName(fileName: string): {
  label: string;
  type: ModelType;
  arch: Arch;
} {
  const base = fileName.replace(/\.stl$/i, "");

  if (base === "upper_base")
    return { label: "Upper base", type: "base", arch: "upper" };
  if (base === "lower_base")
    return { label: "Lower base", type: "base", arch: "lower" };

  const isAlveolar = base.endsWith("_alveolar");
  const fdi = isAlveolar ? base.replace("_alveolar", "") : base;
  const match = fdi.match(/^([1-4])([1-8])$/);

  // Uploaded files that don't match FDI notation fall back gracefully.
  if (!match) return { label: fileName, type: "other", arch: "none" };

  const quadrant = Number(match[1]);
  const arch: Arch = quadrant <= 2 ? "upper" : "lower";
  const type: ModelType = isAlveolar ? "alveolar" : "tooth";
  const label = isAlveolar ? `Tooth ${fdi} · bone` : `Tooth ${fdi}`;
  return { label, type, arch };
}

function detectFormat(fileName: string): ModelFormat {
  const lower = fileName.toLowerCase();
  return lower.endsWith(".glb") || lower.endsWith(".gltf") ? "gltf" : "stl";
}

// Single source of truth for turning a name + url into a ModelItem,
// used by both the default loader and the upload path.
export function buildModel(name: string, url: string): ModelItem {
  const { label, type, arch } = parseName(name);
  return {
    id: crypto.randomUUID(),
    name,
    label,
    url,
    visible: true,
    color: COLOR_BY_TYPE[type],
    type,
    arch,
    format: detectFormat(name), // NEW
  };
}
