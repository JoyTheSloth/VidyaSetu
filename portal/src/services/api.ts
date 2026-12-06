/**
 * Vidyasetu ERP — Unified API Service Client
 * Connects frontend SPA to the Vidyasetu backend (/api).
 * Automatically falls back to mock data if the API server is unreachable.
 */

const API_BASE = '/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
}

export const apiService = {
  /** Check backend connectivity and health */
  async checkHealth(): Promise<{ status: string; school: string; academicYear: string } | null> {
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  /** Get monthly attendance calendar and stats */
  async getMonthlyAttendance(studentId: string, month: number, year: number) {
    try {
      const res = await fetch(`${API_BASE}/attendance/monthly?studentId=${studentId}&month=${month}&year=${year}`);
      if (!res.ok) throw new Error('Failed to fetch attendance');
      return await res.json();
    } catch (err) {
      console.warn('[Vidyasetu API] Falling back to local attendance data:', err);
      return null;
    }
  },

  /** Get fee installments ledger */
  async getFeeInstallments(type?: 'Tuition' | 'Hostel') {
    try {
      const url = type ? `${API_BASE}/fees/installments?type=${type}` : `${API_BASE}/fees/installments`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch fee installments');
      const json = await res.json();
      return json.data || null;
    } catch (err) {
      console.warn('[Vidyasetu API] Falling back to local fee data:', err);
      return null;
    }
  },

  /** Record fee payment to append-only ledger */
  async recordFeePayment(installmentIds: string[], paymentMode: string = 'UPI') {
    try {
      const res = await fetch(`${API_BASE}/fees/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ installmentIds, paymentMode }),
      });
      if (!res.ok) throw new Error('Failed to record payment');
      return await res.json();
    } catch (err) {
      console.warn('[Vidyasetu API] Error recording payment:', err);
      return null;
    }
  },

  /** Get live GPS van telemetry */
  async getTransportTelemetry() {
    try {
      const res = await fetch(`${API_BASE}/transport/telemetry`);
      if (!res.ok) throw new Error('Failed to fetch transport telemetry');
      const json = await res.json();
      return json.data || null;
    } catch (err) {
      console.warn('[Vidyasetu API] Falling back to local van telemetry:', err);
      return null;
    }
  },

  /** Verify Safe Pick QR Gate Pass */
  async verifySafePick(passCode: string) {
    try {
      const res = await fetch(`${API_BASE}/transport/verify-safepick`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passCode }),
      });
      return await res.json();
    } catch (err) {
      console.warn('[Vidyasetu API] Error verifying Safe Pick pass:', err);
      return { success: false, error: 'Connection offline' };
    }
  },

  /** Get all students */
  async getStudents() {
    try {
      const res = await fetch(`${API_BASE}/students`);
      if (!res.ok) throw new Error('Failed to fetch students');
      const json = await res.json();
      return json.data || null;
    } catch (err) {
      console.warn('[Vidyasetu API] Falling back to local students:', err);
      return null;
    }
  }
};

