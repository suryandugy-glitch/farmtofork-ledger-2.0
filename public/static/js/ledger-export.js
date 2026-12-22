/* Export the current demo catalogue as a spreadsheet-compatible CSV. */
(() => {
  const panel = document.createElement('aside');
  panel.className = 'ftf-tools';
  panel.setAttribute('aria-label', 'Ledger tools');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Export CSV';
  const demo = document.createElement('span');
  demo.className = 'ftf-demo-label';
  demo.textContent = 'SYNTHETIC DEMO DATA';
  demo.title = 'Illustrative sample records only. Not live market data or verified supplier records.';
  const message = document.createElement('span');
  message.className = 'ftf-msg';
  message.setAttribute('role', 'status');
  panel.append(demo, button, message);
  document.body.append(panel);
  const cell = value => {
    let s = String(value ?? '');
    // Prevent spreadsheet programs from interpreting text as formulas.
    if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  button.addEventListener('click', async () => {
    button.disabled = true;
    message.textContent = 'Exporting…';
    try {
      const response = await fetch('/api/products', { cache: 'no-store' });
      if (!response.ok) throw new Error('Unable to load ledger');
      const rows = await response.json();
      if (!Array.isArray(rows)) throw new Error('Unexpected ledger response');
      const fields = ['batchId','qrCode','name','category','farm','location','harvestDate','quantity','unit','farmerPrice','aggregatorMargin','retailerMargin','retailPrice','status','nextVerifier','certifications'];
      const csv = [fields.map(cell).join(','), ...rows.map(row => fields.map(key => cell(row[key])).join(','))].join('\r\n');
      const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'farmtofork-ledger.csv';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      message.textContent = 'Export ready';
    } catch (error) { message.textContent = 'Export failed. Try again.'; }
    finally { button.disabled = false; setTimeout(() => { message.textContent = ''; }, 4000); }
  });
})();