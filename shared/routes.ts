import { z } from 'zod';
import { insertUserSchema, insertTrainingSchema, insertAttendanceSchema, insertPromotionRequestSchema, insertApiKeySchema, users, trainings, attendance, promotionRequests, apiKeys } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
  },
  trainings: {
    list: {
      method: 'GET' as const,
      path: '/api/trainings',
      input: z.object({
        status: z.enum(["scheduled", "active", "completed", "cancelled"]).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof trainings.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/trainings',
      input: insertTrainingSchema,
      responses: {
        201: z.custom<typeof trainings.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/trainings/:id',
      responses: {
        200: z.custom<typeof trainings.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/trainings/:id',
      input: insertTrainingSchema.partial(),
      responses: {
        200: z.custom<typeof trainings.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  attendance: {
    list: {
      method: 'GET' as const,
      path: '/api/trainings/:id/attendance',
      responses: {
        200: z.array(z.custom<typeof attendance.$inferSelect>()),
      },
    },
    record: {
      method: 'POST' as const,
      path: '/api/trainings/:id/attendance',
      input: insertAttendanceSchema.omit({ trainingId: true }),
      responses: {
        201: z.custom<typeof attendance.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  promotions: {
    list: {
      method: 'GET' as const,
      path: '/api/promotions',
      responses: {
        200: z.array(z.custom<typeof promotionRequests.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/promotions',
      input: insertPromotionRequestSchema,
      responses: {
        201: z.custom<typeof promotionRequests.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/promotions/:id',
      input: z.object({ status: z.enum(["approved", "rejected"]) }),
      responses: {
        200: z.custom<typeof promotionRequests.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  apiKeys: {
    list: {
      method: 'GET' as const,
      path: '/api/apikeys',
      responses: {
        200: z.array(z.custom<typeof apiKeys.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/apikeys',
      input: insertApiKeySchema,
      responses: {
        201: z.custom<typeof apiKeys.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
