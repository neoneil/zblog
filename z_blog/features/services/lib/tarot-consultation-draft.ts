type TarotConsultationContact = { name: string; email: string };

// Keep contact information out of the persisted cart.
export const tarotConsultationDraft: { contact?: TarotConsultationContact } = {};
