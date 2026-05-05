import React, { createContext, useContext, useState, useEffect } from 'react';
import { Patient, Professional, Appointment, Room, ActiveProfessional, ClinicalDocument, FinanceTitle, PayableTitle } from '../types';

interface ClinicContextType {
  patients: Patient[];
  professionals: Professional[];
  appointments: Appointment[];
  rooms: Room[];
  activeSchedule: ActiveProfessional[];
  documents: ClinicalDocument[];
  financeTitles: FinanceTitle[];
  payableTitles: PayableTitle[];
  addPatient: (patient: Omit<Patient, 'id' | 'createdAt'>) => void;
  updatePatient: (id: string, patient: Partial<Omit<Patient, 'id' | 'createdAt'>>) => void;
  addProfessional: (professional: Omit<Professional, 'id'>) => void;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'paymentStatus' | 'status'>, financeInfo?: { amount: number; description: string }) => void;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  addRoom: (room: Omit<Room, 'id'>) => void;
  enableProfessional: (professionalId: string, roomId: string, date: string) => void;
  disableProfessional: (id: string) => void;
  updateProfessionalScheduleStatus: (id: string, status: 'active' | 'cancelled') => void;
  addDocument: (doc: Omit<ClinicalDocument, 'id' | 'date'>) => void;
  payTitle: (titleId: string, paymentData: { totalPaid: number; methods: { method: string; amount: number }[] }) => void;
  addPayableTitle: (title: Omit<PayableTitle, 'id' | 'createdAt' | 'status'>) => void;
  payPayableTitle: (titleId: string, paymentData: { paymentDate: string; methods: { method: string; amount: number }[] }) => void;
}

const ClinicContext = createContext<ClinicContextType | undefined>(undefined);

