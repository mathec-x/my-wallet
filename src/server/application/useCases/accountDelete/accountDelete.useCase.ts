import { ResponseService } from '@/server/domain/common/response.service';
import { CookieService } from '@/server/domain/services/cookie/cookie.service';
import { prisma } from '@/server/infra/prisma/client';
import 'server-only';

export interface AccountDeleteUseCaseParams {
	accountUuid: string
}

export class AccountDeleteUseCase {
	constructor(private readonly cookieService: CookieService) { }

	async execute(params: AccountDeleteUseCaseParams) {
		try {
			const userUuid = await this.cookieService.getUUidFromCookie();
			const data = await prisma.account.update({
				where: {
					uuid: params.accountUuid,
					user: {
						some: {
							uuid: userUuid
						}
					}
				},
				data: {
					deletedAt: new Date()
				}
			});

			return ResponseService.Ok(data);
		} catch (error: Error | unknown) {
			return ResponseService.unknow(error);
		}
	}
}