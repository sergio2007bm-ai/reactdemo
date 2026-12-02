import { useState } from 'react';
import ResumenKPIs from './ResumenKPIs.jsx';

// ============================================================================
// [CLAVE EXPOSICIÓN 6] DEMO INTEGRADORA DE TODAS LAS CARACTERÍSTICAS DE JSX
// ----------------------------------------------------------------------------
// Este componente reúne en un caso real de aula:
// - Fragmentos (<>...</>) y atributos camelCase (className, onClick, onChange)
// - Expresiones JS { } y estilos en línea dinámicos style={{ }}
// - Renderizado condicional (ternario + && booleano seguro)
// - Listas con .map() y key única estable
// - Comunicación mediante props y composición de componentes
// - Formularios controlados y persistencia en localStorage
// ============================================================================

const CLAVE_STORAGE = 'expedientes-dam2';

const EXPEDIENTES_INICIALES = [
  { id: 101, nombre: 'Lucía Serrano', nota: 8.7, modulos: ['DI', 'PSP', 'AD'] },
  { id: 102, nombre: 'Marcos Vega', nota: 4.3, modulos: ['DI', 'SGE'] },
  { id: 103, nombre: 'Sofía Navarro', nota: 9.5, modulos: ['DI', 'PSP', 'AD', 'PMDM'] }
];

// Ticket 10: carga inicial desde localStorage (con protección ante datos corruptos)
function cargarExpedientes() {
  try {
    const guardado = localStorage.getItem(CLAVE_STORAGE);
    if (guardado) {
      const datos = JSON.parse(guardado);
      if (Array.isArray(datos)) return datos;
    }
  } catch (error) {
    console.error('No se pudieron leer los expedientes guardados:', error);
  }
  return EXPEDIENTES_INICIALES;
}

// Ticket 07: comparadores para la ordenación
const ORDENACIONES = {
  'nota-desc': (a, b) => b.nota - a.nota,
  'nota-asc': (a, b) => a.nota - b.nota,
  'nombre-asc': (a, b) => a.nombre.localeCompare(b.nombre, 'es')
};

function TarjetaExpediente({ alumno, seleccionado, onSeleccionar }) {
  const aprobado = alumno.nota >= 5;

  return (
    <article
      className="box"
      style={{
        borderColor: seleccionado ? 'var(--primary)' : 'var(--border)',
        borderWidth: seleccionado ? '2px' : '1px'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0 }}>{alumno.nombre}</h3>
        <span className={`badge ${aprobado ? 'badge-ok' : 'badge-fail'}`}>
          {aprobado ? `Aprobado (${alumno.nota})` : `Pendiente (${alumno.nota})`}
        </span>
      </div>

      {alumno.modulos.length > 0 && (
        <div className="btn-row" style={{ marginTop: '0.6rem' }}>
          {alumno.modulos.map((mod) => (
            <span key={`${alumno.id}-${mod}`} className="code-inline">
              {mod}
            </span>
          ))}
        </div>
      )}

      <div className="btn-row">
        <button type="button" className="btn" onClick={() => onSeleccionar(alumno)}>
          {seleccionado ? 'Expediente seleccionado' : 'Seleccionar expediente'}
        </button>
      </div>
    </article>
  );
}

