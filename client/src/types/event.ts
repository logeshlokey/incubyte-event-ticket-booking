
export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number | string;
  totalSeats: number;
  availableSeats: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}
