import { LoggerService } from '@/server/application/services/logger/logger.service';
import { ResponseService } from '@/server/domain/common/response.service';
import { CookieService } from '@/server/domain/services/cookie/cookie.service';
import { prisma } from '@/server/infra/prisma/client';
import { Prisma } from '@prisma/client';
import 'server-only';
import { z } from 'zod';

const paramsSchema = z.strictObject({
	accountUuid: z.string().min(1),
	boardId: z.number().int().nonnegative().optional(),
	entriesIds: z.array(z.number().int().positive()),
	boardName: z.string()
});

export interface BoardCreateUseCaseParams {
	accountUuid: string;
	boardId?: number;
	entriesIds: number[];
	boardName: string
}

export class BoardCreateUseCase {
	private readonly logger = new LoggerService(BoardCreateUseCase.name);

	constructor(
		private readonly cookieService: CookieService
	) { }

	async execute(params: BoardCreateUseCaseParams) {
		try {
			const validated = paramsSchema.safeParse(params);
			if (!validated.success) return ResponseService.BadRequest('Dados do painel inválidos');
			params = validated.data;
			const userUuid = await this.cookieService.getUUidFromCookie();
			const board = await prisma.$transaction(async (tx) => {
				const account = await tx.account.findFirst({
					where: {
						uuid: params.accountUuid,
						user: { some: { uuid: userUuid } }
					},
					select: { id: true }
				});
				if (!account) return null;

				const select = {
					id: true,
					uuid: true,
					name: true,
					entries: { select: { id: true } }
				} as const;
				if (params.boardId) {
					return tx.board.update({
						where: {
							id: params.boardId,
							entries: {
								some: { accountId: account.id },
								every: { accountId: account.id }
							}
						},
						data: { name: params.boardName },
						select
					});
				}

				const newBoard = await tx.board.create({
					data: { name: params.boardName },
					select
				});
				const entries = await tx.entry.updateManyAndReturn({
					where: {
						accountId: account.id,
						id: { in: params.entriesIds }
					},
					data: { boardId: newBoard.id },
					select: { id: true }
				});
				newBoard.entries = entries;
				return newBoard;
			}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
			if (!board) return ResponseService.NotFound('Conta não encontrada');

			this.logger.info(
				`board ${params.boardId ? 'updated' : 'created'} id:${board.id}; name:${board.name}`
			);

			return ResponseService.Ok(board);
		} catch (error) {
			return ResponseService.unknow(error);
		}
	}
}
