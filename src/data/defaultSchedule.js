import { v4 as uuidv4 } from 'uuid';

export const defaultContacts = [
  { id: uuidv4(), number: "(91) 99239593" },
  { id: uuidv4(), number: "(91) 992120267" }
];

export const defaultSchedule = {
  segunda: [
    { id: uuidv4(), name: "Dra. Débora", specialty: "Ortodontia", procedures: ["Aparelho odontológico"] },
    { id: uuidv4(), name: "Dra. Jamires", specialty: "Clínica Geral", procedures: ["Avaliação, Limpeza, Restauração"] },
    { id: uuidv4(), name: "Dra. Edelyn", specialty: "Clínica Geral", procedures: ["Canal, Avaliação, Restauração"] }
  ],
  terca: [
    { id: uuidv4(), name: "Dr. Fábio", specialty: "Ortodontia", procedures: ["Aparelho odontológico"] },
    { id: uuidv4(), name: "Dra. Jamires", specialty: "Clínica Geral", procedures: ["Avaliação, Limpeza, Restauração"] },
    { id: uuidv4(), name: "Dra. Edelyn", specialty: "Clínica Geral", procedures: ["Canal, Avaliação, Restauração"] }
  ],
  quarta: [
    { id: uuidv4(), name: "Dr. Fábio", specialty: "Ortodontia", procedures: ["Aparelho odontológico"] },
    { id: uuidv4(), name: "Dr. Adson", specialty: "Implantodontista", procedures: ["especialista em implante"] },
    { id: uuidv4(), name: "Dra. Rosane", specialty: "Odontopediatria", procedures: ["Limpeza, Restauração, Atendimento Infantil"] }
  ],
  quinta: [
    { id: uuidv4(), name: "Dr. Fábio", specialty: "Ortodontia", procedures: ["Aparelho odontológico"] },
    { id: uuidv4(), name: "Dr. Lucas", specialty: "Dentista Cirurgião", procedures: ["Avaliação, Extracoes, Protese, Restauração"] }
  ],
  sexta: [
    // Representing holiday with a specific flag
    { id: uuidv4(), name: "Feriado", specialty: "", procedures: [], isHoliday: true }
  ]
};
