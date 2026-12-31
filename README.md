# Ameer_youtube — AmeeroSMP Discord Bot

A Discord.js v14 bot for the AmeeroSMP Discord server.

## Features
- Arabic welcome and goodbye embeds
- Slash commands: /ping, /ip, /rules, /ranks, /server
- /announce for members with Manage Server
- Founder and Admin application commands
- Member events and commands restricted to the configured GUILD_ID

## Required environment variables
- TOKEN: Discord bot token
- CLIENT_ID: Discord application ID
- GUILD_ID: Discord server ID

Optional:
- WELCOME_CHANNEL_ID: join-message channel
- GOODBYE_CHANNEL_ID: leave-message channel
- APPLICATION_CHANNEL_ID: Founder/Admin applications channel
- MC_ADDRESS: Minecraft server address shown by /ip
- SERVER_RULES: custom rules; separate lines with \n

## Run
Requires Node.js 20 or newer.

```bash
npm install
npm start
```

Set variables in your hosting provider's environment settings. Never commit a real .env file or share your bot token.

## Discord setup
1. Create an application in Discord Developer Portal and add a Bot.
2. Enable Server Members Intent for welcome/goodbye events.
3. Invite the bot with bot and applications.commands scopes.
4. Grant only needed permissions: View Channels, Send Messages, Embed Links.
5. Set the required variables and start the service.

The bot only handles commands and member events in the server whose ID is set as GUILD_ID.
