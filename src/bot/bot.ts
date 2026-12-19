import { Bot, webhookCallback } from 'grammy';

export function createBot(token: string, publicUrl: string): Bot {
  const bot = new Bot(token);

  bot.command('start', async (ctx) => {
    const payload = String(ctx.match ?? '').trim();
    if (payload.startsWith('s_')) {
      const sessionId = payload.slice(2).replace(/[^A-Za-z0-9_-]/g, '');
      const url = `${publicUrl}/?s=${encodeURIComponent(sessionId)}`;
      await ctx.reply(
        'КОКТЕЙЛЬНАЯ РУЛЕТКА\n\n' +
          'Тебя приглашают в сессию.\n' +
          'Нажми «Присоединиться» — приложение откроется, и ты сразу попадёшь в игру.',
        { reply_markup: { inline_keyboard: [[{ text: 'Присоединиться', web_app: { url } }]] } },
      );
      return;
    }
    await ctx.reply(
      'КОКТЕЙЛЬНАЯ РУЛЕТКА\n\n' +
        'Привет! Это игра для компании друзей.\n\n' +
        'Открой приложение, создай сессию и скинь ссылку друзьям. Крутите рулетку: ' +
        'классика или новые рецепты от генератора. Всё выпавшее падает в общий пул, ' +
        'потом все голосуют за лучшие, а в конце получают рецепты.\n\n' +
        '18+: алкоголь только для совершеннолетних.',
      { reply_markup: { inline_keyboard: [[{ text: 'Открыть приложение', web_app: { url: publicUrl } }]] } },
    );
  });

  bot.catch((err) => {
    console.error('[bot] error', err);
  });

  return bot;
}

export function createBotWebhook(bot: Bot, secretToken?: string) {
  return webhookCallback(bot, 'hono', secretToken ? { secretToken } : {});
}
