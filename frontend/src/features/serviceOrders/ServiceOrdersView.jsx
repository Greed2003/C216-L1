import { useMemo, useState } from "react";

import { ServiceOrderFilters } from "./ServiceOrderFilters";
import { ServiceOrderForm } from "./ServiceOrderForm";
import { ServiceOrderList } from "./ServiceOrderList";

const EMPTY_FILTERS = {
  clientId: "",
  status: "",
  priority: "",
};

function getErrorMessage(error) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Não foi possível concluir a operação.";
}

export function ServiceOrdersView({
  serviceOrders,
  clients,
  isLoading,
  loadError,
  onReload,
  onCreate,
  onUpdate,
  onDelete,
  onChangeStatus,
}) {
  const [editingServiceOrder, setEditingServiceOrder] = useState(null);

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [feedback, setFeedback] = useState(null);

  const filteredServiceOrders = useMemo(
    () =>
      serviceOrders.filter((serviceOrder) => {
        const matchesClient =
          !filters.clientId ||
          String(serviceOrder.client_id) === filters.clientId;

        const matchesStatus =
          !filters.status || serviceOrder.status === filters.status;

        const matchesPriority =
          !filters.priority || serviceOrder.priority === filters.priority;

        return matchesClient && matchesStatus && matchesPriority;
      }),
    [serviceOrders, filters],
  );

  async function handleSubmit(data) {
    setFeedback(null);

    try {
      if (editingServiceOrder) {
        await onUpdate(editingServiceOrder.id, data);

        setFeedback({
          type: "success",
          text: "Ordem atualizada com sucesso.",
        });
      } else {
        await onCreate(data);

        setFeedback({
          type: "success",
          text: "Ordem cadastrada com sucesso.",
        });
      }

      setEditingServiceOrder(null);

      return true;
    } catch (error) {
      setFeedback({
        type: "error",
        text: getErrorMessage(error),
      });

      return false;
    }
  }

  async function handleStatusChange(serviceOrder, status) {
    setFeedback(null);

    try {
      await onChangeStatus(serviceOrder.id, status);

      setFeedback({
        type: "success",
        text: "Status atualizado com sucesso.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text: getErrorMessage(error),
      });
    }
  }

  async function handleDelete(serviceOrder) {
    setFeedback(null);

    try {
      await onDelete(serviceOrder.id);

      if (editingServiceOrder?.id === serviceOrder.id) {
        setEditingServiceOrder(null);
      }

      setFeedback({
        type: "success",
        text: "Ordem excluída com sucesso.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text: getErrorMessage(error),
      });
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          Gestão de atendimentos
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Ordens de serviço
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          Cadastre, filtre e acompanhe cada atendimento até sua conclusão.
        </p>
      </section>

      {feedback && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "error"
              ? "rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-medium text-red-700"
              : "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-medium text-emerald-700"
          }
        >
          {feedback.text}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <ServiceOrderForm
          serviceOrder={editingServiceOrder}
          clients={clients}
          onSubmit={handleSubmit}
          onCancel={() => setEditingServiceOrder(null)}
        />

        <div className="space-y-6">
          <ServiceOrderFilters
            filters={filters}
            clients={clients}
            onChange={setFilters}
            onClear={() => setFilters(EMPTY_FILTERS)}
          />

          <ServiceOrderList
            serviceOrders={filteredServiceOrders}
            clients={clients}
            isLoading={isLoading}
            error={loadError}
            onReload={onReload}
            onEdit={(serviceOrder) => {
              setFeedback(null);
              setEditingServiceOrder(serviceOrder);
            }}
            onDelete={handleDelete}
            onChangeStatus={handleStatusChange}
          />
        </div>
      </div>
    </div>
  );
}
