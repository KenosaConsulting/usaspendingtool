import type { FilterConfig } from "./analysisClient";

export interface Preset {
  id: string;
  name: string;
  filters: FilterConfig;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePresetRequest {
  name: string;
  filters: FilterConfig;
  isDefault?: boolean;
}

export interface UpdatePresetRequest {
  name?: string;
  isDefault?: boolean;
}

const API_BASE = "/api/presets";

export const presetClient = {
  async list(): Promise<Preset[]> {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      throw new Error(`Failed to fetch presets: ${response.statusText}`);
    }
    return response.json();
  },

  async get(id: string): Promise<Preset> {
    const response = await fetch(`${API_BASE}/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch preset: ${response.statusText}`);
    }
    return response.json();
  },

  async create(data: CreatePresetRequest): Promise<Preset> {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(`Failed to create preset: ${response.statusText}`);
    }
    return response.json();
  },

  async update(id: string, data: UpdatePresetRequest): Promise<Preset> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(`Failed to update preset: ${response.statusText}`);
    }
    return response.json();
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(`Failed to delete preset: ${response.statusText}`);
    }
  },
};
