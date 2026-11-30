import { priorityOptions, statusOptions } from "./serviceOrderOptions";

export function ServiceOrderFilters({ filters, clients, onChange, onClear }) {
  function handleChange(event) {
    const { name, value } = event.target;

    onChange({
      ...filters,
      [name]: value,
    });
  }

  return (
    <section
      aria-label="Filtros das ordens"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="filter-client"
            className="block text-sm font-semibold text-slate-700"
          >
            Filtrar por cliente
          </label>

          <select
            id="filter-client"
            name="clientId"
            value={filters.clientId}
            onChange={handleChange}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900"
          >
            <option value="">Todos</option>

            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-status"
            className="block text-sm font-semibold text-slate-700"
          >
            Filtrar por status
          </label>

          <select
            id="filter-status"
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900"
          >
            <option value="">Todos</option>

            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-priority"
            className="block text-sm font-semibold text-slate-700"
          >
            Filtrar por prioridade
          </label>

          <select
            id="filter-priority"
            name="priority"
            value={filters.priority}
            onChange={handleChange}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900"
          >
            <option value="">Todas</option>

            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={onClear}
        className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-800"
      >
        Limpar filtros
      </button>
    </section>
  );
}
