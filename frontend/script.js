async function submitData() {
  const input = document.getElementById("input").value;
  const output = document.getElementById("output");

  try {
    const parsed = JSON.parse(input);

    const res = await fetch("http://localhost:5000/bfhl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed)
    });

    const data = await res.json();

    output.innerHTML = renderResponse(data);

  } catch (err) {
    output.innerHTML = `<p style="color:red;">Error: ${err.message}</p>`;
  }
}

/* ===== MAIN RENDER FUNCTION ===== */
function renderResponse(data) {
  let html = "";

  // USER INFO
  html += `
    <div class="section">
      <h3>User Info</h3>
      <p><b>User ID:</b> ${data.user_id}</p>
      <p><b>Email:</b> ${data.email_id}</p>
      <p><b>Roll:</b> ${data.college_roll_number}</p>
    </div>
  `;

  // HIERARCHIES
  html += `<div class="section"><h3>Hierarchies</h3>`;

  data.hierarchies.forEach((h, index) => {
    html += `<div class="card">`;
    html += `<p><b>Root:</b> ${h.root}</p>`;

    if (h.has_cycle) {
      html += `<p class="error">Cycle Detected</p>`;
    } else {
      html += `<p><b>Depth:</b> ${h.depth}</p>`;
      html += `<div class="tree">${renderTree(h.tree)}</div>`;
    }

    html += `</div>`;
  });

  html += `</div>`;

  // INVALID
  html += `
    <div class="section">
      <h3>Invalid Entries</h3>
      ${renderTags(data.invalid_entries, "error")}
    </div>
  `;

  // DUPLICATES
  html += `
    <div class="section">
      <h3>Duplicate Edges</h3>
      ${renderTags(data.duplicate_edges, "warning")}
    </div>
  `;

  // SUMMARY
  html += `
    <div class="section">
      <h3>Summary</h3>
      <p><b>Total Trees:</b> ${data.summary.total_trees}</p>
      <p><b>Total Cycles:</b> ${data.summary.total_cycles}</p>
      <p><b>Largest Root:</b> ${data.summary.largest_tree_root}</p>
    </div>
  `;

  return html;
}

/* ===== TREE RENDER ===== */
function renderTree(tree) {
  let html = "<ul>";

  for (let node in tree) {
    html += `<li>${node}`;
    if (Object.keys(tree[node]).length > 0) {
      html += renderTree(tree[node]);
    }
    html += `</li>`;
  }

  html += "</ul>";
  return html;
}

/* ===== TAGS ===== */
function renderTags(arr, type) {
  if (!arr || arr.length === 0) {
    return `<span class="tag success">None</span>`;
  }

  return arr
    .map(item => `<span class="tag ${type}">${item}</span>`)
    .join("");
}