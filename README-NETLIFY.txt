BDG Game Withdrawal Support — Netlify package

FILES
- bdg_withdrawal_support.html: support page (rename to index.html for the site root)
- netlify/functions/support.js: Netlify serverless function
- netlify.toml: Netlify configuration

DEPLOY
1. Rename bdg_withdrawal_support.html to index.html.
2. Deploy this folder to a new Netlify site (or connect its Git repository).
3. In Netlify: Site configuration → Environment variables, add:
   TELEGRAM_BOT_TOKEN = your Telegram bot token
   TELEGRAM_CHAT_ID = your destination chat ID
4. Redeploy after saving environment variables.
5. Test with a sample Order ID and a non-secret game support/reference code.

FLOW
- Verify Withdrawal sends the Order ID and uploaded screenshot to Telegram.
- The Game Verification Code field appears after the first notification succeeds.
- Submit sends the Order ID and entered non-secret reference code to Telegram.

IMPORTANT
The Game Verification Code field is for a non-secret support/reference identifier only. Do not use it to request passwords, login OTPs, SMS codes, UPI PINs, or banking authentication codes. The ZIP does not contain Telegram credentials; set them as Netlify environment variables.
