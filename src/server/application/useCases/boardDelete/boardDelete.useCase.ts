import { LoggerService } from '@/server/application/services/logger/logger.service';
import { ResponseService } from '@/server/domain/common/response.service';
import { CookieService } from '@/server/domain/services/cookie/cookie.service';
import { prisma } from '@/server/infra/prisma/client';
import { Prisma } from '@prisma/client';
import 'server-only';
import { z } from 'zod';

const paramsSchema = z.strictObject({
	uuid: z.string().min(1),
	accountUuid: z.string().min(1)
});

export interface BoardDeleteUseCaseParams {
	uuid: string
	accountUuid: string
}

export class BoardDeleteUseCase {
	private readonly logger = new LoggerService(BoardDeleteUseCase.name);

	constructor(
		private readonly cookieService: CookieService
	) { }

	async execute(params: BoardDeleteUseCaseParams) {
		try {
			const validated = paramsSchema.safeParse(params);
			if (!validated.success) return ResponseService.BadRequest('Dados do painel inválidos');
			params = validated.data;
			const userUuid = await this.cookieService.getUUidFromCookie();

			this.logger.info(`deletando board ${params.uuid}`);
			const result = await prisma.$transaction(async (tx) => {
				const board = await tx.board.findFirst({
					where: {
						uuid: params.uuid,
						entries: {
							some: {
								account: {
									uuid: params.accountUuid,
									user: { some: { uuid: userUuid } }
								}
							},
							every: { account: { uuid: params.accountUuid } }
						}
					},
					select: { id: true }
				});
				if (!board) return null;

				const { count } = await tx.entry.deleteMany({
					where: {
						boardId: board.id,
						account: {
							uuid: params.accountUuid,
							user: { some: { uuid: userUuid } }
						}
					}
				});
				const deleted = await tx.board.delete({
					where: { id: board.id, entries: { none: {} } }
				});
				return { deleted, count };
			}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
			if (!result) return ResponseService.NotFound('Painel não encontrado');

			this.logger.info(`board ${result.deleted.name} deletado junto com ${result.count} entries`);
			return ResponseService.Created(result.deleted);
		} catch (error) {
			return ResponseService.unknow(error);
		}
	};
}
