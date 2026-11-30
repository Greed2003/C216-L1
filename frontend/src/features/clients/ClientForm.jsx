import { useEffect, useState } from "react";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
};

export function ClientForm({ client, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name,
        email: client.email,
        phone: client.phone,
      });
      return;
    }

    setFormData(EMPTY_FORM);
  }, [client]);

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

    try {
      const wasSuccessful = await onSubmit(formData);

      if (wasSuccessful) {
        setFormData(EMPTY_FORM);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const isEditing = client !== null;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          {isEditing ? "Editar cliente" : "Novo cliente"}
        </p>

        <h2 className="mt-2 text-xl font-bold text-slate-950">
          {isEditing
            ? "Atualize os dados do cliente"
            : "Cadastre um solicitante"}
        </h2>
      </div>

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="client-name"
            className="block text-sm font-semibold text-slate-700"
          >
            Nome
          </label>

          <input
            id="client-name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            minLength={2}
            maxLength={120}
            required
            autoComplete="name"
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="client-email"
            className="block text-sm font-semibold text-slate-700"
          >
            E-mail
          </label>

          <input
            id="client-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="email"
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="client-phone"
            className="block text-sm font-semibold text-slate-700"
          >
            Telefone
          </label>

          <input
            id="client-phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            minLength={8}
            maxLength={30}
            required
            autoComplete="tel"
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Salvando..."
            : isEditing
              ? "Salvar alterações"
              : "Cadastrar cliente"}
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
