import { EmptyState } from "../../components/EmptyState";
import {
  priorityLabels,
  priorityStyles,
  statusActions,
  statusLabels,
  statusStyles,
} from "./serviceOrderOptions";

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function formatDateTime(value) {
  return dateTimeFormatter.format(new Date(value));
}

function getActionClass(targetStatus) {
  if (targetStatus === "cancelada") {
    return "border-red-200 text-red-700 hover:bg-red-50";
  }

  if (targetStatus === "concluida") {
    return "border-emerald-200 text-emerald-700 hover:bg-emerald-50";
  }

  return "border-blue-200 text-blue-700 hover:bg-blue-50";
}

export function ServiceOrderList({
  serviceOrders,
  clients,
  isLoading,
  error,
  onReload,
  onEdit,
  onDelete,
  onChangeStatus,
}) {
  const clientsById = new Map(clients.map((client) => [client.id, client]));

  if (isLoading) {
    return (
      <section
        role="status"
        className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm"
      >
        Carregando ordens de serviço...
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

  if (serviceOrders.length === 0) {
    return (
      <EmptyState
        title="Nenhuma ordem cadastrada"
        description="Cadastre uma ordem ou altere os filtros utilizados."
      />
    );
  }

  return (
    <section aria-labelledby="service-orders-list-title">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Atendimentos cadastrados
          </p>

          <h2
            id="service-orders-list-title"
            className="mt-2 text-xl font-bold text-slate-950"
          >
            Lista de ordens
          </h2>
        </div>

        <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
          {serviceOrders.length}
        </span>
      </div>

      <div className="mt-5 space-y-4">
        {serviceOrders.map((serviceOrder) => {
          const client = clientsById.get(serviceOrder.client_id);

          const actions = statusActions[serviceOrder.status] ?? [];

          const titleId = `service-order-title-${serviceOrder.id}`;

          return (
            <article
              key={serviceOrder.id}
              aria-labelledby={titleId}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[serviceOrder.status]
                      }`}
                    >
                      {statusLabels[serviceOrder.status]}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        priorityStyles[serviceOrder.priority]
                      }`}
                    >
                      Prioridade {priorityLabels[serviceOrder.priority]}
                    </span>
                  </div>

                  <h3
                    id={titleId}
                    className="mt-4 text-lg font-bold text-slate-950"
                  >
                    {serviceOrder.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {serviceOrder.description}
                  </p>

                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-semibold text-slate-700">Cliente</dt>
                      <dd className="mt-1 text-slate-500">
                        {client?.name ?? "Cliente não localizado"}
                      </dd>
                    </div>

                    <div>
                      <dt className="font-semibold text-slate-700">
                        Aberta em
                      </dt>
                      <dd className="mt-1 text-slate-500">
                        {formatDateTime(serviceOrder.opened_at)}
                      </dd>
                    </div>

                    {serviceOrder.completed_at && (
                      <div>
                        <dt className="font-semibold text-slate-700">
                          Concluída em
                        </dt>
                        <dd className="mt-1 text-slate-500">
                          {formatDateTime(serviceOrder.completed_at)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="flex flex-wrap gap-2 xl:max-w-xs xl:justify-end">
                  {actions.map((action) => (
                    <button
                      key={action.status}
                      type="button"
                      aria-label={`${action.label} ${serviceOrder.title}`}
                      onClick={() =>
                        onChangeStatus(serviceOrder, action.status)
                      }
                      className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${getActionClass(
                        action.status,
                      )}`}
                    >
                      {action.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    aria-label={`Editar ${serviceOrder.title}`}
                    onClick={() => onEdit(serviceOrder)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    aria-label={`Excluir ${serviceOrder.title}`}
                    onClick={() => onDelete(serviceOrder)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