export default function DemoIntegradora() {
  // Ticket 08: la lista pasa a ser un estado (inicializado de forma "perezosa" desde localStorage)
  const [expedientes, setExpedientes] = useState(cargarExpedientes);
  const [soloAprobados, setSoloAprobados] = useState(false);
  const [seleccionado, setSeleccionado] = useState(null);

  // Ticket 07: búsqueda y ordenación
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('nota-desc');

  // Ticket 08: campos del formulario de alta
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [notaNueva, setNotaNueva] = useState('');
  const [modulosNuevos, setModulosNuevos] = useState('');
  const [errorForm, setErrorForm] = useState('');

  // Ticket 10: actualiza el estado Y guarda en localStorage en un solo paso
  const guardarExpedientes = (nuevaLista) => {
    setExpedientes(nuevaLista);
    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(nuevaLista));
    } catch (error) {
      console.error('No se pudo guardar en localStorage:', error);
    }
  };

  const restablecerDatos = () => {
    try {
      localStorage.removeItem(CLAVE_STORAGE);
    } catch (error) {
      console.error('No se pudo borrar localStorage:', error);
    }
    setExpedientes(EXPEDIENTES_INICIALES);
    setSeleccionado(null);
  };

  // Ticket 08: alta de un nuevo expediente
  const agregarExpediente = (e) => {
    e.preventDefault();

    const nombre = nombreNuevo.trim();
    const nota = Number(notaNueva);

    if (!nombre) {
      setErrorForm('El nombre completo es obligatorio.');
      return;
    }
    if (notaNueva === '' || Number.isNaN(nota) || nota < 0 || nota > 10) {
      setErrorForm('La nota debe ser un número entre 0 y 10.');
      return;
    }

    // "DI, PSP, AD" -> ['DI', 'PSP', 'AD'] (sin vacíos ni repetidos, para no duplicar keys)
    const modulos = [
      ...new Set(
        modulosNuevos
          .split(',')
          .map((m) => m.trim())
          .filter(Boolean)
      )
    ];

    const nuevo = { id: Date.now(), nombre, nota, modulos };
    guardarExpedientes([nuevo, ...expedientes]);

    // Limpiamos el formulario
    setNombreNuevo('');
    setNotaNueva('');
    setModulosNuevos('');
    setErrorForm('');
  };

  // Ticket 07: filtros combinados + ordenación (filter devuelve un array nuevo,
  // así que .sort() no muta el estado original)
  const termino = busqueda.trim().toLowerCase();
  const listaVisible = expedientes
    .filter((a) => !soloAprobados || a.nota >= 5)
    .filter((a) => a.nombre.toLowerCase().includes(termino))
    .sort(ORDENACIONES[orden]);

  return (
    <>
      <section className="card">
        <h2>6. Ejemplo Integrador: Panel de Expedientes DAM2</h2>
        <p className="subtitle">
          Composición de componentes reutilizables aplicando todas las reglas de JSX.
        </p>

        {/* Ticket 09: los KPIs se calculan sobre la lista visible (con filtros aplicados) */}
        <ResumenKPIs alumnos={listaVisible} />

        <div className="btn-row" style={{ marginBottom: '1rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSoloAprobados((prev) => !prev)}
          >
            {soloAprobados ? 'Mostrar todos los alumnos' : 'Filtrar solo aprobados (>= 5)'}
          </button>

          <button type="button" className="btn btn-danger" onClick={restablecerDatos}>
            Restablecer datos iniciales
          </button>

          {seleccionado && (
            <span className="pill">
              Seleccionado: {seleccionado.nombre} (ID #{seleccionado.id})
            </span>
          )}
        </div>

        <div className="grid-2" style={{ marginBottom: '1rem' }}>
          <div>
            <label htmlFor="buscador-alumnos">Buscar alumno por nombre:</label>
            <input
              id="buscador-alumnos"
              type="search"
              className="input"
              placeholder="Ej.: Lucía"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="orden-alumnos">Ordenar por:</label>
            <select
              id="orden-alumnos"
              className="input"
              value={orden}
              onChange={(e) => setOrden(e.target.value)}
            >
              <option value="nota-desc">Nota (mayor a menor)</option>
              <option value="nota-asc">Nota (menor a mayor)</option>
              <option value="nombre-asc">Nombre (A–Z)</option>
            </select>
          </div>
        </div>

        {listaVisible.length === 0 ? (
          <div className="box box-warn">
            <p>No se encontraron expedientes con esos criterios</p>
          </div>
        ) : (
          <div className="grid-2">
            {listaVisible.map((alumno) => (
              <TarjetaExpediente
                key={alumno.id}
                alumno={alumno}
                seleccionado={seleccionado?.id === alumno.id}
                onSeleccionar={setSeleccionado}
              />
            ))}
          </div>
        )}

        <p className="file-hint">
          Archivo para mostrar en VS Code: <code className="code-inline">src/components/06_DemoIntegradora.jsx</code>
        </p>
      </section>

      {/* Ticket 08: formulario controlado de alta */}
      <section className="card">
        <h2>Alta de nuevo expediente</h2>
        <form onSubmit={agregarExpediente}>
          <div className="grid-2">
            <div>
              <label htmlFor="alta-nombre">Nombre completo (obligatorio):</label>
              <input
                id="alta-nombre"
                type="text"
                className="input"
                placeholder="Ej.: Elena Martínez"
                value={nombreNuevo}
                onChange={(e) => setNombreNuevo(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="alta-nota">Nota (0 a 10):</label>
              <input
                id="alta-nota"
                type="number"
                className="input"
                min="0"
                max="10"
                step="0.1"
                placeholder="Ej.: 7.5"
                value={notaNueva}
                onChange={(e) => setNotaNueva(e.target.value)}
              />
            </div>
          </div>

          <div style={{ marginTop: '0.75rem' }}>
            <label htmlFor="alta-modulos">Módulos (separados por comas):</label>
            <input
              id="alta-modulos"
              type="text"
              className="input"
              placeholder="Ej.: DI, PSP, AD"
              value={modulosNuevos}
              onChange={(e) => setModulosNuevos(e.target.value)}
            />
          </div>

          {errorForm && (
            <p role="alert" style={{ color: '#ef4444', marginTop: '0.6rem', fontWeight: 600 }}>
              {errorForm}
            </p>
          )}

          <div className="btn-row">
            <button type="submit" className="btn">Añadir expediente</button>
          </div>
        </form>
      </section>
    </>
  );
}