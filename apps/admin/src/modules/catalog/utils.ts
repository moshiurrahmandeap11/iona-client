import type { CategorySummary, CategoryTreeNode } from "@iona/api-client";
import { parseTakaToPoisha, poishaToTaka } from "@iona/utils";

export interface FlatCategoryOption {
  id: string;
  name: string;
  name_bn: string;
  parent_id?: string | null;
  sort_order: number;
  is_active: boolean;
  depth: number;
  label: string;
}

export function flattenCategoryTree(
  nodes: Array<CategoryTreeNode | CategorySummary>,
  locale: "bn" | "en",
  depth = 0,
): FlatCategoryOption[] {
  const result: FlatCategoryOption[] = [];
  for (const node of nodes) {
    const prefix = depth > 0 ? `${"— ".repeat(depth)}` : "";
    const title = locale === "bn" ? node.name_bn || node.name : node.name;
    result.push({
      id: node.id,
      name: node.name,
      name_bn: node.name_bn,
      parent_id: node.parent_id,
      sort_order: node.sort_order,
      is_active: node.is_active,
      depth,
      label: `${prefix}${title}`,
    });
    if ("children" in node && Array.isArray(node.children) && node.children.length > 0) {
      result.push(...flattenCategoryTree(node.children, locale, depth + 1));
    }
  }
  return result;
}

export function isTreeNodeList(
  data: Array<CategoryTreeNode> | Array<CategorySummary>,
): data is Array<CategoryTreeNode> {
  return data.some((item) => "children" in item);
}

export function buildCategoryTreeFromFlat(
  items: Array<CategorySummary>,
): Array<CategoryTreeNode> {
  const map = new Map<string, CategoryTreeNode>();
  for (const item of items) {
    map.set(item.id, { ...item, children: [] });
  }
  const roots: Array<CategoryTreeNode> = [];
  for (const node of map.values()) {
    if (node.parent_id && map.has(node.parent_id)) {
      map.get(node.parent_id)!.children!.push(node);
    } else {
      roots.push(node);
    }
  }
  const sortRecursive = (list: CategoryTreeNode[]) => {
    list.sort((a, b) => a.sort_order - b.sort_order);
    for (const child of list) {
      if (child.children && child.children.length > 0) sortRecursive(child.children);
    }
  };
  sortRecursive(roots);
  return roots;
}

export function takaInputToPoisha(raw: string): number {
  const parsed = parseTakaToPoisha(raw);
  return parsed ?? 0;
}

export function poishaToTakaInput(poisha?: number | null): string {
  if (poisha === null || poisha === undefined) return "";
  const taka = poishaToTaka(poisha);
  return Number.isInteger(taka) ? String(taka) : taka.toFixed(2);
}

export function parseTagsInput(raw: string): string[] {
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function slugifyBasic(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export interface OptionDraft {
  key: string;
  name: string;
  name_bn: string;
  values: Array<{
    key: string;
    value: string;
    value_bn: string;
    color_hex: string;
  }>;
}

export function computeCartesianPreview(options: OptionDraft[]): string[] {
  const activeOptions = options.filter((o) => o.name.trim() && o.values.some((v) => v.value.trim()));
  if (activeOptions.length === 0) return [];
  let combos: string[][] = [[]];
  for (const opt of activeOptions) {
    const vals = opt.values.filter((v) => v.value.trim()).map((v) => v.value.trim());
    const next: string[][] = [];
    for (const combo of combos) {
      for (const val of vals) {
        next.push([...combo, val]);
      }
    }
    combos = next;
  }
  return combos.map((parts) => parts.join(" / "));
}
