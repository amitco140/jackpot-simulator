import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  @MaxLength(20)
  // Contains only letters, numbers, and underscores no spaces or special characters
  @Matches(/^[a-zA-Z0-9_]*$/, {
    message:
      'Username can only contain english letters, numbers, and underscores.\n',
  })
  username: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(20)
  password: string;
}
