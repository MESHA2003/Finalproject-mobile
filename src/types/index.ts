export interface User {
    id: number;
    username: string;
    email: string;
    full_name: string;
    phone: string;
    role: string;
    region?: string;
    district?: string;
    status: string;
}

export interface Assignment {
    id: number;
    campaign: number;
    campaign_name: string;
    campaign_status: string;
    field_officer: number;
    field_officer_name: string;
    village: number;
    village_name: string;
    start_date: string;
    end_date: string;
    target_beneficiaries: number;
    status: 'Pending' | 'InProgress' | 'Completed';
    notes?: string;
    created_at: string;
    updated_at: string;
}

export interface Beneficiary {
    id: number;
    first_name: string;
    last_name: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    phone: string;
    address?: string;
    notes?: string;
    created_at: string;
}

export interface Distribution {
    id: number;
    assignment: number;
    assignment_details?: {
        campaign_name: string;
        village_name: string;
        field_officer_name: string;
    };
    inventory_item: number;
    inventory_item_name: string;
    quantity: number;
    notes?: string;
    distribution_date: string;
    beneficiaries_count?: number;
    created_at: string;
}

export interface CampaignItem {
    id: number;
    campaign: number;
    inventory_item: number;
    inventory_item_name: string;
    inventory_item_unit: string;
    quantity: number;
    remaining: number;
}

export interface DashboardStats {
    totalAssignments: number;
    pending: number;
    inProgress: number;
    completed: number;
    completionRate: number;
    totalDistributions: number;
    totalBeneficiaries: number;
    totalItems: number;
  }