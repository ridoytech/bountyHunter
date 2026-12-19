import { Controller, Get } from "@nestjs/common";

@Controller("health")
export class HealthController {
  @Get()
  getHealth() {
    return {
      status: "ok" as const,
      service: "bounty-hunter-api",
      timestamp: new Date().toISOString(),
    };
  }
}
