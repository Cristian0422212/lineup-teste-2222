export enum OperationStatus {
  PLANNED = 'PLANNED',
  ALONGSIDE = 'ALONGSIDE',
  COMPLETED = 'COMPLETED',
  DELAYED = 'DELAYED',
  ANCHORED = 'ANCHORED',
  EXPECTED = 'EXPECTED'
}

// Helper to translate status for display
export const StatusLabels: Record<OperationStatus, string> = {
  [OperationStatus.PLANNED]: 'Planejado',
  [OperationStatus.ALONGSIDE]: 'Atracado',
  [OperationStatus.COMPLETED]: 'Concluído',
  [OperationStatus.DELAYED]: 'Atrasado',
  [OperationStatus.ANCHORED]: 'Fundeado',
  [OperationStatus.EXPECTED]: 'Esperado'
};

export enum Berth {
  BERTH_SOUTH = 'Berço Sul',
  BERTH_NORTH = 'Berço Norte'
}

export interface Product {
  name: string;
  quantity: string;
}

export interface Operation {
  id: string;
  shipName: string;
  shipType: string; // Category na imagem (Handysize, Panamax)
  berth: Berth;
  eta: string; // Estimated Time of Arrival (Novo)
  startTime: string; // ETB
  endTime: string; // ETC
  status: OperationStatus;
  cargo?: string;
  quantity?: string; // Novo
  products?: Product[];
  draft?: string; // Novo (Calado)
  consignee?: string; // Novo
  agent?: string; // Novo
  notes?: string;
}

export interface DayViewProps {
  date: Date;
  operations: Operation[];
  onOperationClick: (op: Operation) => void;
}