export function ClinicProvider({ children }: { children: React.ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [activeSchedule, setActiveSchedule] = useState<ActiveProfessional[]>([]);
  const [documents, setDocuments] = useState<ClinicalDocument[]>([]);
  const [financeTitles, setFinanceTitles] = useState<FinanceTitle[]>([]);
  const [payableTitles, setPayableTitles] = useState<PayableTitle[]>([]);


  // Initial mock data
  useEffect(() => {
    const mockProfs: Professional[] = [
      { id: 'doc1', name: 'Dr. Roberto Santos', specialty: 'Cardiologia', crm: '12345/SP', phone: '(11) 98888-7777', email: 'roberto@medcenter.com' },
      { id: 'doc2', name: 'Dra. Ana Costa', specialty: 'Dermatologia', crm: '54321/SP', phone: '(11) 97777-6666', email: 'ana@medcenter.com' },
    ];
    setProfessionals(mockProfs);

    const mockRooms: Room[] = [
      { id: 'sala1', name: 'Consultório 01', location: 'Ala Sul, 1º Andar' },
      { id: 'sala2', name: 'Consultório 02', location: 'Ala Sul, 1º Andar' },
    ];
    setRooms(mockRooms);
    
    const mockPts: Patient[] = [
      { id: 'p1', name: 'Maria Oliveira da Silva', birthDate: '1985-10-12', phone: '(11) 96666-5555', email: 'maria@email.com', cpf: '123.456.789-00', motherName: 'Ana Oliveira', createdAt: Date.now() },
      { id: 'p2', name: 'João Pereira', birthDate: '1990-05-20', phone: '(11) 95555-4444', email: 'joao@email.com', cpf: '987.654.321-11', motherName: 'Letícia Pereira', createdAt: Date.now() },
    ];
    setPatients(mockPts);

    const mockFinance: FinanceTitle[] = [
      { 
        id: 'f1', 
        patientName: 'Maria Oliveira da Silva', 
        description: 'Consulta Cardiológica', 
        specialty: 'Cardiologia', 
        value: 250, 
        status: 'paid', 
        createdAt: Date.now() - 86400000, 
        paidAt: Date.now() - 82800000, 
        totalPaid: 250, 
        paymentMethods: [{ method: 'PIX', amount: 250 }] 
      },
      { 
        id: 'f2', 
        patientName: 'João Pereira', 
        description: 'Limpeza de Pele', 
        specialty: 'Dermatologia', 
        value: 120, 
        status: 'pending', 
        createdAt: Date.now() - 3600000 
      },
    ];
    setFinanceTitles(mockFinance);

    const mockPayable: PayableTitle[] = [
      {
        id: 'py1',
        destination: 'Manutenção de Equipamentos',
        description: 'Reparo Ar Condicionado',
        identifier: 'CR-99887',
        value: 450,
        dueDate: new Date().toISOString().split('T')[0],
        status: 'paid',
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMethods: [{ method: 'À vista', amount: 450 }],
        createdAt: Date.now() - 172800000
      }
    ];
    setPayableTitles(mockPayable);

    const mockApps: Appointment[] = [
      { 
        id: 'a1', 
        patientId: 'p1', 
        professionalId: 'doc1', 
        patientName: 'Maria Oliveira da Silva', 
        professionalName: 'Dr. Roberto Santos', 
        time: '14:00', 
        status: 'waiting', 
        date: new Date().toISOString().split('T')[0], 
        createdAt: Date.now() - 3600000,
        isReturn: false,
        paymentStatus: 'paid'
      }
    ];
    setAppointments(mockApps);
  }, []);

  const addPatient = (p: Omit<Patient, 'id' | 'createdAt'>) => {
    const newPatient: Patient = {
      ...p,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now()
    };
    setPatients(prev => [newPatient, ...prev]);
  };

  const updatePatient = (id: string, updates: Partial<Omit<Patient, 'id' | 'createdAt'>>) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const addProfessional = (p: Omit<Professional, 'id'>) => {
    const newProf: Professional = {
      ...p,
      id: Math.random().toString(36).substr(2, 9),
    };
    setProfessionals(prev => [newProf, ...prev]);
  };

  const addAppointment = (
    a: Omit<Appointment, 'id' | 'createdAt' | 'paymentStatus' | 'status'>,
    financeInfo?: { amount: number; description: string }
  ) => {
    const appointmentId = Math.random().toString(36).substr(2, 9);
    const newApp: Appointment = {
      ...a,
      id: appointmentId,
      status: 'waiting',
      paymentStatus: a.isReturn ? 'exempt' : 'pending',
      createdAt: Date.now()
    };

    setAppointments(prev => [newApp, ...prev]);

    if (!a.isReturn && financeInfo) {
      const newTitle: FinanceTitle = {
        id: Math.random().toString(36).substr(2, 9),
        appointmentId: appointmentId,
        patientId: a.patientId,
        patientName: a.patientName,
        description: financeInfo.description,
        specialty: a.specialty || 'Geral',
        value: financeInfo.amount,
        status: 'pending',
        createdAt: Date.now()
      };
      setFinanceTitles(prev => [newTitle, ...prev]);
    }
  };

  const payTitle = (titleId: string, paymentData: { totalPaid: number; methods: { method: string; amount: number }[] }) => {
    setFinanceTitles(prev => prev.map(t => {
      if (t.id === titleId) {
        setAppointments(apps => apps.map(a => a.id === t.appointmentId ? { ...a, paymentStatus: 'paid' } : a));
        return {
          ...t,
          status: 'paid',
          paidAt: Date.now(),
          totalPaid: paymentData.totalPaid,
          paymentMethods: paymentData.methods
        };
      }
      return t;
    }));
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status']) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const addRoom = (room: Omit<Room, 'id'>) => {
    const newRoom: Room = {
      ...room,
      id: Math.random().toString(36).substr(2, 9),
    };
    setRooms(prev => [...prev, newRoom]);
  };

  const enableProfessional = (professionalId: string, roomId: string, date: string) => {
    const prof = professionals.find(p => p.id === professionalId);
    const room = rooms.find(r => r.id === roomId);
    
    if (prof && room) {
      const active: ActiveProfessional = {
        id: Math.random().toString(36).substr(2, 9),
        professionalId,
        roomId,
        professionalName: prof.name,
        roomName: room.name,
        specialty: prof.specialty,
        date,
        status: 'active'
      };
      setActiveSchedule(prev => [...prev, active]);
    }
  };

  const disableProfessional = (id: string) => {
    setActiveSchedule(prev => prev.filter(p => p.id !== id));
  };

  const updateProfessionalScheduleStatus = (id: string, status: 'active' | 'cancelled') => {
    setActiveSchedule(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  };

  const addDocument = (doc: Omit<ClinicalDocument, 'id' | 'date'>) => {
    const newDoc: ClinicalDocument = {
      ...doc,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString()
    };
    setDocuments(prev => [newDoc, ...prev]);
  };

  const addPayableTitle = (t: Omit<PayableTitle, 'id' | 'createdAt' | 'status'>) => {
    const newTitle: PayableTitle = {
      ...t,
      id: Math.random().toString(36).substr(2, 9),
      status: 'pending',
      createdAt: Date.now()
    };
    setPayableTitles(prev => [newTitle, ...prev]);
  };

  const payPayableTitle = (titleId: string, paymentData: { paymentDate: string; methods: { method: string; amount: number }[] }) => {
    setPayableTitles(prev => prev.map(t => 
      t.id === titleId 
        ? { ...t, status: 'paid', paymentDate: paymentData.paymentDate, paymentMethods: paymentData.methods } 
        : t
    ));
  };

  return (
    <ClinicContext.Provider value={{ 
      patients, 
      professionals, 
      appointments, 
      rooms,
      activeSchedule,
      documents,
      financeTitles,
      payableTitles,
      addPatient, 
      updatePatient,
      addProfessional, 
      addAppointment,
      updateAppointmentStatus,
      addRoom,
      enableProfessional,
      disableProfessional,
      updateProfessionalScheduleStatus,
      payTitle,
      addPayableTitle,
      payPayableTitle,
      addDocument
    }}>

      {children}
    </ClinicContext.Provider>
  );
}

export function useClinic() {
  const context = useContext(ClinicContext);
  if (context === undefined) {
    throw new Error('useClinic must be used within a ClinicProvider');
  }
  return context;
}
