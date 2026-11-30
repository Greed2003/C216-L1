import { useState } from "react";

import { ClientForm } from "./ClientForm";
import { ClientList } from "./ClientList";

function getErrorMessage(error) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Não foi possível concluir a operação.";
}

export function ClientsView({
  clients,
  isLoading,
  loadError,
  onReload,
  onCreate,
  onUpdate,
  onDelete,
}) {
  const [editingClient, setEditingClient] = useState(null);
  const [feedback, setFeedback] = useState(null);

  async function handleSubmit(data) {
    setFeedback(null);

    try {
      if (editingClient) {
        await onUpdate(editingClient.id, data);

        setFeedback({
          type: "success",
          text: "Cliente atualizado com sucesso.",
        });
      } else {
        await onCreate(data);

        setFeedback({
          type: "success",
          text: "Cliente cadastrado com sucesso.",
        });
      }

      setEditingClient(null);

      return true;
    } catch (error) {
      setFeedback({
        type: "error",
        text: getErrorMessage(error),
      });

      return false;
    }
  }

  async function handleDelete(client) {
    setFeedback(null);

    try {
      await onDelete(client.id);

      if (editingClient?.id === client.id) {
        setEditingClient(null);
      }

      setFeedback({
        type: "success",
        text: "Cliente excluído com sucesso.",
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
          Gestão de clientes
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Clientes
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          Cadastre os solicitantes e mantenha seus dados atualizados.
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
        <ClientForm
          client={editingClient}
          onSubmit={handleSubmit}
          onCancel={() => setEditingClient(null)}
        />

        <ClientList
          clients={clients}
          isLoading={isLoading}
          error={loadError}
          onReload={onReload}
          onEdit={(client) => {
            setFeedback(null);
            setEditingClient(client);
          }}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
