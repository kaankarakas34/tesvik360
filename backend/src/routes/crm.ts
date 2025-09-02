import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../middleware/auth';
import { validate, commonSchemas } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { UserRole } from '@prisma/client';
import { prisma } from '../server';
import { Request, Response } from 'express';

const router = Router();

// Validation schemas
const customerSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Valid email is required'),
    phone: z.string().optional(),
    companyId: z.string().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'POTENTIAL']).default('POTENTIAL'),
    source: z.string().optional(),
    assignedToId: z.string().optional(),
    totalValue: z.number().default(0)
  })
});

const leadSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    customerId: z.string(),
    status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'LOST']).default('NEW'),
    source: z.string().optional(),
    assignedToId: z.string().optional(),
    estimatedValue: z.number().default(0),
    expectedCloseDate: z.string().optional()
  })
});

const dealSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    customerId: z.string(),
    leadId: z.string().optional(),
    stage: z.enum(['PROSPECTING', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST']).default('PROSPECTING'),
    value: z.number().default(0),
    assignedToId: z.string().optional(),
    expectedCloseDate: z.string().optional(),
    actualCloseDate: z.string().optional()
  })
});

const contactSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Valid email is required').optional(),
    phone: z.string().optional(),
    position: z.string().optional(),
    customerId: z.string(),
    type: z.enum(['PRIMARY', 'SECONDARY', 'TECHNICAL', 'FINANCIAL']).default('PRIMARY'),
    isPrimary: z.boolean().default(false)
  })
});

const activitySchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    type: z.enum(['CALL', 'EMAIL', 'MEETING', 'TASK', 'NOTE']),
    customerId: z.string().optional(),
    leadId: z.string().optional(),
    dealId: z.string().optional(),
    assignedToId: z.string(),
    dueDate: z.string().optional(),
    completedAt: z.string().optional()
  })
});

const noteSchema = z.object({
  body: z.object({
    content: z.string().min(1, 'Content is required'),
    customerId: z.string().optional(),
    leadId: z.string().optional(),
    dealId: z.string().optional(),
    createdById: z.string()
  })
});

