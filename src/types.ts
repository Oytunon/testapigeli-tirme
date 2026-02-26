export interface User {
    id: number;
    email: string;
    password?: string;
    role: string;
}

export interface Product {
    id: number;
    name: string;
    price: number;
}
