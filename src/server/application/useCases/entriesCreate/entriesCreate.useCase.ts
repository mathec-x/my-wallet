import { ResponseService } from '@/server/domain/common/response.service';
import { CookieService } from '@/server/domain/services/cookie/cookie.service';
import { prisma } from '@/server/infra/prisma/client';
import 'server-only';
import { z } from 'zod';

const entryDataSchema = z.strictObject({
	title: z.string(),
	type: z.enum(['INCOME', 'EXPENSE', 'SAVING', 'TASK']),
	description: z.string().nullable().optional(),
	amount: z.number().optional(),
	expected: z.number().optional(),
	order: z.number().int().nullable().optional(),
	future: z.boolean().optional(),
	refCreditCardId: z.number().int().nullable().optional(),
	category: z.string().nullable().optional(),
	board: z.strictObject({
		connect: z.strictObject({ id: z.number().int().positive() })
	}).optional()
});

const paramsSchema = z.strictObject({
	accountUuid: z.string().min(1),
	data: entryDataSchema
});

export interface EntriesCreateUseCaseParams {
	accountUuid: string;
	data: z.infer<typeof entryDataSchema>;
}

export class EntriesCreateUseCase {
	constructor(
		private readonly cookieService: CookieService
	) { }

	async execute(params: EntriesCreateUseCaseParams) {
		try {
			const validated = paramsSchema.safeParse(params);
			if (!validated.success) return ResponseService.BadRequest('Dados de entrada inválidos');
			params = validated.data;
			const userUuid = await this.cookieService.getUUidFromCookie();
			const { board, ...entryData } = params.data;
			const data = await prisma.entry.create({
				data: {
					...entryData,
					board: board && {
						connect: {
							id: board.connect.id,
							entries: {
								some: {
									account: {
										uuid: params.accountUuid,
										user: { some: { uuid: userUuid } }
									}
								},
								every: { account: { uuid: params.accountUuid } }
							}
						}
					},
					account: {
						connect: {
							uuid: params.accountUuid!,
							user: {
								some: {
									uuid: userUuid
								}
							}
						}
					}
				},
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

			return ResponseService.Created(data);
		} catch (error) {
			return ResponseService.unknow(error);
		}
	};
}
