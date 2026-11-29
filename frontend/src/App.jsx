import { useCallback, useEffect, useState } from "react";

import { SummaryCard } from "./components/SummaryCard";
import { ClientsView } from "./features/clients/ClientsView";
import { ServiceOrdersView } from "./features/serviceOrders/ServiceOrdersView";
import {
  createClient,
  deleteClient,
  listClients,
  updateClient,
} from "./services/clients";
import {
  changeServiceOrderStatus,
  createServiceOrder,
  deleteServiceOrder,
  listServiceOrders,
  updateServiceOrder,
} from "./services/serviceOrders";

const navigationItems = [
  { id: "dashboard", label: "Visão geral" },
  { id: "clients", label: "Clientes" },
  {
    id: "service-orders",
    label: "Ordens de serviço",
  },
];

function countOrdersByStatus(serviceOrders, status) {
  return serviceOrders.filter((serviceOrder) => serviceOrder.status === status)
    .length;
}

function getSummaryCards(clientCount, serviceOrders) {
  return [
    {
      label: "Ordens abertas",
      value: countOrdersByStatus(serviceOrders, "aberta"),
      description: "Aguardando início do atendimento",
    },
    {
      label: "Em andamento",
      value: countOrdersByStatus(serviceOrders, "em_andamento"),
      description: "Atendimentos em execução",
    },
    {
      label: "Concluídas",
      value: countOrdersByStatus(serviceOrders, "concluida"),
      description: "Serviços finalizados",
    },
    {
      label: "Clientes",
      value: clientCount,
      description: "Clientes cadastrados",
    },
  ];
}

function DashboardView({ clientCount, serviceOrders }) {
  const summaryCards = getSummaryCards(clientCount, serviceOrders);

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          Painel de controle
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Visão geral dos atendimentos
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          Acompanhe clientes, prioridades e a situação das ordens de serviço.
        </p>
      </section>

      <section
        aria-label="Resumo do sistema"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((card) => (
          <SummaryCard
            key={card.label}
            label={card.label}
            value={card.value}
            description={card.description}
          />
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl bg-blue-600 p-6 text-white shadow-sm">
          <p className="text-sm font-semibold text-blue-100">Clientes</p>

          <h2 className="mt-2 text-xl font-bold">Cadastre os solicitantes</h2>

          <p className="mt-3 text-sm leading-6 text-blue-100">
            Mantenha nome, email e telefone disponíveis para abrir novas ordens.
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">
            Ordens de serviço
          </p>

          <h2 className="mt-2 text-xl font-bold text-slate-900">
            Controle todo o atendimento
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Defina a prioridade e acompanhe cada ordem até sua conclusão.
          </p>
        </article>
      </section>
    </div>
  );
}

export function App() {
  const [activeView, setActiveView] = useState("dashboard");

  const [clients, setClients] = useState([]);
  const [clientsLoading, setClientsLoading] = useState(true);
  const [clientsError, setClientsError] = useState("");

  const [serviceOrders, setServiceOrders] = useState([]);
  const [serviceOrdersLoading, setServiceOrdersLoading] = useState(true);
  const [serviceOrdersError, setServiceOrdersError] = useState("");

  const loadClients = useCallback(async () => {
    setClientsLoading(true);
    setClientsError("");

    try {
      const loadedClients = await listClients();
      setClients(loadedClients);
    } catch (error) {
      setClientsError(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar os clientes.",
      );
    } finally {
      setClientsLoading(false);
    }
  }, []);

  const loadServiceOrders = useCallback(async () => {
    setServiceOrdersLoading(true);
    setServiceOrdersError("");

    try {
      const loadedOrders = await listServiceOrders();

      setServiceOrders(loadedOrders);
    } catch (error) {
      setServiceOrdersError(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar as ordens.",
      );
    } finally {
      setServiceOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadClients();
    void loadServiceOrders();
  }, [loadClients, loadServiceOrders]);

  async function handleCreateClient(data) {
    const createdClient = await createClient(data);

    setClients((currentClients) => [...currentClients, createdClient]);

    return createdClient;
  }

  async function handleUpdateClient(clientId, data) {
    const updatedClient = await updateClient(clientId, data);

    setClients((currentClients) =>
      currentClients.map((client) =>
        client.id === clientId ? updatedClient : client,
      ),
    );

    return updatedClient;
  }

  async function handleDeleteClient(clientId) {
    await deleteClient(clientId);

    setClients((currentClients) =>
      currentClients.filter((client) => client.id !== clientId),
    );
  }

  async function handleCreateServiceOrder(data) {
    const createdOrder = await createServiceOrder(data);

    setServiceOrders((currentOrders) => [...currentOrders, createdOrder]);

    return createdOrder;
  }

  async function handleUpdateServiceOrder(serviceOrderId, data) {
    const updatedOrder = await updateServiceOrder(serviceOrderId, data);

    setServiceOrders((currentOrders) =>
      currentOrders.map((serviceOrder) =>
        serviceOrder.id === serviceOrderId ? updatedOrder : serviceOrder,
      ),
    );

    return updatedOrder;
  }

  async function handleChangeServiceOrderStatus(serviceOrderId, status) {
    const updatedOrder = await changeServiceOrderStatus(serviceOrderId, status);

    setServiceOrders((currentOrders) =>
      currentOrders.map((serviceOrder) =>
        serviceOrder.id === serviceOrderId ? updatedOrder : serviceOrder,
      ),
    );

    return updatedOrder;
  }

  async function handleDeleteServiceOrder(serviceOrderId) {
    await deleteServiceOrder(serviceOrderId);

    setServiceOrders((currentOrders) =>
      currentOrders.filter(
        (serviceOrder) => serviceOrder.id !== serviceOrderId,
      ),
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-800 bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
              Projeto Final — C216
            </p>

            <p className="mt-1 text-xl font-bold">
              Gestão de Ordens de Serviço
            </p>
          </div>

          <nav
            aria-label="Navegação principal"
            className="flex flex-wrap gap-2"
          >
            {navigationItems.map((item) => {
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setActiveView(item.id)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {activeView === "dashboard" && (
          <DashboardView
            clientCount={clients.length}
            serviceOrders={serviceOrders}
          />
        )}

        {activeView === "clients" && (
          <ClientsView
            clients={clients}
            isLoading={clientsLoading}
            loadError={clientsError}
            onReload={loadClients}
            onCreate={handleCreateClient}
            onUpdate={handleUpdateClient}
            onDelete={handleDeleteClient}
          />
        )}

        {activeView === "service-orders" && (
          <ServiceOrdersView
            serviceOrders={serviceOrders}
            clients={clients}
            isLoading={serviceOrdersLoading}
            loadError={serviceOrdersError}
            onReload={loadServiceOrders}
            onCreate={handleCreateServiceOrder}
            onUpdate={handleUpdateServiceOrder}
            onDelete={handleDeleteServiceOrder}
            onChangeStatus={handleChangeServiceOrderStatus}
          />
        )}
      </main>
    </div>
  );
}

export default App;
