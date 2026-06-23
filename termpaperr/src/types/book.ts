export interface BookApi {
  id: string;
  title: string;
  author: string;
  genre: string;
  rating: string | number;
  coverUrl: string;
  description?: string;
  price: string | number;
  availableSpots: number;
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  rating: number;
  coverUrl: string;
  description: string;
  price: number;
  availableSpots: number;
  createdAt: string;
}

export interface BookPayload {
  title: string;
  author: string;
  genre: string;
  rating: number;
  coverUrl: string;
  description: string;
  price: number;
  availableSpots: number;
}

export interface BookFilters {
  search?: string;
  genre?: string;
  rating?: string;
}
