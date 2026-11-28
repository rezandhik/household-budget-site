// HearthBudget charts: small SVG builders, no library, no network.
// Both return an SVG string the views drop into the page.

var CHART_COLORS = ["#2f6b4f", "#c98a2e", "#4a7fa5", "#8a5a8e", "#b5543f", "#5a8a6d", "#7a6a53", "#3f6d7a", "#9a7b2d", "#6d4a6e", "#4f7a52", "#a5663a", "#55707f", "#8a7a4a", "#715f7a", "#3e7a5e", "#b07a3f"];

function donutChart(rows, size) {
  // rows: [{ label, value, color }]. Draws a donut with a hole in the middle.
  var total = 0;
  for (var i = 0; i < rows.length; i++) total += rows[i].value;
  if (total <= 0) return '<p class="muted">No spending recorded yet.</p>';
  var cx = size / 2, cy = size / 2, r = size / 2 - 8, inner = r - 26;
  var start = -Math.PI / 2;
  var parts = "";
  for (var j = 0; j < rows.length; j++) {
    var frac = rows[j].value / total;
    var end = start + frac * Math.PI * 2;
    var large = frac > 0.5 ? 1 : 0;
    var x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
    var x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
    var ix2 = cx + inner * Math.cos(end), iy2 = cy + inner * Math.sin(end);
    var ix1 = cx + inner * Math.cos(start), iy1 = cy + inner * Math.sin(start);
    parts += '<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
      ' L ' + ix2.toFixed(1) + ' ' + iy2.toFixed(1) +
      ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + ix1.toFixed(1) + ' ' + iy1.toFixed(1) +
      ' Z" fill="' + rows[j].color + '"><title>' + rows[j].label + ': ' + money(rows[j].value) + '</title></path>';
    start = end;
  }
  var legend = "";
  for (var k = 0; k < rows.length; k++) {
    legend += '<li><span class="swatch" style="background:' + rows[k].color + '"></span>' +
      rows[k].label + ' <strong>' + money(rows[k].value) + '</strong></li>';
  }
  return '<div class="donut-wrap"><svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" role="img" aria-label="Spending by category">' +
    parts +
    '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-total">' + money0(total) + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="donut-label">spent in November</text>' +
    '</svg><ul class="legend">' + legend + '</ul></div>';
}

function planBars(rows) {
  // rows: [{ label, planned, actual }]. One bar per row, actual over planned.
  var max = 0;
  for (var i = 0; i < rows.length; i++) max = Math.max(max, rows[i].planned, rows[i].actual);
  if (max <= 0) max = 1;
  var html = '<div class="bars">';
  for (var j = 0; j < rows.length; j++) {
    var row = rows[j];
    var over = row.actual > row.planned;
    html += '<div class="bar-row"><div class="bar-head"><span>' + row.label + '</span><span>' +
      money(row.actual) + ' of ' + money(row.planned) + (over ? ' &middot; <b class="over">over by ' + money(row.actual - row.planned) + '</b>' : '') +
      '</span></div><div class="bar-track"><div class="bar-planned" style="width:' + (row.planned / max * 100).toFixed(1) + '%"></div>' +
      '<div class="bar-actual' + (over ? ' over' : '') + '" style="width:' + (row.actual / max * 100).toFixed(1) + '%"></div></div></div>';
  }
  return html + '</div>';
}