// Customer endpoints
router.get('/customers', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), asyncHandler(async (req: Request, res: Response) => {
  const customers = await prisma.customer.findMany({
    include: {
      company: true,
      leads: true,
      deals: true,
      contacts: true
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(customers);
}));

router.get('/customers/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), asyncHandler(async (req: Request, res: Response) => {
  const customer = await prisma.customer.findUnique({
    where: { id: req.params.id },
    include: {
      company: true,

      leads: true,
      deals: true,
      contacts: true,
      activities: {
        include: {
          assignee: {
            select: { id: true, firstName: true, lastName: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      },
      notes: {
        include: {
          author: {
            select: { id: true, firstName: true, lastName: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  });
  
  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  
  res.json(customer);
}));

router.post('/customers', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(customerSchema), asyncHandler(async (req: Request, res: Response) => {
  const customer = await prisma.customer.create({
    data: req.body,
    include: {
      company: true
    }
  });
  res.status(201).json(customer);
}));

router.put('/customers/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), validate(customerSchema), asyncHandler(async (req: Request, res: Response) => {
  const customer = await prisma.customer.update({
    where: { id: req.params.id },
    data: req.body,
    include: {
      company: true
    }
  });
  res.json(customer);
}));

router.delete('/customers/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), asyncHandler(async (req: Request, res: Response) => {
  await prisma.customer.delete({
    where: { id: req.params.id }
  });
  res.status(204).send();
}));

// Lead endpoints
router.get('/leads', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), asyncHandler(async (req: Request, res: Response) => {
  const leads = await prisma.lead.findMany({
    include: {
      customer: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(leads);
}));

router.get('/leads/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), asyncHandler(async (req: Request, res: Response) => {
  const lead = await prisma.lead.findUnique({
    where: { id: req.params.id },
    include: {
      customer: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      },
      activities: {
        include: {
          assignee: {
            select: { id: true, firstName: true, lastName: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      },
      notes: {
        include: {
          author: {
            select: { id: true, firstName: true, lastName: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  });
  
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  
  res.json(lead);
}));

router.post('/leads', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(leadSchema), asyncHandler(async (req: Request, res: Response) => {
  const lead = await prisma.lead.create({
    data: req.body,
    include: {
      customer: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
  res.status(201).json(lead);
}));

router.put('/leads/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), validate(leadSchema), asyncHandler(async (req: Request, res: Response) => {
  const lead = await prisma.lead.update({
    where: { id: req.params.id },
    data: req.body,
    include: {
      customer: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
  res.json(lead);
}));

router.delete('/leads/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), asyncHandler(async (req: Request, res: Response) => {
  await prisma.lead.delete({
    where: { id: req.params.id }
  });
  res.status(204).send();
}));

// Deal endpoints
router.get('/deals', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), asyncHandler(async (req: Request, res: Response) => {
  const deals = await prisma.deal.findMany({
    include: {
      customer: true,
      lead: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(deals);
}));

router.get('/deals/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), asyncHandler(async (req: Request, res: Response) => {
  const deal = await prisma.deal.findUnique({
    where: { id: req.params.id },
    include: {
      customer: true,
      lead: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      },
      activities: {
        include: {
          assignee: {
            select: { id: true, firstName: true, lastName: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      },
      notes: {
        include: {
          author: {
            select: { id: true, firstName: true, lastName: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  });
  
  if (!deal) {
    return res.status(404).json({ error: 'Deal not found' });
  }
  
  res.json(deal);
}));

router.post('/deals', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(dealSchema), asyncHandler(async (req: Request, res: Response) => {
  const deal = await prisma.deal.create({
    data: req.body,
    include: {
      customer: true,
      lead: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
  res.status(201).json(deal);
}));

router.put('/deals/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), validate(dealSchema), asyncHandler(async (req: Request, res: Response) => {
  const deal = await prisma.deal.update({
    where: { id: req.params.id },
    data: req.body,
    include: {
      customer: true,
      lead: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
  res.json(deal);
}));

router.delete('/deals/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), asyncHandler(async (req: Request, res: Response) => {
  await prisma.deal.delete({
    where: { id: req.params.id }
  });
  res.status(204).send();
}));

// Contact endpoints
router.get('/contacts', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), asyncHandler(async (req: Request, res: Response) => {
  const contacts = await prisma.contact.findMany({
    include: {
      customer: true
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(contacts);
}));

router.post('/contacts', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(contactSchema), asyncHandler(async (req: Request, res: Response) => {
  const contact = await prisma.contact.create({
    data: req.body,
    include: {
      customer: true
    }
  });
  res.status(201).json(contact);
}));

router.put('/contacts/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), validate(contactSchema), asyncHandler(async (req: Request, res: Response) => {
  const contact = await prisma.contact.update({
    where: { id: req.params.id },
    data: req.body,
    include: {
      customer: true
    }
  });
  res.json(contact);
}));

router.delete('/contacts/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), asyncHandler(async (req: Request, res: Response) => {
  await prisma.contact.delete({
    where: { id: req.params.id }
  });
  res.status(204).send();
}));

// Activity endpoints
router.get('/activities', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), asyncHandler(async (req: Request, res: Response) => {
  const activities = await prisma.activity.findMany({
    include: {
      customer: true,
      lead: true,
      deal: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(activities);
}));

router.post('/activities', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(activitySchema), asyncHandler(async (req: Request, res: Response) => {
  const activity = await prisma.activity.create({
    data: req.body,
    include: {
      customer: true,
      lead: true,
      deal: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
  res.status(201).json(activity);
}));

router.put('/activities/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), validate(activitySchema), asyncHandler(async (req: Request, res: Response) => {
  const activity = await prisma.activity.update({
    where: { id: req.params.id },
    data: req.body,
    include: {
      customer: true,
      lead: true,
      deal: true,
      assignee: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
  res.json(activity);
}));

router.delete('/activities/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), asyncHandler(async (req: Request, res: Response) => {
  await prisma.activity.delete({
    where: { id: req.params.id }
  });
  res.status(204).send();
}));

// Note endpoints
router.get('/notes', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), asyncHandler(async (req: Request, res: Response) => {
  const notes = await prisma.note.findMany({
    include: {
      customer: true,
      lead: true,
      deal: true,
      author: {
        select: { id: true, firstName: true, lastName: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(notes);
}));

router.post('/notes', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(noteSchema), asyncHandler(async (req: Request, res: Response) => {
  const note = await prisma.note.create({
    data: req.body,
    include: {
      customer: true,
      lead: true,
      deal: true,
      author: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
  res.status(201).json(note);
}));

router.put('/notes/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), validate(noteSchema), asyncHandler(async (req: Request, res: Response) => {
  const note = await prisma.note.update({
    where: { id: req.params.id },
    data: req.body,
    include: {
      customer: true,
      lead: true,
      deal: true,
      author: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
  res.json(note);
}));

router.delete('/notes/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), asyncHandler(async (req: Request, res: Response) => {
  await prisma.note.delete({
    where: { id: req.params.id }
  });
  res.status(204).send();
}));

export default router;