import { Expose } from "class-transformer";

export class SignedUrlResponseDto {
    @Expose()
    signedUrl: string;
}