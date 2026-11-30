import { useEffect, useState } from "react";

import { priorityOptions } from "./serviceOrderOptions";

const EMPTY_FORM = {
  client_id: "",
  title: "",
  description: "",
  priority: "media",
};

export function ServiceOrderForm({
  serviceOrder,
  clients,
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = serviceOrder !== null;
  const hasClients = clients.length > 0;

  useEffect(() => {
    if (serviceOrder) {
      setFormData({
        client_id: String(serviceOrder.client_id),
        title: serviceOrder.title,
        description: serviceOrder.description,
        priority: serviceOrder.priority,
      });
      return;
    }

    setFormData({
      ...EMPTY_FORM,
      client_id: clients[0] ? String(clients[0].id) : "",
    });
  }, [serviceOrder, clients]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);

    const editableFields = {
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
    };

    const payload = isEditing
      ? editableFields
      : {
          ...editableFields,
          client_id: Number(formData.client_id),
        };

    try {
      const wasSuccessful = await onSubmit(payload);

      if (wasSuccessful) {
        setFormData({
          ...EMPTY_FORM,
          client_id: clients[0] ? String(clients[0].id) : "",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  let submitLabel = isEditing ? "Salvar alterações" : "Cadastrar ordem";

  if (isSubmitting) {
    submitLabel = "Salvando...";
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          {isEditing ? "Editar ordem" : "Nova ordem"}
        </p>

        <h2 className="mt-2 text-xl font-bold text-slate-950">
          {isEditing
            ? "Atualize os dados do atendimento"
            : "Cadastre uma ordem de serviço"}
        </h2>
      </div>

      {!hasClients && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700"
        >
          Cadastre pelo menos um cliente antes de abrir uma ordem.
        </p>
      )}

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="service-order-client"
            className="block text-sm font-semibold text-slate-700"
          >
            Cliente
          </label>

          <select
            id="service-order-client"
            name="client_id"
            value={formData.client_id}
            onChange={handleChange}
            disabled={isEditing || !hasClients}
            required
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
          >
            {!hasClients && <option value="">Nenhum cliente disponível</option>}

            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="service-order-title"
            className="block text-sm font-semibold text-slate-700"
          >
            Título
          </label>

          <input
            id="service-order-title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            minLength={3}
            maxLength={160}
            required
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="service-order-description"
            className="block text-sm font-semibold text-slate-700"
          >
            Descrição
          </label>

          <textarea
            id="service-order-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            minLength={5}
            maxLength={2000}
            rows={5}
            required
            className="mt-2 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="service-order-priority"
            className="block text-sm font-semibold text-slate-700"
          >
            Prioridade da ordem
          </label>

          <select
            id="service-order-priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSubmitting || !hasClients}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitLabel}
        </button>

        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Cancelar edição
          </button>
        )}
      </div>
    </form>
  );
}
