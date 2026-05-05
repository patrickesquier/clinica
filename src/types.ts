export interface Patient {
  id: string;
  name: string;
  birthDate: string;
  phone: string;
  email: string;
  cpf: string;
  motherName?: string;
  fatherName?: string;
  createdAt: number;
}

export interface Professional {
  id: string;
  name: string;
  specialty: string;
  crm: string;
  phone: string;
  email: string;
  color?: string;
}

export interface Room {
  id: string;
  name: string;
  specialty?: string;
  location?: string;
}

export interface ActiveProfessional {
  id: string;
  professionalId: string;
  roomId: string;
  professionalName: string;
  roomName: string;
  specialty: string;
  date: string;
  status: 'active' | 'cancelled';
}

export interface Appointment {
  id: string;
  patientId: string;
  professionalId: string;
  patientName: string;
  professionalName: string;
  time: string;
  status: 'waiting' | 'in-progress' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'exempt';
  isReturn: boolean;
  date: string;
  specialty?: string;
  createdAt: number;
}

export interface PaymentMethod {
  method: string;
  amount: number;
}

export interface FinanceTitle {
  id: string;
  appointmentId?: string;
  patientId?: string;
  patientName: string;
  description: string;
  specialty: string;
  value: number;
  status: 'pending' | 'paid';
  createdAt: number;
  paidAt?: number;
  totalPaid?: number;
  paymentMethods?: PaymentMethod[];
}

export interface PayableTitle {
  id: string;
  destination: string; 
  description: string;
  identifier: string; // CPF, CNPJ or Reg
  value: number;
  dueDate: string;
  paymentDate?: string;
  status: 'pending' | 'paid';
  paymentMethods?: PaymentMethod[];
  observations?: string;
  createdAt: number;
}

export type MenuId = 
  | 'recepcao' 
  | 'agenda' 
  | 'equipe' 
  | 'documentos' 
  | 'pacientes' 
  | 'profissionais' 
  | 'financeiro' 
  | 'contas-pagar' 
  | 'fluxo-caixa' 
  | 'usuarios';

export interface ClinicalDocument {
  id: string;
  type: 'laudo-ginecologico' | 'encaminhamento' | 'receituario';
  patientId: string;
  patientName: string;
  professionalId: string;
  professionalName: string;
  date: string;
  data: any; // Form specific data
  linkedToAppointment: boolean;
}

