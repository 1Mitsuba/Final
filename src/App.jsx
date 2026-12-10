const steps = [
  ["01", "Rama dev", "Cambio enviado", "Cada push prepara una versión de desarrollo.", "git push"],
  ["02", "GitHub Actions", "Prueba automática", "El flujo confirma que la página renderiza.", "npm test"],
  ["03", "Docker Hub", "Imagen publicada", "Docker construye y guarda la imagen.", "imagen :dev"],
  ["04", "Rama main", "Despliegue en OCI", "La imagen estable se actualiza en el servidor.", "imagen :main"],
];

export default function App() {
  return (
    <main className="shell" id="inicio">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Ruta de despliegue, inicio"><b>R<span>.</span></b> ruta de despliegue</a>
        <span className="status"><i /> FLUJO PREPARADO</span>
      </header>
      <section className="hero">
        <div>
          <p className="eyebrow"><span>CI / CD</span> · UNA RUTA AUTOMATIZADA</p>
          <h1>Una entrega de código, <em>directo a tu navegador.</em></h1>
          <p className="intro">Una página ligera que recorre el camino desde una rama de Git hasta una imagen Docker publicada y lista para OCI.</p>
          <div className="actions">
            <a className="button" href="#pipeline">Explorar el pipeline <span aria-hidden="true">↗</span></a>
            <span className="stack">React <i /> Docker <i /> OCI</span>
          </div>
          <p className="note">De <code>dev</code> a <code>main</code>, con una prueba en cada entrega.</p>
        </div>
        <div className="terminal" aria-label="Ejemplo del flujo de despliegue">
          <div className="terminal-head"><span className="lights"><i /><i /><i /></span> flujo-de-entrega.log <small>SHELL</small></div>
          <div className="terminal-code">
            <p><span>01</span><b>$</b> git push origin <strong>dev</strong></p>
            <p className="muted"><span>02</span>✓ prueba automatizada aprobada</p>
            <p className="muted"><span>03</span>✓ imagen publicada: <strong>:dev</strong></p>
            <p className="space"><span>04</span></p>
            <p><span>05</span><b>$</b> git push origin <strong>main</strong></p>
            <p className="muted"><span>06</span>✓ imagen publicada: <strong>:main</strong></p>
            <p className="success"><span>07</span>✓ actualización enviada a OCI<i className="cursor" /></p>
          </div>
          <div className="terminal-foot"><i /> EJEMPLO DEL FLUJO AUTOMÁTICO</div>
        </div>
      </section>
      <section className="pipeline" id="pipeline" aria-labelledby="pipeline-title">
        <div className="section-head">
          <div><p className="eyebrow"><span>EL RECORRIDO</span> · CUATRO PASOS</p><h2 id="pipeline-title">De la rama al servidor OCI</h2></div>
          <p>El flujo comprueba el cambio, crea su imagen y la entrega al servidor.</p>
        </div>
        <ol className="steps">
          {steps.map(([number, branch, title, description, tag]) => (
            <li className="card" key={number}>
              <div className="card-num">{number}<span aria-hidden="true">↗</span></div>
              <p className="branch">{branch}</p><h3>{title}</h3>
              <p className="description">{description}</p><code>{tag}</code>
            </li>
          ))}
        </ol>
      </section>
      <footer><span>Una demo pequeña, una entrega repetible.</span><span>React <i /> Vite <i /> Docker Compose <i /> OCI</span></footer>
    </main>
  );
}