import { accountSelect } from '@/server/application/useCases/accountGet/accountGet.useCase';
import { ResponseService } from '@/server/domain/common/response.service';
import { CookieService } from '@/server/domain/services/cookie/cookie.service';
import { prisma } from '@/server/infra/prisma/client';
import 'server-only';

export interface AccountRegisterUseCaseParams {
  accountName: string
}

export class AccountRegisterUseCase {
  constructor(private readonly cookieService: CookieService) { }

  async execute(params: AccountRegisterUseCaseParams) {
    try {
      const userUuid = await this.cookieService.getUUidFromCookie();
      const newAccount = await prisma.account.create({
        select: accountSelect,
        data: {
          name: params.accountName,
          user: {
            connect: {
              uuid: userUuid
            }
          }
        }
      });

      return ResponseService.Created(newAccount);
    } catch (error) {
      return ResponseService.unknow(error);
    }
  }
}