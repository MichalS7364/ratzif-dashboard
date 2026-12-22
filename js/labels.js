// Hebrew labels for the enum values (SPEC.md, section 7.2).
// Key order matters: it is the default display order, and the workflow order for statuses.

export const TOPICS = {
  internet_fault: 'תקלת אינטרנט',
  router: 'נתב',
  disconnections: 'ניתוקים',
  billing: 'חיוב',
};

export const STATUSES = {
  new: 'חדשה',
  in_progress: 'בטיפול',
  waiting_customer: 'ממתינה ללקוח',
  technician_scheduled: 'תואם טכנאי',
  resolved: 'נפתרה',
};

export const URGENCIES = {
  low: 'נמוכה',
  medium: 'בינונית',
  high: 'גבוהה',
  urgent: 'דחופה',
};

export const SOURCES = {
  survey: 'סקר לקוחות',
  agent_report: 'דיווח נציג',
};

export const CHANNELS = {
  phone: 'טלפון',
  whatsapp: 'וואטסאפ',
  chat: 'צ\'אט באתר',
  email: 'דוא"ל',
};
