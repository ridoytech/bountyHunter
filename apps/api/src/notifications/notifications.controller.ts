import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Post,
  UnauthorizedException,
} from "@nestjs/common";

interface TelegramUpdate {
  update_id: number;
  message?: {
    chat?: { id: number };
    text?: string;
  };
}

@Controller("notifications/telegram")
export class NotificationsController {
  @Post("webhook")
  @HttpCode(200)
  handleWebhook(
    @Headers("x-telegram-bot-api-secret-token") secretHeader: string | undefined,
    @Body() update: TelegramUpdate,
  ) {
    const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (!expected || secretHeader !== expected) {
      throw new UnauthorizedException("Invalid Telegram webhook secret.");
    }

    const text = update.message?.text?.trim() ?? "";
    const chatId = update.message?.chat?.id;
    if (text.startsWith("/start BH-") && chatId) {
      const linkCode = text.replace("/start ", "").trim();
      return {
        ok: true,
        action: "link_requested",
        linkCode,
        chatId,
      };
    }

    return { ok: true, ignored: true };
  }
}
