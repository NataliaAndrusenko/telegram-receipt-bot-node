require('dotenv').config();

const { Telegraf, Markup } = require('telegraf');

const logger = require('../logger');
const {
  DEFAULT_LANGUAGE,
  setLanguage,
  getLanguage,
  t,
  translateByLanguage,
} = require('./localization');
const { formatReceipt } = require('./formatReceipt');

const botToken = process.env.TELEGRAM_BOT_TOKEN;

if (!botToken || botToken === 'YOUR_TELEGRAM_BOT_TOKEN_HERE') {
  logger.error('TELEGRAM_BOT_TOKEN is not set or is using the placeholder value in .env');
  throw new Error('TELEGRAM_BOT_TOKEN must be set in .env before starting the bot');
}

const bot = new Telegraf(botToken);

logger.info('Telegram bot starting...');

function getLanguageKeyboard() {
  return Markup.inlineKeyboard([
    Markup.button.callback('Українська', 'lang:ua'),
    Markup.button.callback('English', 'lang:en'),
    Markup.button.callback('Deutsch', 'lang:de'),
  ]);
}

bot.start(async (ctx) => {
  const chatId = ctx.chat.id;
  logger.info('Received /start command', { chatId });

  const welcomeText = [
    translateByLanguage(DEFAULT_LANGUAGE, 'startWelcome'),
    '',
    translateByLanguage(DEFAULT_LANGUAGE, 'startChooseLanguage'),
  ].join('\n');

  await ctx.reply(welcomeText, getLanguageKeyboard());
});

bot.action(/^lang:(ua|en|de)$/, async (ctx) => {
  const chatId = ctx.chat.id;
  const languageCode = ctx.match[1];

  setLanguage(chatId, languageCode);

  try {
    await ctx.answerCbQuery();
  } catch (err) {
    logger.error('Failed to answer callback query', { chatId, error: err.message });
  }

  await ctx.reply(t(chatId, 'languageSet'));
  await ctx.reply(t(chatId, 'sendReceiptPhotoInstruction'));
});

// Basic photo handler (integration with server & formatting is added in a later step)
bot.on('photo', async (ctx) => {
  const chatId = ctx.chat.id;
  const languageCode = getLanguage(chatId);

  logger.info('Photo message received', {
    chatId,
    languageCode,
  });

  await ctx.reply(t(chatId, 'processingReceipt'));

  const photos = ctx.message.photo || [];
  const largestPhoto = photos[photos.length - 1];

  if (!largestPhoto) {
    logger.error('No photo sizes found in message', { chatId });
    await ctx.reply(t(chatId, 'notPhotoError'));
    return;
  }

  const fileId = largestPhoto.file_id;

  logger.info('Using Telegram file for analysis', {
    chatId,
    fileId,
  });

  const port = Number(process.env.RECEIPT_SERVER_PORT) || 3000;
  const url = `http://localhost:${port}/api/receipt/analyze`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileId }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      logger.error('Mock server responded with non-OK status', {
        chatId,
        status: response.status,
        body: text,
      });
      await ctx.reply(t(chatId, 'serverError'));
      return;
    }

    const receiptJson = await response.json();

    logger.info('Received analysis response from mock server', {
      chatId,
    });

    const table = formatReceipt(receiptJson, languageCode);

    await ctx.reply(table, {
      parse_mode: 'Markdown',
    });

    logger.info('Sent formatted receipt table to user', {
      chatId,
    });
  } catch (err) {
    logger.error('Error while processing receipt via mock server', {
      chatId,
      error: err.message,
    });
    await ctx.reply(t(chatId, 'serverError'));
  }
});

// Handle non-photo, non-command messages with a friendly hint
bot.on('message', async (ctx) => {
  const chatId = ctx.chat.id;
  const message = ctx.message || {};

  // If the message already contains a photo, the 'photo' handler will handle it.
  if (message.photo) {
    return;
  }

  logger.info('Non-photo message received', {
    chatId,
    messageType: Object.keys(message).join(','),
  });

  await ctx.reply(t(chatId, 'notPhotoError'));
});

bot.launch().then(() => {
  logger.info('Telegram bot launched successfully');
}).catch((err) => {
  logger.error('Failed to launch Telegram bot', { error: err.message });
});

// Graceful stop
process.once('SIGINT', () => {
  logger.info('Received SIGINT, stopping bot...');
  bot.stop('SIGINT');
});
process.once('SIGTERM', () => {
  logger.info('Received SIGTERM, stopping bot...');
  bot.stop('SIGTERM');
});

