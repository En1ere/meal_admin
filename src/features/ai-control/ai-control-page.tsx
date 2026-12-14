export function AiControlPage() {
    return (
        <main id="main" className="page-shell">
            <section className="sessions-panel" role="status">
                <h1>AI-контур временно отключён</h1>
                <p>
                    Мониторинг и управление AI-функциями недоступны. Админка не отправляет запросы к AI-контуру, пока
                    функциональность отключена на уровне продукта.
                </p>
            </section>
        </main>
    );
}
