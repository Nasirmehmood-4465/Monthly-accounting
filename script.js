let data = JSON.parse(localStorage.getItem('washProMax') || '[]');
let expenses = JSON.parse(localStorage.getItem('washProMaxExp') || '[]');

function getLocalMonthStr(dateObj) {
  const d = dateObj || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return y + '-' + m;
}

function getLocalDateStr(dateObj) {
  const d = dateObj || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

let selectedMonth = getLocalMonthStr();

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.innerText = val;
}

function init() {
  const now = new Date();
  document.getElementById('washMonth').value = getLocalMonthStr(now);
  document.getElementById('payDate').value = getLocalDateStr(now);
  document.getElementById('expDate').value = getLocalDateStr(now);
  renderAll();
}

function switchPage(page) {
  const isInc = page === 'income';
  document.getElementById('pageIncome').style.display = isInc ? 'block' : 'none';
  document.getElementById('pageExpense').style.display = isInc ? 'none' : 'block';
  document.getElementById('navIncome').classList.toggle('active', isInc);
  document.getElementById('navExpense').classList.toggle('active', !isInc);
  renderAll();
}

function buildMonthGrid() {
  const g = document.getElementById('monthGrid');
  g.innerHTML = '';
  const year = Number(selectedMonth.slice(0, 4)) || new Date().getFullYear();

  for (let i = 0; i < 12; i++) {
    const d = new Date(year, i, 1);
    const v = getLocalMonthStr(d);
    const l = d.toLocaleDateString('en-US', { month: 'short' });
    const mD = data.filter(x => x.washMonth === v);
    const tot = mD.reduce((s, x) => s + x.amount, 0);

    const b = document.createElement('div');
    b.className = 'm-btn' + (v === selectedMonth ? ' active' : '');
    b.innerHTML = '<strong>' + l + '</strong><small>Rs ' + tot.toLocaleString() + ' • ' + mD.length + '</small>';

    b.onclick = function() {
      selectedMonth = v;
      renderAll();
      switchTab('month');
    };

    g.appendChild(b);
  }
}

function buildExpMonthGrid() {
  const g = document.getElementById('expMonthGrid');
  g.innerHTML = '';
  const year = Number(selectedMonth.slice(0, 4)) || new Date().getFullYear();

  for (let i = 0; i < 12; i++) {
    const d = new Date(year, i, 1);
    const v = getLocalMonthStr(d);
    const l = d.toLocaleDateString('en-US', { month: 'short' });
    const mE = expenses.filter(x => x.month === v);
    const tot = mE.reduce((s, x) => s + x.amount, 0);

    const b = document.createElement('div');
    b.className = 'm-btn' + (v === selectedMonth ? ' active' : '');
    b.innerHTML = '<strong>' + l + '</strong><small>Rs ' + tot.toLocaleString() + ' • ' + mE.length + '</small>';

    b.onclick = function() {
      selectedMonth = v;
      renderAll();
      switchExpTab('month');
    };

    g.appendChild(b);
  }
}

function addEntry() {
  const f = document.getElementById('flatNo').value.trim();
  const a = parseInt(document.getElementById('amount').value, 10);
  const w = document.getElementById('washMonth').value;
  const p = document.getElementById('payDate').value;
  const c = parseInt(document.getElementById('multi').value, 10);

  if (!f || !a || !w || !p) {
    alert('Please fill all fields');
    return;
  }

  const startYear = Number(w.slice(0, 4));
  const startMonth = Number(w.slice(5, 7));

  for (let i = 0; i < c; i++) {
    const d = new Date(startYear, startMonth - 1 + i, 1);
    const m = getLocalMonthStr(d);
    data.push({
      id: Date.now() + i + Math.random(),
      flat: f.toUpperCase(),
      amount: a,
      washMonth: m,
      payDate: p
    });
  }

  localStorage.setItem('washProMax', JSON.stringify(data));
  document.getElementById('flatNo').value = '';
  selectedMonth = w;
  renderAll();
  alert(f.toUpperCase() + ' ka ' + c + ' mahine add ho gaya!');
}

function addExpense() {
  const title = document.getElementById('expTitle').value.trim();
  const amount = parseInt(document.getElementById('expAmount').value, 10);
  const cat = document.getElementById('expCat').value;
  const date = document.getElementById('expDate').value;

  if (!title || !amount || !date) {
    alert('Please fill expense details');
    return;
  }

  expenses.push({
    id: Date.now() + Math.random(),
    title: title,
    amount: amount,
    cat: cat,
    date: date,
    month: date.slice(0, 7)
  });

  localStorage.setItem('washProMaxExp', JSON.stringify(expenses));
  document.getElementById('expTitle').value = '';
  document.getElementById('expAmount').value = '';
  selectedMonth = date.slice(0, 7);
  renderAll();
  switchExpTab('month');
  alert('Expense save ho gaya!');
}

