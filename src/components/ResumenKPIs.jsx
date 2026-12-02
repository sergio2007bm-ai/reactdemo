// ============================================================================
// Ticket 09: componente reutilizable de cuadro de mando (KPIs).
// Recibe por props la lista de alumnos y calcula 3 indicadores.
// No guarda estado propio: todo se deriva de la prop `alumnos`.
// ============================================================================

export default function ResumenKPIs({ alumnos }) {
  const total = alumnos.length;

  // Evita dividir entre 0 cuando la lista está vacía
  const notaMedia =
    total > 0 ? alumnos.reduce((suma, a) => suma + a.nota, 0) / total : 0;

  const aprobados = alumnos.filter((a) => a.nota >= 5).length;
  const porcentajeAprobados = total > 0 ? (aprobados / total) * 100 : 0;

  const tarjetas = [
    { id: 'total', titulo: 'Total de alumnos', valor: total, clase: 'box-success' },
    { id: 'media', titulo: 'Nota media del grupo', valor: notaMedia.toFixed(2), clase: 'box-warn' },
    { id: 'aprobados', titulo: 'Porcentaje de aprobados', valor: `${porcentajeAprobados.toFixed(1)} %`, clase: 'box-danger' }
  ];

  return (
    <div className="grid-2" style={{ marginBottom: '1rem' }}>
      {tarjetas.map((t) => (
        <div key={t.id} className={`box ${t.clase}`}>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{t.titulo}</p>
          <p style={{ fontSize: '1.8rem', fontWeight: 700 }}>{t.valor}</p>
        </div>
      ))}
    </div>
  );
}