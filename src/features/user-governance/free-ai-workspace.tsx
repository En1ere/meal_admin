export function FreeAiWorkspace({ id }: { id: string }) {
    return (
        <section className="sessions-panel" data-user-id={id} role="status">
            <h2>AI-квота временно отключена</h2>
            <p>Просмотр баланса и выдача пробной AI-квоты недоступны, пока AI-функциональность отключена.</p>
        </section>
    );
}
