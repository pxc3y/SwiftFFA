# SwiftFFA Discord Bot 🔵

A fully working Discord bot with:
- 🎫 **Ticket system** (button → private channel → close button)
- 📝 **Staff applications** (role buttons → pop-up form → staff review with Accept/Deny)
- 👋 **Welcome messages** for new members
- 🛒 **Purchase announcements** (styled like a store webhook message)
- 📋 **Server rules** embed
- Blue branding using your uploaded logo, and a "Watching over SwiftFFA" status

Built with [discord.js v14](https://discord.js.org/).

---

## 1. Create the bot application

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications) → **New Application** → name it `SwiftFFA`.
2. Go to **Bot** in the sidebar → **Add Bot**.
3. Under **Privileged Gateway Intents**, enable:
   - `SERVER MEMBERS INTENT`
   - `MESSAGE CONTENT INTENT`
4. Click **Reset Token** → copy it. You'll need this for `.env`.
5. Go to **OAuth2 → General** and copy the **Client ID**.
6. Optional: In the **Bot** tab, upload `assets/logo.png` as the bot's profile picture (or let the bot do it automatically — see step 5 below).

## 2. Invite the bot to your server

Go to **OAuth2 → URL Generator**, select scopes:
- `bot`
- `applications.commands`

Then select these bot permissions:
- Manage Channels, Manage Roles, View Channels, Send Messages, Embed Links,
  Attach Files, Read Message History, Manage Messages, Use Slash Commands

Open the generated URL and add the bot to your server.

## 3. Install & configure

```bash
npm install
cp .env.example .env
```

Open `.env` and fill in:

| Variable | Where to find it |
|---|---|
| `DISCORD_TOKEN` | Developer Portal → Bot → Token |
| `CLIENT_ID` | Developer Portal → OAuth2 → Client ID |
| `GUILD_ID` | Right-click your server icon → Copy Server ID |
| `WELCOME_CHANNEL_ID` | Right-click your welcome channel → Copy Channel ID |
| `TICKET_CATEGORY_ID` | Right-click the category tickets should be created under → Copy Category ID |
| `APPLICATION_CATEGORY_ID` | Same, for applications (can reuse the ticket category) |
| `APPLICATION_LOG_CHANNEL_ID` | Channel where submitted applications get posted for staff review |
| `PURCHASE_CHANNEL_ID` | Channel where `/purchase` announcements are posted |
| `SUPPORT_ROLE_ID` | Role that can see/handle tickets |
| `STAFF_ROLE_ID` | Role that can see/handle applications & purchases |
| `MEMBER_ROLE_ID` | (Optional) Role auto-given to new members |

> You need **Developer Mode** on to copy IDs: User Settings → Advanced → Developer Mode.

## 4. Deploy slash commands & start the bot

```bash
npm run deploy   # registers /setup-tickets, /setup-applications, /setup-rules, /purchase, /close
npm start        # starts the bot
```

If you want the bot to automatically set its own avatar to `assets/logo.png` on startup, run once with:

```bash
SET_AVATAR_ON_START=true npm start
```

(Remove that flag afterward — Discord rate-limits avatar changes to a few per day.)

## 5. Set everything up in Discord

Run each command **in the channel you want it to appear in**:

| Command | What it does |
|---|---|
| `/setup-rules` | Posts the server rules embed |
| `/setup-tickets` | Posts the "Create Ticket" button panel |
| `/setup-applications` | Posts the Helper / Moderator / Developer application panel |
| `/purchase buyer:@user package:"x1 Unban" amount:7.70` | Manually announces a purchase (hook this up to your store's webhook system if you have one — see below) |

New members will automatically get a welcome message in `WELCOME_CHANNEL_ID` when they join.

---

## How each system works

### 🎫 Tickets
Clicking **Create Ticket** creates a private channel (`ticket-username`) visible only to the
user, the support role, and staff. A **Close Ticket** button inside deletes it after a short delay.

### 📝 Applications
Clicking **Helper / Moderator / Developer** opens a Discord modal (pop-up form) with role-specific
questions. On submit, the answers are posted as an embed in your `APPLICATION_LOG_CHANNEL_ID`
with **Accept** / **Deny** buttons for staff. The applicant gets DM'd the result automatically.

### 👋 Welcome
When someone joins, an embed is sent to `WELCOME_CHANNEL_ID` with their avatar, a mention, and
the member count — styled with your blue SwiftFFA branding.

### 🛒 Purchases
`/purchase` posts an embed styled like a store webhook notification (package, amount, thank-you
message) to `PURCHASE_CHANNEL_ID`. If your store platform (Tebex, BuiltByBit, etc.) supports
outgoing webhooks, you can point those at a small script that calls this same embed logic instead
of doing it manually — ask if you'd like a webhook receiver added (e.g. with Express) for
automatic purchase posting.

### 📋 Rules
`/setup-rules` posts a clean rules embed matching the 8 standard rules shown in your reference image.

---

## Project structure

```
swiftffa-bot/
├── index.js                 # Bot entry point
├── deploy-commands.js        # Registers slash commands
├── config.js                 # Branding, colors, IDs (reads from .env)
├── .env.example               # Copy to .env and fill in
├── assets/
│   └── logo.png              # Your uploaded SwiftFFA logo
├── commands/
│   ├── setup-tickets.js
│   ├── setup-applications.js
│   ├── setup-rules.js
│   ├── purchase.js
│   └── close.js
├── events/
│   ├── guildMemberAdd.js     # Welcome messages
│   └── interactionCreate.js  # Buttons, modals, slash command routing
└── utils/
    ├── embeds.js             # Shared branded embed builder
    └── tickets.js            # Shared ticket-channel creation logic
```

## Customizing the look

All branding lives in `config.js`:
- `color` — the blue used across every embed (default `#1E90FF`)
- `serverName` — shown throughout as "SwiftFFA"
- `presence.activityName` — the bot's status text ("Watching over SwiftFFA")
- `applicationRoles` — add/remove roles people can apply for
- Application questions are in `events/interactionCreate.js` under `APPLICATION_QUESTIONS`

## Notes

- This needs to run somewhere 24/7 to stay online — a VPS, or a host like Railway,
  Render, or a Raspberry Pi. Running it only from your own computer means it goes
  offline when your computer sleeps/closes.
- Node.js 18+ required.
