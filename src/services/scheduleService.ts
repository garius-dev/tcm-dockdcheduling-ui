import { parseISO, isBefore, startOfDay } from "date-fns";

// ============================================
// 📦 TYPESCRIPT INTERFACES (API Models)
// ============================================

export interface InvoiceFile {
  fileId: string;
  fileName: string | null;
}

export interface Schedule {
  timeSlotId: string;
  address: string | null;
  distributionCenter: string | null;
  warehouse: string | null;
  dock: string | null;
  date: string;
  time: string;
  companyClientName: string | null;
  companyClientCnpj: string | null;
  status: "PENDENTE" | "ATRASADO" | "CHECK_IN" | "EM_PROCESSO" | "FINALIZADO" | "NAO_REALIZADO" | "RETRABALHO";
  checkInAt: string | null;
  checkOutAt: string | null;
  invoiceFiles: InvoiceFile[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

// ============================================
// DADOS MOCKADOS (TEMPORÁRIO)
// TODO: Remover quando API estiver pronta
// ============================================
const INITIAL_MOCK_SCHEDULES: Schedule[] = [
  {
    timeSlotId: "550e8400-e29b-41d4-a716-446655440000",
    address: "Rua das Palmeiras, 555 - São Paulo, SP",
    distributionCenter: "CD Central SP",
    warehouse: "Armazém A2",
    dock: "Doca 1",
    date: "2025-10-01T00:00:00", // Data passada para testar ATRASADO
    time: "08:00:00",
    companyClientName: "Logística Express",
    companyClientCnpj: "99.888.777/0001-66",
    status: "PENDENTE",
    checkInAt: null,
    checkOutAt: null,
    invoiceFiles: []
  },
  {
    timeSlotId: "550e8400-e29b-41d4-a716-446655440001",
    address: "Rua das Flores, 123 - São Paulo, SP",
    distributionCenter: "CD Central SP",
    warehouse: "Armazém A1",
    dock: "Doca 3",
    date: "2025-10-08T00:00:00", // Data futura
    time: "09:00:00",
    companyClientName: "ABC Store",
    companyClientCnpj: "12.345.678/0001-90",
    status: "PENDENTE",
    checkInAt: null,
    checkOutAt: null,
    invoiceFiles: [
      { fileId: "file-001", fileName: "NF-2025-001.pdf" },
      { fileId: "file-002", fileName: "NF-2025-002.xml" }
    ]
  },
  {
    timeSlotId: "550e8400-e29b-41d4-a716-446655440002",
    address: "Av. Paulista, 1000 - São Paulo, SP",
    distributionCenter: "CD Zona Leste",
    warehouse: "Armazém B2",
    dock: "Doca 5",
    date: "2025-10-09T00:00:00", // Data futura
    time: "14:30:00",
    companyClientName: "XYZ Market",
    companyClientCnpj: "98.765.432/0001-10",
    status: "PENDENTE",
    checkInAt: null,
    checkOutAt: null,
    invoiceFiles: [
      { fileId: "file-003", fileName: "NF-2025-003.pdf" }
    ]
  },
  {
    timeSlotId: "550e8400-e29b-41d4-a716-446655440003",
    address: "Rua do Comércio, 456 - Guarulhos, SP",
    distributionCenter: "CD Guarulhos",
    warehouse: "Armazém C1",
    dock: "Doca 1",
    date: "2025-10-01T00:00:00", // Data passada
    time: "10:00:00",
    companyClientName: "Tech Solutions Ltda",
    companyClientCnpj: "11.222.333/0001-44",
    status: "FINALIZADO",
    checkInAt: "2025-10-01T09:55:00",
    checkOutAt: "2025-10-01T11:30:00",
    invoiceFiles: []
  },
  {
    timeSlotId: "550e8400-e29b-41d4-a716-446655440004",
    address: "Rua do Porto, 789 - Santos, SP",
    distributionCenter: "CD Santos",
    warehouse: "Armazém D3",
    dock: "Doca 7",
    date: "2025-09-28T00:00:00", // Data passada
    time: "08:00:00",
    companyClientName: "Logistics Pro",
    companyClientCnpj: "55.666.777/0001-88",
    status: "NAO_REALIZADO",
    checkInAt: null,
    checkOutAt: null,
    invoiceFiles: []
  }
];

const STORAGE_KEY = "schedules_data";

// Inicializar localStorage com dados mockados se não existir
const initializeStorage = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_SCHEDULES));
  }
};

