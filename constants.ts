import { Procedure, Category, AdditionalService } from './types';

export const PROCEDURES: Procedure[] = [
  {
    id: 'abdominoplastia',
    name: 'Abdominoplastia',
    description: 'Cirugía que elimina el exceso de piel y grasa del abdomen y tensa los músculos de la pared abdominal, logrando un vientre más plano, firme y una cintura más definida.',
    details: 'Combinada: Incluir Lipoescultura 360',
    category: Category.BODY,
    basePrice: 20000000,
    duration: '4 horas',
    recoveryTime: '21 días',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'mastopexia',
    name: 'Mastopexia (Levantamiento de senos)',
    description: 'Procedimiento para levantar y reafirmar los senos caídos, eliminando el exceso de piel y reposicionando el tejido mamario para devolverles una apariencia más juvenil.',
    details: 'Implantes: Con Implantes | Cierre: En L',
    category: Category.BREAST,
    basePrice: 15000000,
    duration: '3 horas',
    recoveryTime: '15-20 días',
    image: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'lipotransferencia',
    name: 'Lipotransferencia Glútea',
    description: 'Utiliza la propia grasa del paciente, extraída mediante liposucción, para aumentar y mejorar la forma de los glúteos, logrando un resultado natural y armónico.',
    category: Category.BODY,
    basePrice: 0,
    isObsequio: true,
    duration: '1.5 horas',
    recoveryTime: '10 días',
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'retraccion',
    name: 'Tecnología: Retracción de Piel',
    description: 'Técnicas avanzadas para mejorar la firmeza y elasticidad de la piel, tratando la flacidez post-liposucción o por envejecimiento para un contorno más definido y juvenil.',
    category: Category.BODY,
    basePrice: 0,
    isObsequio: true,
    duration: '1 hora',
    recoveryTime: 'Inmediata',
    image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc2069?auto=format&fit=crop&q=80&w=800'
  }
];

export const INITIAL_ADDITIONAL_SERVICES: AdditionalService[] = [
  { id: 'labs', name: 'Laboratorios (incluido EKG)', price: 382000, selected: true },
  { id: 'anestesia', name: 'Consulta Pre-Anestésica', price: 150000, selected: true },
  { id: 'seguro', name: 'Póliza de Seguro Obligatoria', price: 615000, selected: true },
  { id: 'formula', name: 'Formula/Receta Médica', price: 400000, selected: true },
  { id: 'fajas', name: 'Fajas y Medias Postoperatorias', price: 350000, selected: true },
  { id: 'postop', name: 'Tratamiento posoperatorio (Masajes/Drenajes)', price: 1200000, selected: true, sessions: 10 },
  { id: 'bomba', name: 'Bomba del dolor', price: 600000, selected: true },
  { id: 'hosp', name: 'Noche de hospitalización', price: 800000, selected: true },
  { id: 'camara', name: 'Cámara Hiperbárica', price: 1000000, selected: true, sessions: 10 },
  { id: 'otros', name: 'Otros (Gastos varios)', price: 700000, selected: true }
];

export const INCLUDED_SERVICES = [
  'Medicamentos e insumos de la más alta calidad en sala de cirugía.',
  'Derechos de sala y quirófano, garantizando un entorno seguro y de vanguardia.',
  'Equipo y honorarios del equipo de anestesia, expertos en tu confort.',
  'Instrumentador quirúrgico y auxiliares, un equipo altamente calificado a tu servicio.',
  'Sala de recuperación, un espacio diseñado para tu pronta y serena recuperación.',
  'Controles postoperatorios ilimitados, tu seguimiento es clave para nosotros.'
];

export const POLICIES = [
  'El descuento por pronto pago se hace efectivo al realizar el abono inicial del 30% sobre el valor total de la cirugía. Este abono debe realizarse dentro de los 15 días posteriores a la fecha de emisión de esta cotización.',
  'Dicho abono del 30% garantiza la reserva de su cupo y fecha quirúrgica, y a su vez congela el precio de los procedimientos cotizados por un período de seis (6) meses.'
];