function renderAll() {
  const tStr = getLocalDateStr();
  const tData = data.filter(d => d.payDate === tStr);
  const mData = data.filter(d => d.washMonth === selectedMonth);

  const totalInc = data.reduce((s, d) => s + d.amount, 0);
  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalInc - totalExp;

  setText('valToday', 'Rs ' + tData.reduce((s, d) => s + d.amount, 0).toLocaleString());
  setText('cntToday', tData.length + ' entries');

  setText('valMonth', 'Rs ' + mData.reduce((s, d) => s + d.amount, 0).toLocaleString());
  setText('cntMonth', mData.length + ' Flats');

  setText('lblMonth', selectedMonth);
  setText('tabMonthLabel', selectedMonth);

  setText('valNet', 'Rs ' + netProfit.toLocaleString());
  setText('cntYear', 'Inc ' + totalInc.toLocaleString() + ' - Exp ' + totalExp.toLocaleString());

  buildMonthGrid();
  buildExpMonthGrid();
  renderTables(tData, mData);
  renderExpenses(tStr);
}

function renderExpenses(tStr) {
  const mExp = expenses.filter(e => e.month === selectedMonth);
  const tExp = expenses.filter(e => e.date === tStr);
  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);

  setText('expLblMonth', selectedMonth + ' EXP');
  setText('expTabMonthLabel', selectedMonth);

  setText('expValMonth', 'Rs ' + mExp.reduce((s, e) => s + e.amount, 0).toLocaleString());
  setText('expCntMonth', mExp.length + ' Items');

  setText('expValToday', 'Rs ' + tExp.reduce((s, e) => s + e.amount, 0).toLocaleString());
  setText('expCntToday', tExp.length + ' Items');

  setText('expValTotal', 'Rs ' + totalExp.toLocaleString());
  setText('expCntTotal', expenses.length + ' Total');

  function makeExpTable(list, emptyText, showBanner) {
    if (!list.length) return '<p class="empty-msg">' + emptyText + '</p>';
    const banner = showBanner
      ? '<div class="month-banner"><span class="badge b-red">' + selectedMonth + '</span><span>Total Kharcha: <b>Rs ' + list.reduce((s, e) => s + e.amount, 0).toLocaleString() + '</b></span></div>'
      : '';
    const rows = list.map(e =>
      '<tr><td><b>' + e.title + '</b></td><td><span class="badge b-red">' + e.cat + '</span></td><td>' + e.date + '</td><td><b>Rs ' + e.amount.toLocaleString() + '</b></td><td><button type="button" class="del-btn" onclick="delExp(' + e.id + ')">❌</button></td></tr>'
    ).join('');
    return banner + '<table><thead><tr><th>Item</th><th>Category</th><th>Date</th><th>Amt</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  const sortedMonth = [...mExp].sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById('expViewMonth').innerHTML = makeExpTable(sortedMonth, 'No expense for ' + selectedMonth, true);
  document.getElementById('expViewToday').innerHTML = makeExpTable(tExp, 'No expense today', false);

  const sortedAll = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById('expViewAll').innerHTML = makeExpTable(sortedAll, 'No expenses recorded yet', false);
}

