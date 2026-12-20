import { Module } from "@nestjs/common";
import { AiController } from "./ai/ai.controller";
import { SupabaseJwtGuard } from "./auth/supabase-jwt.guard";
import { HealthController } from "./health/health.controller";
import { MarketController } from "./market/market.controller";
import { NotificationsController } from "./notifications/notifications.controller";
import { ProfileController } from "./profile/profile.controller";
import { ProfileService } from "./profile/profile.service";

@Module({
  controllers: [
    HealthController,
    ProfileController,
    NotificationsController,
    AiController,
    MarketController,
  ],
  providers: [SupabaseJwtGuard, ProfileService],
})
export class AppModule {}
