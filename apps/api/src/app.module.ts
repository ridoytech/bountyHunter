import { Module } from "@nestjs/common";
import { SupabaseJwtGuard } from "./auth/supabase-jwt.guard";
import { HealthController } from "./health/health.controller";
import { ProfileController } from "./profile/profile.controller";
import { ProfileService } from "./profile/profile.service";

@Module({
  controllers: [HealthController, ProfileController],
  providers: [SupabaseJwtGuard, ProfileService],
})
export class AppModule {}
