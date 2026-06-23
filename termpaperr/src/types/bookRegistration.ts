export interface BookRegistrationParticipantApi {
  id: string;
  paymentMethod: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface BookRegistrationParticipant {
  id: string;
  paymentMethod: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}
