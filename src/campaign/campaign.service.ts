import crypto from 'crypto';
import { CampaignRecord, CampaignStatus, CreateCampaignDto, UpdateCampaignStatusDto } from './types';

class CampaignService {
  private campaigns = new Map<string, CampaignRecord>();

  private readonly allowedStatuses: CampaignStatus[] = ['draft', 'active', 'paused', 'completed', 'cancelled'];

  createCampaign(ownerPublicKey: string, data: CreateCampaignDto): CampaignRecord {
    if (!data.title || !data.description) {
      throw new Error('title and description are required');
    }
    if (typeof data.targetAmount !== 'number' || data.targetAmount <= 0) {
      throw new Error('targetAmount must be a positive number');
    }

    const now = Date.now();
    const campaign: CampaignRecord = {
      id: crypto.randomUUID(),
      title: data.title,
      description: data.description,
      ownerPublicKey,
      targetAmount: data.targetAmount,
      currency: data.currency?.trim() || 'USD',
      amountRaised: 0,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    };
    this.campaigns.set(campaign.id, campaign);
    return campaign;
  }

  getCampaigns(): CampaignRecord[] {
    return Array.from(this.campaigns.values()).sort((a, b) => b.createdAt - a.createdAt);
  }

  getCampaign(id: string): CampaignRecord | undefined {
    return this.campaigns.get(id);
  }

  updateCampaignStatus(id: string, ownerPublicKey: string, data: UpdateCampaignStatusDto): CampaignRecord {
    const campaign = this.campaigns.get(id);
    if (!campaign) {
      throw new Error('Campaign not found');
    }
    if (campaign.ownerPublicKey !== ownerPublicKey) {
      throw new Error('Only the campaign owner can update status');
    }
    if (!this.allowedStatuses.includes(data.status)) {
      throw new Error(`Invalid status. Allowed values: ${this.allowedStatuses.join(', ')}`);
    }

    campaign.status = data.status;
    campaign.updatedAt = Date.now();
    this.campaigns.set(id, campaign);
    return campaign;
  }
}

export const campaignService = new CampaignService();