function renderTables(tData, mData) {
  document.getElementById('viewToday').innerHTML = tData.length
    ? '<table><thead><tr><th>Flat</th><th>Amount</th><th>Month</th><th></th></tr></thead><tbody>' +
      tData.map(d => '<tr><td><span class="badge b-blue">' + d.flat + '</span></td><td><b>Rs ' + d.amount.toLocaleString() + '</b></td><td><span class="badge b-green">' + d.washMonth + '</span></td><td><button type="button" class="del-btn" onclick="del(' + d.id + ')">❌</button></td></tr>').join('') +
      '</tbody></table>'
    : '<p class="empty-msg">No today entry</p>';

  document.getElementById('viewMonth').innerHTML = mData.length
    ? '<div class="month-banner"><span class="badge b-purple">' + selectedMonth + '</span><span>Total: <b>Rs ' + mData.reduce((s, d) => s + d.amount, 0).toLocaleString() + '</b></span></div>' +
      '<table><thead><tr><th>Flat</th><th>Amount</th><th>Pay Date</th><th></th></tr></thead><tbody>' +
      mData.map(d => '<tr><td><span class="badge b-blue">' + d.flat + '</span></td><td><b>Rs ' + d.amount.toLocaleString() + '</b></td><td>' + d.payDate + '</td><td><button type="button" class="del-btn" onclick="del(' + d.id + ')">❌</button></td></tr>').join('') +
      '</tbody></table>'
    : '<p class="empty-msg">No payment for ' + selectedMonth + '</p>';

  const sorted = [...data].sort((a, b) => b.payDate.localeCompare(a.payDate));
  document.getElementById('viewAll').innerHTML = sorted.length
    ? '<table><thead><tr><th>Flat</th><th>Wash</th><th>Pay</th><th>Amt</th><th></th></tr></thead><tbody>' +
      sorted.map(d => '<tr><td><span class="badge b-blue">' + d.flat + '</span></td><td><span class="badge b-green">' + d.washMonth + '</span></td><td>' + d.payDate + '</td><td><b>Rs ' + d.amount.toLocaleString() + '</b></td><td><button type="button" class="del-btn" onclick="del(' + d.id + ')">❌</button></td></tr>').join('') +
      '</tbody></table>'
    : '<p class="empty-msg">No records yet</p>';

  const months = {};
  data.forEach(d => {
    if (!months[d.washMonth]) months[d.washMonth] = { inc: 0, exp: 0, cnt: 0 };
    months[d.washMonth].inc += d.amount;
months[d.washMonth].cnt++;
});
expenses.forEach(e => {
if (!months[e.month]) months[e.month] = { inc: 0, exp: 0, cnt: 0 };
months[e.month].exp += e.amount;
});

  const keys = Object.keys(months).sort();
  document.getElementById('yearSummary').innerHTML = keys.length
    ? '<table><thead><tr><th>Month</th><th>Flats</th><th>Collection</th><th>Expense</th><th>Bachat</th></tr></thead><tbody>' +
      keys.map(k => {
        const bachat = months[k].inc - months[k].exp;
        return '<tr>' +
          '<td><span class="badge b-green">' + k + '</span></td>' +
          '<td>' + months[k].cnt + '</td>' +
          '<td><b>Rs ' + months[k].inc.toLocaleString() + '</b></td>' +
          '<td style="color:#b91c1c"><b>Rs ' + months[k].exp.toLocaleString() + '</b></td>' +
          '<td style="color:' + (bachat >= 0 ? '#166534' : '#b91c1c') + '"><b>Rs ' + bachat.toLocaleString() + '</b></td>' +
        '</tr>';
      }).join('') +
      '</tbody></table>'
    : '<p class="empty-msg">No yearly data yet</p>';


}
function switchTab(t) {
document.getElementById('tabToday').classList.toggle('active', t === 'today');
document.getElementById('tabMonth').classList.toggle('active', t === 'month');
document.getElementById('tabAll').classList.toggle('active', t === 'all');
document.getElementById('viewToday').style.display = t === 'today' ? 'block' : 'none';
document.getElementById('viewMonth').style.display = t === 'month' ? 'block' : 'none';
document.getElementById('viewAll').style.display = t === 'all' ? 'block' : 'none';
}
function switchExpTab(t) {
document.getElementById('expTabMonth').classList.toggle('active', t === 'month');
document.getElementById('expTabToday').classList.toggle('active', t === 'today');
document.getElementById('expTabAll').classList.toggle('active', t === 'all');
document.getElementById('expViewMonth').style.display = t === 'month' ? 'block' : 'none';
document.getElementById('expViewToday').style.display = t === 'today' ? 'block' : 'none';
document.getElementById('expViewAll').style.display = t === 'all' ? 'block' : 'none';
}
function del(id) {
if (!confirm('Delete this entry?')) return;
data = data.filter(d => d.id !== id);
localStorage.setItem('washProMax', JSON.stringify(data));
renderAll();
}
function delExp(id) {
if (!confirm('Delete this expense?')) return;
expenses = expenses.filter(e => e.id !== id);
localStorage.setItem('washProMaxExp', JSON.stringify(expenses));
renderAll();
}
init();
function exportAllToCSV() {
  if (data.length === 0 && expenses.length === 0) {
    alert("Export karne ke liye koi record mojood nahi hai!");
    return;
  }

  // Excel ke columns
  let csvContent = "Record Type,Flat / Item,Category / Wash Month,Date,Amount (Rs)\n";

  // 1. Income (Flats) ki entries shamil karna
  data.forEach(d => {
    const flat = `"${(d.flat || "").replace(/"/g, '""')}"`;
    const washMonth = d.washMonth || "";
    const payDate = d.payDate || "";
    const amount = d.amount || 0;

    csvContent += `Income,${flat},Month: ${washMonth},${payDate},${amount}\n`;
  });

  // 2. Expenses (Kharcha) ki entries shamil karna
  expenses.forEach(e => {
    const title = `"${(e.title || "").replace(/"/g, '""')}"`;
    const cat = `"${(e.cat || "").replace(/"/g, '""')}"`;
    const date = e.date || "";
    const amount = e.amount || 0;

    csvContent += `Expense,${title},${cat},${date},-${amount}\n`;
  });

  // 3. Aakhir mein Total Summary add karna
  const totalInc = data.reduce((s, d) => s + d.amount, 0);
  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalInc - totalExp;

  csvContent += `\n,,,Total Income,${totalInc}\n`;
  csvContent += `,,,Total Expense,${totalExp}\n`;
  csvContent += `,,,Net Balance,${netProfit}\n`;

  // File download karwana
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  const today = getLocalDateStr();

  link.setAttribute("href", url);
  link.setAttribute("download", `My_Cash_Book_${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
