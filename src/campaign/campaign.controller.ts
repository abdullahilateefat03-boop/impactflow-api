import express, { Request, Response } from 'express';
import { jwtGuard, AuthRequest } from '../middleware/jwt.middleware';
import { campaignService } from './campaign.service';
import { CreateCampaignDto, UpdateCampaignStatusDto } from './types';

const router = express.Router();

router.post('/', jwtGuard, (req: AuthRequest, res: Response) => {
  const { title, description, targetAmount, currency } = req.body as CreateCampaignDto;

  try {
    const campaign = campaignService.createCampaign(req.user!.sub, {
      title,
      description,
      targetAmount,
      currency,
    });
    res.status(201).json(campaign);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.get('/', (req: Request, res: Response) => {
  const campaigns = campaignService.getCampaigns();
  res.json(campaigns);
});

router.get('/:id', (req: Request, res: Response) => {
  const campaign = campaignService.getCampaign(req.params.id);
  if (!campaign) {
    return res.status(404).json({ error: 'Campaign not found' });
  }
  res.json(campaign);
});

router.patch('/:id/status', jwtGuard, (req: AuthRequest, res: Response) => {
  const data = req.body as UpdateCampaignStatusDto;

  if (!data || !data.status) {
    return res.status(400).json({ error: 'status is required' });
  }

  try {
    const campaign = campaignService.updateCampaignStatus(req.params.id, req.user!.sub, data);
    res.json(campaign);
  } catch (error) {
    const message = (error as Error).message;
    if (message === 'Campaign not found') {
      return res.status(404).json({ error: message });
    }
    if (message === 'Only the campaign owner can update status') {
      return res.status(403).json({ error: message });
    }
    res.status(400).json({ error: message });
  }
});

export default router;
