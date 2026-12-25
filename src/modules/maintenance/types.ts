export type MaintenanceType = { value: string; label: string };

export type MaintenanceRequest = {
  id: string;
  title: string | null;
  description: string | null;
  types: string[];
  status: "pending" | "in_progress" | "resolved" | "closed";
  status_label: string;
  photos: number;
  created_at: string;
};

export type MaintenanceOverview = {
  types: MaintenanceType[];
  results: MaintenanceRequest[];
};
