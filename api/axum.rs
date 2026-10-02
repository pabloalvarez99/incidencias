// Entrypoint de Vercel: arma el Router de Axum y lo corre dentro del runtime de Vercel.
// Toda la lógica vive en src/; este archivo solo conecta las piezas.
use tower::ServiceBuilder;
use vercel_runtime::Error;
use vercel_runtime::axum::VercelLayer;

#[tokio::main]
async fn main() -> Result<(), Error> {
    incidencias::app::iniciar_logs();
    let router = incidencias::app::router();
    let app = ServiceBuilder::new()
        .layer(VercelLayer::new())
        .service(router);
    vercel_runtime::run(app).await
}
