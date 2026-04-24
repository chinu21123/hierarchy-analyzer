import { NextRequest, NextResponse } from 'next/server';

interface GraphEdge {
  u: string;
  v: string;
}

interface AnalysisResult {
  is_tree: boolean;
  cycles: string[][];
  tree_edges: GraphEdge[];
  tree_nodes: string[];
  depth: Record<string, number>;
  invalid_edges: {
    duplicate: GraphEdge[];
    self_loop: GraphEdge[];
    invalid_node: GraphEdge[];
  };
  multi_parent_nodes: string[];
  error: string | null;
}

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// Validate that a node identifier is valid (non-empty string)
function isValidNode(node: unknown): boolean {
  return typeof node === 'string' && node.trim().length > 0;
}

// Parse edges and detect issues
function parseEdges(edges: unknown[]): {
  valid: GraphEdge[];
  duplicates: GraphEdge[];
  self_loops: GraphEdge[];
  invalid: GraphEdge[];
  nodes: Set<string>;
} {
  const seen = new Set<string>();
  const valid: GraphEdge[] = [];
  const duplicates: GraphEdge[] = [];
  const self_loops: GraphEdge[] = [];
  const invalid: GraphEdge[] = [];
  const nodes = new Set<string>();

  for (const edge of edges) {
    if (!edge || typeof edge !== 'object') {
      invalid.push(edge as GraphEdge);
      continue;
    }

    const e = edge as Record<string, unknown>;
    const u = e.u as unknown;
    const v = e.v as unknown;

    if (!isValidNode(u) || !isValidNode(v)) {
      invalid.push({ u: String(u), v: String(v) });
      continue;
    }

    const uStr = (u as string).trim();
    const vStr = (v as string).trim();

    // Check for self-loop
    if (uStr === vStr) {
      self_loops.push({ u: uStr, v: vStr });
      continue;
    }

    // Check for duplicate (first occurrence wins)
    const edgeKey = `${uStr}→${vStr}`;
    if (seen.has(edgeKey)) {
      duplicates.push({ u: uStr, v: vStr });
      continue;
    }

    seen.add(edgeKey);
    valid.push({ u: uStr, v: vStr });
    nodes.add(uStr);
    nodes.add(vStr);
  }

  return { valid, duplicates, self_loops, invalid, nodes };
}

// Detect cycles using DFS
function detectCycles(
  edges: GraphEdge[],
  nodes: Set<string>
): string[][] {
  const adj = new Map<string, string[]>();

  // Build adjacency list
  for (const node of nodes) {
    adj.set(node, []);
  }
  for (const edge of edges) {
    adj.get(edge.u)!.push(edge.v);
  }

  const cycles: string[][] = [];
  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  const path: string[] = [];

  function dfs(node: string): void {
    visited.add(node);
    recursionStack.add(node);
    path.push(node);

    for (const neighbor of adj.get(node) || []) {
      if (!visited.has(neighbor)) {
        dfs(neighbor);
      } else if (recursionStack.has(neighbor)) {
        // Found a cycle
        const cycleStart = path.indexOf(neighbor);
        const cycle = path.slice(cycleStart);
        cycles.push(cycle);
      }
    }

    path.pop();
    recursionStack.delete(node);
  }

  for (const node of nodes) {
    if (!visited.has(node)) {
      dfs(node);
    }
  }

  return cycles;
}

// Calculate node depths (distance from root)
function calculateDepths(
  edges: GraphEdge[],
  nodes: Set<string>
): Record<string, number> {
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  for (const node of nodes) {
    inDegree.set(node, 0);
    adj.set(node, []);
  }

  for (const edge of edges) {
    inDegree.set(edge.v, (inDegree.get(edge.v) || 0) + 1);
    adj.get(edge.u)!.push(edge.v);
  }

  const depth: Record<string, number> = {};
  const queue: string[] = [];

  // Start with nodes that have no parents (in-degree = 0)
  for (const node of nodes) {
    if (inDegree.get(node) === 0) {
      queue.push(node);
      depth[node] = 0;
    }
  }

  // BFS to calculate depths
  while (queue.length > 0) {
    const node = queue.shift()!;
    for (const child of adj.get(node) || []) {
      if (depth[child] === undefined) {
        depth[child] = (depth[node] || 0) + 1;
      }
      queue.push(child);
    }
  }

  // Nodes not reachable from roots get depth -1
  for (const node of nodes) {
    if (depth[node] === undefined) {
      depth[node] = -1;
    }
  }

  return depth;
}

