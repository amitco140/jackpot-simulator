import { IsBoolean, IsNumber } from 'class-validator';

export class AdminApprovalDto {
  @IsNumber()
  userId: number;

  @IsBoolean()
  approved: boolean;
}

export class DeleteUserDto {
  @IsNumber()
  userId: number;
}

export class ChangeBalanceDto {
  @IsNumber()
  userId: number;

  @IsNumber()
  balance: number;
}
