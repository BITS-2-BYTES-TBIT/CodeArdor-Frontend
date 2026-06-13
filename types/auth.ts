export interface User {
  id: string;
  registration_id: string | null;
  username: string | null;
  full_name: string;
  photo_url: string | null;
  college_name: string | null;
  department: string | null;
  year: number | null;
  phone_number: string | null;
  role: "student" | "admin";
  is_banned: boolean;
  is_flagged: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}
