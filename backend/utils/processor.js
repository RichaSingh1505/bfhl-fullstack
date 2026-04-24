function processData(data) {
  const validEdges = [];
  const invalid_entries = [];
  const duplicate_edges = [];

  const seenEdges = new Set();
  const childParentMap = new Map();

  for (let raw of data) {
    const entry = raw.trim();

    if (!/^[A-Z]->[A-Z]$/.test(entry)) {
      invalid_entries.push(raw);
      continue;
    }

    const [parent, child] = entry.split("->");

    if (parent === child) {
      invalid_entries.push(raw);
      continue;
    }

    if (seenEdges.has(entry)) {
      if (!duplicate_edges.includes(entry)) {
        duplicate_edges.push(entry);
      }
      continue;
    }

    seenEdges.add(entry);

    if (childParentMap.has(child)) continue;

    childParentMap.set(child, parent);
    validEdges.push([parent, child]);
  }

  const graph = {};
  const nodes = new Set();

  for (let [p, c] of validEdges) {
    if (!graph[p]) graph[p] = [];
    graph[p].push(c);
    nodes.add(p);
    nodes.add(c);
  }

  const children = new Set([...childParentMap.keys()]);
  const roots = [...nodes].filter(n => !children.has(n));

  if (roots.length === 0 && nodes.size > 0) {
    roots.push([...nodes].sort()[0]);
  }

  const hierarchies = [];
  let total_trees = 0;
  let total_cycles = 0;
  let largestDepth = 0;
  let largestRoot = "";

  function dfs(node, path) {
    if (path.has(node)) return { cycle: true };
    path.add(node);

    let subtree = {};
    let maxDepth = 0;

    for (let child of graph[node] || []) {
      let res = dfs(child, new Set(path));
      if (res.cycle) return { cycle: true };
      subtree[child] = res.tree;
      maxDepth = Math.max(maxDepth, res.depth);
    }

    return { tree: subtree, depth: maxDepth + 1 };
  }

  for (let root of roots) {
    let res = dfs(root, new Set());

    if (res.cycle) {
      total_cycles++;
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      total_trees++;
      if (
        res.depth > largestDepth ||
        (res.depth === largestDepth && root < largestRoot)
      ) {
        largestDepth = res.depth;
        largestRoot = root;
      }

      hierarchies.push({
        root,
        tree: { [root]: res.tree },
        depth: res.depth
      });
    }
  }

  return {
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root: largestRoot
    }
  };
}

module.exports = processData;
