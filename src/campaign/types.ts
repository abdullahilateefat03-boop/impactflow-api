export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';

export interface CampaignRecord {
  id: string;
  title: string;
  description: string;
  ownerPublicKey: string;
  targetAmount: number;
  currency: string;
  amountRaised: number;
  status: CampaignStatus;
  createdAt: number;
  updatedAt: number;
}

export interface CreateCampaignDto {
  title: string;
  description: string;
  targetAmount: number;
  currency?: string;
}

export interface UpdateCampaignStatusDto {
  status: CampaignStatus;
}
