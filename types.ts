
export enum Category {
  FACIAL = 'Facial',
  BODY = 'Corporal',
  BREAST = 'Mamas',
  NON_SURGICAL = 'Medicina Estética'
}

export interface Procedure {
  id: string;
  name: string;
  description: string;
  category: Category;
  basePrice: number;
  duration: string;
  recoveryTime: string;
  image: string;
  details?: string;
  isObsequio?: boolean;
}

export interface AdditionalService {
  id: string;
  name: string;
  price: number;
  selected: boolean;
  sessions?: number;
}

export interface QuoteItem {
  procedure: Procedure;
  customPrice: number;
  isObsequio: boolean;
  note?: string;
}

export interface ClientInfo {
  name: string;
  email: string;
  phone: string;
  city: string;
  age?: string;
}

export interface Quote {
  id: string;
  client: ClientInfo;
  items: QuoteItem[];
  additionalServices: AdditionalService[];
  total: number;
  date: string;
}