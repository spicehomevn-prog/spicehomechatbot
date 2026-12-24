export type Lang = 'vi' | 'en' | 'zh' | 'ja' | 'ko';
export type BranchId = 'cs1' | 'cs2';
export type VideoKey = 'cs1-checkin' | 'cs2-checkin' | 'hot-water' | 'aircon';

/** Text in every UI language. */
export type L = Record<Lang, string>;

export interface Room {
  no: string;
  bed: L;
  wifiName: string;
  wifiPass: string;
}

export interface Branch {
  id: BranchId;
  name: L;
  short: L;
  address: string;
  mapsUrl: string;
  /** Home screen banner photo. */
  banner: string;
  rooms: Room[];
  checkinVideo: VideoKey;
  /** How the guest gets in, when it differs from the default door-code message. */
  selfCheckin?: L;
  /** Extra check-in notes shown in the "Nhận phòng" sheet, one per line. */
  arrival: L[];
  /** Rooftop keypad door (CS2 only). */
  rooftop?: boolean;
  laundry: L;
  /** Highlighted warning in the laundry sheet. */
  laundryNote?: L;
  /** Vietnamese fact sheet for the assistant only (not shown in UI). */
  promptExtra: string;
}

export interface ChatMsg {
  id: string;
  role: 'guest' | 'bot';
  text: string;
  searchQuery?: string;
  video?: VideoKey | null;
  error?: boolean;
  streaming?: boolean;
}

export interface ApiTurn {
  role: 'user' | 'assistant';
  content: string;
}