// ============================================
// SERVIÇO DE AGENDAMENTOS
// ============================================
export const scheduleService = {
  /**
   * Buscar todos os agendamentos
   */
  getAllSchedules: async (): Promise<Schedule[]> => {
    // TODO: MUDAR para GET /api/schedules
    // Response: ApiResponse<Schedule[]>
    initializeStorage();
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  /**
   * Buscar agendamento por ID
   */
  getScheduleById: async (id: string): Promise<Schedule | null> => {
    // TODO: MUDAR para GET /api/schedules/:id
    // Response: ApiResponse<Schedule>
    const schedules = await scheduleService.getAllSchedules();
    return schedules.find(s => s.timeSlotId === id) || null;
  },

  /**
   * Realizar check-in em um agendamento
   */
  checkIn: async (id: string): Promise<Schedule> => {
    // TODO: MUDAR para PATCH /api/schedules/:id/check-in
    // Response: ApiResponse<Schedule>
    const schedules = await scheduleService.getAllSchedules();
    const updated = schedules.map(s => 
      s.timeSlotId === id 
        ? { ...s, status: "CHECK_IN" as const, checkInAt: new Date().toISOString() }
        : s
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('schedules-updated'));
    return updated.find(s => s.timeSlotId === id)!;
  },

  /**
   * Iniciar processo de um agendamento
   */
  startProcess: async (id: string): Promise<Schedule> => {
    // TODO: MUDAR para PATCH /api/schedules/:id/start-process
    // Response: ApiResponse<Schedule>
    const schedules = await scheduleService.getAllSchedules();
    const updated = schedules.map(s => 
      s.timeSlotId === id 
        ? { ...s, status: "EM_PROCESSO" as const }
        : s
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('schedules-updated'));
    return updated.find(s => s.timeSlotId === id)!;
  },

  /**
   * Finalizar agendamento (check-out)
   */
  finalize: async (id: string): Promise<Schedule> => {
    // TODO: MUDAR para PATCH /api/schedules/:id/finalize
    // Response: ApiResponse<Schedule>
    const schedules = await scheduleService.getAllSchedules();
    const updated = schedules.map(s => 
      s.timeSlotId === id 
        ? { ...s, status: "FINALIZADO" as const, checkOutAt: new Date().toISOString() }
        : s
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('schedules-updated'));
    return updated.find(s => s.timeSlotId === id)!;
  },

  /**
   * Marcar agendamento como não realizado
   */
  markNotRealized: async (id: string): Promise<Schedule> => {
    // TODO: MUDAR para PATCH /api/schedules/:id/mark-not-realized
    // Response: ApiResponse<Schedule>
    const schedules = await scheduleService.getAllSchedules();
    const updated = schedules.map(s => 
      s.timeSlotId === id 
        ? { ...s, status: "NAO_REALIZADO" as const }
        : s
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('schedules-updated'));
    return updated.find(s => s.timeSlotId === id)!;
  },

  /**
   * Marcar agendamento como retrabalho (voltar processo)
   */
  rework: async (id: string): Promise<Schedule> => {
    // TODO: MUDAR para PATCH /api/schedules/:id/rework
    // Response: ApiResponse<Schedule>
    const schedules = await scheduleService.getAllSchedules();
    const updated = schedules.map(s => 
      s.timeSlotId === id 
        ? { 
            ...s, 
            status: "RETRABALHO" as const,
            checkInAt: null,
            checkOutAt: null 
          }
        : s
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('schedules-updated'));
    return updated.find(s => s.timeSlotId === id)!;
  }
};

// ============================================
// UTILITÁRIOS
// ============================================

/**
 * Calcula o status real de um agendamento baseado em datas e estado atual
 */
export const getScheduleStatus = (schedule: Schedule): Schedule["status"] => {
  const scheduleDate = parseISO(schedule.date);
  const today = startOfDay(new Date());
  const isPast = isBefore(scheduleDate, today);

  // Se está finalizado ou não realizado, mantém o status
  if (schedule.status === "FINALIZADO" || schedule.status === "NAO_REALIZADO") {
    return schedule.status;
  }
  
  // Se é retrabalho, mantém o status (permite processo normal)
  if (schedule.status === "RETRABALHO") {
    return schedule.status;
  }
  
  // Se está em CHECK_IN ou EM_PROCESSO, mantém o status
  if (schedule.status === "CHECK_IN" || schedule.status === "EM_PROCESSO") {
    return schedule.status;
  }
  
  // Se é PENDENTE e a data já passou, marca como ATRASADO
  if (schedule.status === "PENDENTE" && isPast) {
    return "ATRASADO";
  }
  
  // Caso contrário, mantém o status atual
  return schedule.status;
};
