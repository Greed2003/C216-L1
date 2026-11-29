import { EmptyState } from "../../components/EmptyState";

export function ClientList({
  clients,
  isLoading,
  error,
  onReload,
  onEdit,
  onDelete,
}) {
  if (isLoading) {
    return (
      <section
        role="status"
        className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm"
      >
        Carregando clientes...
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <p role="alert" className="font-semibold text-red-700">
          {error}
        </p>

        <button
          type="button"
          onClick={onReload}
          className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
        >
          Tentar novamente
        </button>
      </section>
    );
  }

  if (clients.length === 0) {
    return (
      <EmptyState
        title="Nenhum cliente cadastrado"
        description="Utilize o formulário para cadastrar o primeiro cliente."
      />
    );
  }

  return (
    <section aria-labelledby="clients-list-title">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Clientes cadastrados
          </p>

          <h2
            id="clients-list-title"
            className="mt-2 text-xl font-bold text-slate-950"
          >
            Lista de clientes
          </h2>
        </div>

        <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
          {clients.length}
        </span>
      </div>

      <div className="mt-5 space-y-3">
        {clients.map((client) => (
          <article
            key={client.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="font-bold text-slate-950">{client.name}</h3>

                <p className="mt-1 text-sm text-slate-600">{client.email}</p>

                <p className="mt-1 text-sm text-slate-500">{client.phone}</p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label={`Editar ${client.name}`}
                  onClick={() => onEdit(client)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Editar
                </button>

                <button
                  type="button"
                  aria-label={`Excluir ${client.name}`}
                  onClick={() => onDelete(client)}
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                >
                  Excluir
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
