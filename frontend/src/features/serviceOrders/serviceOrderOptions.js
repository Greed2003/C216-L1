export const priorityOptions = [
  { value: "baixa", label: "Baixa" },
  { value: "media", label: "Média" },
  { value: "alta", label: "Alta" },
];

export const statusOptions = [
  { value: "aberta", label: "Aberta" },
  {
    value: "em_andamento",
    label: "Em andamento",
  },
  { value: "concluida", label: "Concluída" },
  { value: "cancelada", label: "Cancelada" },
];

export const priorityLabels = Object.fromEntries(
  priorityOptions.map((option) => [option.value, option.label]),
);

export const statusLabels = Object.fromEntries(
  statusOptions.map((option) => [option.value, option.label]),
);

export const statusActions = {
  aberta: [
    {
      status: "em_andamento",
      label: "Iniciar",
    },
    {
      status: "cancelada",
      label: "Cancelar",
    },
  ],
  em_andamento: [
    {
      status: "concluida",
      label: "Concluir",
    },
    {
      status: "cancelada",
      label: "Cancelar",
    },
  ],
  concluida: [],
  cancelada: [],
};

export const statusStyles = {
  aberta: "bg-amber-50 text-amber-700",
  em_andamento: "bg-blue-50 text-blue-700",
  concluida: "bg-emerald-50 text-emerald-700",
  cancelada: "bg-slate-100 text-slate-600",
};

export const priorityStyles = {
  baixa: "bg-slate-100 text-slate-600",
  media: "bg-violet-50 text-violet-700",
  alta: "bg-red-50 text-red-700",
};