// Detect nodes with multiple parents
function detectMultiParentNodes(
  edges: GraphEdge[]
): string[] {
  const parents = new Map<string, Set<string>>();

  for (const edge of edges) {
    if (!parents.has(edge.v)) {
      parents.set(edge.v, new Set());
    }
    parents.get(edge.v)!.add(edge.u);
  }

  const multiParent: string[] = [];
  for (const [node, parentSet] of parents) {
    if (parentSet.size > 1) {
      multiParent.push(node);
    }
  }

  return multiParent;
}

// Analyze graph and determine if it's a tree
function analyzeGraph(
  valid_edges: GraphEdge[],
  all_nodes: Set<string>,
  duplicates: GraphEdge[],
  self_loops: GraphEdge[],
  invalid: GraphEdge[]
): AnalysisResult {
  const cycles = detectCycles(valid_edges, all_nodes);
  const depth = calculateDepths(valid_edges, all_nodes);
  const multi_parent = detectMultiParentNodes(valid_edges);

  // A tree must have:
  // 1. No cycles
  // 2. All nodes connected (no multi-parent nodes)
  // 3. Exactly one root (node with in-degree 0)
  const is_tree =
    cycles.length === 0 &&
    multi_parent.length === 0 &&
    valid_edges.length === all_nodes.size - 1;

  return {
    is_tree,
    cycles: cycles.length > 0 ? cycles : [],
    tree_edges: valid_edges,
    tree_nodes: Array.from(all_nodes).sort(),
    depth,
    invalid_edges: {
      duplicate: duplicates,
      self_loop: self_loops,
      invalid_node: invalid,
    },
    multi_parent_nodes: multi_parent,
    error: null,
  };
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();

    if (!Array.isArray(body.edges)) {
      return NextResponse.json(
        {
          is_tree: false,
          cycles: [],
          tree_edges: [],
          tree_nodes: [],
          depth: {},
          invalid_edges: {
            duplicate: [],
            self_loop: [],
            invalid_node: [],
          },
          multi_parent_nodes: [],
          error: 'Request must contain an "edges" array',
        } as AnalysisResult,
        { status: 400, headers: corsHeaders }
      );
    }

    // Parse edges and detect issues
    const { valid, duplicates, self_loops, invalid, nodes } = parseEdges(
      body.edges
    );

    // Handle empty graph
    if (valid.length === 0 && nodes.size === 0) {
      return NextResponse.json(
        {
          is_tree: true,
          cycles: [],
          tree_edges: [],
          tree_nodes: [],
          depth: {},
          invalid_edges: {
            duplicate: duplicates,
            self_loop: self_loops,
            invalid_node: invalid,
          },
          multi_parent_nodes: [],
          error: null,
        } as AnalysisResult,
        { headers: corsHeaders }
      );
    }

    // Analyze the valid graph
    const result = analyzeGraph(valid, nodes, duplicates, self_loops, invalid);

    return NextResponse.json(result, { headers: corsHeaders });
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json(
      {
        is_tree: false,
        cycles: [],
        tree_edges: [],
        tree_nodes: [],
        depth: {},
        invalid_edges: {
          duplicate: [],
          self_loop: [],
          invalid_node: [],
        },
        multi_parent_nodes: [],
        error:
          error instanceof Error ? error.message : 'Internal server error',
      } as AnalysisResult,
      { status: 500, headers: corsHeaders }
    );
  }
}
