import { LoggerService } from '@/server/application/services/logger/logger.service';
import { ResponseService } from '@/server/domain/common/response.service';
import { CookieService } from '@/server/domain/services/cookie/cookie.service';
import { prisma } from '@/server/infra/prisma/client';
import 'server-only';
import { z } from 'zod';

const updateDataSchema = z.strictObject({
	title: z.string().optional(),
	description: z.string().nullable().optional(),
	amount: z.number().optional(),
	expected: z.number().optional(),
	type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'TASK']).optional(),
	order: z.number().int().nullable().optional(),
	future: z.boolean().optional(),
	refCreditCardId: z.number().int().nullable().optional(),
	category: z.string().nullable().optional()
});

const paramsSchema = z.strictObject({
	accountUuid: z.string().min(1),
	entryUuid: z.string().min(1),
	data: updateDataSchema
});

export interface EntriesUpdateUseCaseParams {
	accountUuid: string;
	entryUuid: string;
	data: z.infer<typeof updateDataSchema>;
}

export class EntriesUpdateUseCase {
	private readonly logger = new LoggerService(EntriesUpdateUseCase.name);

	constructor(
		private readonly cookieService: CookieService
	) { }

	async execute(params: EntriesUpdateUseCaseParams) {
		try {
			const validated = paramsSchema.safeParse(params);
			if (!validated.success) return ResponseService.BadRequest('Dados de entrada inválidos');
			params = validated.data;
			this.logger.debug('Atualizando Entry com os parametros', params);
			const userUuid = await this.cookieService.getUUidFromCookie();
			const entry = await prisma.entry.update({
				where: {
					uuid: params.entryUuid!,
					account: {
						uuid: params.accountUuid!,
						user: {
							some: {
								uuid: userUuid
							}
						}
					},
				},
				data: params.data,
				include: {
					subEntries: {
						select: {
							uuid: true,
							title: true,
							amount: true
						}
					},
					board: {
						select: {
							id: true,
							uuid: true,
							name: true,
						}
					},
				}
			});

			this.logger.debug('Entry completamente atualizada', entry);
			return ResponseService.Ok(entry);
		} catch (error) {
			return ResponseService.unknow(error);
		}
	};
}
