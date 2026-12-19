import {
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UseGuards,
} from "@nestjs/common";
import { profileUpdateSchema, type ProfileUpdateInput } from "@bounty/shared";
import {
  SupabaseJwtGuard,
  type AuthenticatedRequest,
} from "../auth/supabase-jwt.guard";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { ProfileService } from "./profile.service";

@Controller("profile")
@UseGuards(SupabaseJwtGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  getProfile(@Req() req: AuthenticatedRequest) {
    return this.profileService.getOrCreate(req.userId);
  }

  @Patch()
  updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(profileUpdateSchema)) body: ProfileUpdateInput,
  ) {
    return this.profileService.update(req.userId, body);
  }
}
