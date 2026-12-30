require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

for (const key of ["TOKEN", "CLIENT_ID", "GUILD_ID"]) {
  if (!process.env[key]) { console.error(`Missing ${key} in .env`); process.exit(1); }
}
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });

const commands = [
  new SlashCommandBuilder().setName("ping").setDescription("Check whether the bot is online."),
  new SlashCommandBuilder().setName("ip").setDescription("Show the Minecraft server address."),
  new SlashCommandBuilder().setName("rules").setDescription("Show AmeeroSMP rules."),
  new SlashCommandBuilder().setName("announce").setDescription("Send an announcement (admins only).")
    .addStringOption(o => o.setName("message").setDescription("Announcement text").setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("founder-request").setDescription("Apply for Founder.")
    .addStringOption(o => o.setName("reason").setDescription("Why should you become Founder?").setRequired(true)),
  new SlashCommandBuilder().setName("admin-request").setDescription("Apply for Admin.")
    .addStringOption(o => o.setName("reason").setDescription("Why should you become an admin?").setRequired(true))
].map(c => c.toJSON());

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);
client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);
  try {
    await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
    console.log("AmeeroSMP slash commands registered.");
  } catch (e) { console.error("Command registration failed:", e); }
});

client.on("guildMemberAdd", async member => {
  const id = process.env.WELCOME_CHANNEL_ID;
  if (!id) return;
  const channel = await member.guild.channels.fetch(id).catch(() => null);
  if (!channel || !channel.isTextBased()) return;
  const embed = new EmbedBuilder().setColor(0x2ecc71).setTitle("Welcome to AmeeroSMP!")
    .setDescription(`Welcome ${member} to **AmeeroSMP**! Have fun and enjoy your stay.`)
    .setThumbnail(member.user.displayAvatarURL()).setTimestamp();
  channel.send({ embeds: [embed] }).catch(console.error);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const name = interaction.commandName;
  if (name === "ping") return interaction.reply({ content: `🏓 Pong! ${client.ws.ping}ms`, ephemeral: true });
  if (name === "ip") {
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x3498db).setTitle("AmeeroSMP Minecraft Server")
      .setDescription(`**IP:** \`${process.env.MC_ADDRESS || "Add MC_ADDRESS in .env"}\``)] });
  }
  if (name === "rules") {
    const rules = process.env.SERVER_RULES || "1. Respect all players.\\n2. No cheating or exploiting.\\n3. Follow staff instructions.";
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(0xf1c40f).setTitle("AmeeroSMP Rules").setDescription(rules)] });
  }
  if (name === "announce") {
    const message = interaction.options.getString("message", true);
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(0xe67e22).setTitle("📢 AmeeroSMP Announcement")
      .setDescription(message).setFooter({ text: `By ${interaction.user.tag}` }).setTimestamp()] });
  }
  if (name === "founder-request" || name === "admin-request") {
    const channelId = process.env.APPLICATION_CHANNEL_ID;
    if (!channelId) return interaction.reply({ content: "Applications are not configured yet. Set APPLICATION_CHANNEL_ID in .env.", ephemeral: true });
    const channel = await interaction.guild.channels.fetch(channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) return interaction.reply({ content: "Application channel not found or inaccessible.", ephemeral: true });
    const type = name === "founder-request" ? "Founder" : "Admin";
    const reason = interaction.options.getString("reason", true);
    const embed = new EmbedBuilder().setColor(0x9b59b6).setTitle(`New ${type} application`)
      .addFields({ name: "Applicant", value: `${interaction.user} (${interaction.user.tag})` }, { name: "Reason", value: reason.slice(0, 1024) }).setTimestamp();
    await channel.send({ embeds: [embed] });
    return interaction.reply({ content: "Your application was sent to staff for review.", ephemeral: true });
  }
});
client.login(process.env.TOKEN);
