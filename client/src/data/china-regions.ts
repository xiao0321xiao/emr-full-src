/* 高德行政区划数据（省/市/区县/街道四级），用于地址搜索与籍贯选择。
   数据文件与本地服务端 pcas-code.json 同源，离线可用，不依赖外网。 */
import rawRegions from './pcas-code.json';

interface RegionNode {
  code?: string;
  name?: string;
  children?: RegionNode[] | string;
}

const PLACEHOLDER_NAMES = new Set(['市辖区', '省直辖县级行政区划', '自治区直辖县级行政区划']);

function buildPaths(nodes: RegionNode[], prefix: string[], depth: number, maxDepth: number, out: string[]): void {
  for (const node of nodes) {
    const name = String(node?.name || '').trim();
    if (!name) continue;
    const nextPath = PLACEHOLDER_NAMES.has(name) ? prefix : [...prefix, name];
    if (nextPath.length > 0) out.push(nextPath.join(' '));
    if (depth < maxDepth && Array.isArray(node.children)) {
      buildPaths(node.children, nextPath, depth + 1, maxDepth, out);
    }
  }
}

const regionRoots = rawRegions as unknown as RegionNode[];

/** 完整地址候选：省 市 区县 街道 */
export const CHINA_ADDRESS_OPTIONS: string[] = (() => {
  const out: string[] = [];
  buildPaths(regionRoots, [], 0, 3, out);
  return Array.from(new Set(out));
})();

/** 籍贯候选：省 市 区县，不含街道 */
export const CHINA_NATIVE_PLACE_OPTIONS: string[] = (() => {
  const out: string[] = [];
  buildPaths(regionRoots, [], 0, 2, out);
  return Array.from(new Set(out));
})();
