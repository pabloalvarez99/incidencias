// Servidor local de desarrollo: corre el mismo Router de Axum en 127.0.0.1:3001 sin Vercel.
// Uso: scripts/dev.sh (carga .env.local y ejecuta cargo run --example local).
#[tokio::main]
async fn main() {
    incidencias::app::iniciar_logs();
    let puerto = std::env::var("PUERTO").unwrap_or_else(|_| "3001".into());
    let listener = tokio::net::TcpListener::bind(format!("127.0.0.1:{puerto}"))
        .await
        .expect("el puerto debe estar libre");
    tracing::info!("API local en http://127.0.0.1:{puerto}");
    axum::serve(listener, incidencias::app::router())
        .await
        .expect("el servidor no debería caerse");
}
