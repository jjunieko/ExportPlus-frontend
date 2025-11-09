export interface Address {
    street: string;
    city: string;
    state: string;
    zip: string;
  }
  
  export interface User {
    id?: string;
    nome: string;
    cpf: string;
    email: string;
    telefone: string;
    password?: string;
    addresses: Address[];
  }
  