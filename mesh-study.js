const control = document.querySelector('#mesh-control');
if (control) {
  const report = control.closest('.mesh-matrix');
  const limit = control.querySelector('select');
  const rows = [...report.querySelectorAll('tbody tr')];
  const summary = report.querySelector('.ai-report-summary');
  function compareMeshes() {
    const outside = [];
    for (const row of rows) {
      const pressure = i => Number(row.cells[i].textContent.replace(',', '.'));
      const delta = Math.abs(pressure(4) / pressure(3) - 1) * 100;
      const review = delta > Number(limit.value);
      row.classList.toggle('review', review);
      if (review) outside.push(row.cells[0].textContent);
    }
    summary.querySelector('strong').textContent =
      (rows.length - outside.length) + ' de ' + rows.length + ' vazões dentro do limite de ' + limit.value + '%';
    summary.querySelector('p').textContent = outside.length
      ? 'Revisar ' + outside.join(' e ') + ' m³/h.'
      : 'Nenhuma vazão excede o limite selecionado.';
  }
  limit.addEventListener('change', compareMeshes);
  control.hidden = false;
  compareMeshes();
}
