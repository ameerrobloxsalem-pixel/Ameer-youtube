require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  Events
} = require("discord.js");

const requiredEnv = ["TOKEN", "CLIENT_ID", "GUILD_ID"];
const missingEnv = requiredEnv.filter(key => !process.env[key]);

if (missingEnv.length) {
  console.error(`Missing required environment variables: ${missingEnv.join(", ")}`);
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

const commands = [
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check whether the bot is online."),

  new SlashCommandBuilder()
    .setName("ip")
    .setDescription("Show the Minecraft server address."),

  new SlashCommandBuilder()
    .setName("rules")
    .setDescription("Show AmeeroSMP rules."),

  new SlashCommandBuilder()
    .setName("ranks")
    .setDescription("Show AmeeroSMP staff ranks."),

  new SlashCommandBuilder()
    .setName("server")
    .setDescription("Show AmeeroSMP Discord server information."),

  new SlashCommandBuilder()
    .setName("announce")
    .setDescription("Send an announcement (server managers only).")
    .addStringOption(option =>
      option
        .setName("message")
        .setDescription("Announcement text")
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName("founder-request")
    .setDescription("Apply for the Founder role.")
    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Why should you become Founder?")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("admin-request")
    .setDescription("Apply for the Admin role.")
    .addStringOption(option =>
      option
        .setName("reason")
        .setDescription("Why should you become an Admin?")
        .setRequired(true)
    )
].map(command => command.toJSON());

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

async function getTextChannel(guild, channelId) {
  if (!channelId) return null;
  const channel = await guild.channels.fetch(channelId).catch(error => {
    console.error(`Could not fetch channel ${channelId}:`, error.message);
    return null;
  });
  return channel && channel.isTextBased() ? channel : null;
}

client.once(Events.ClientReady, async readyClient => {
  console.log(`Logged in as ${readyClient.user.tag}`);

  try {
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );
    console.log("AmeeroSMP slash commands registered successfully.");
  } catch (error) {
    console.error("Slash command registration failed:", error);
  }
});

client.on(Events.GuildMemberAdd, async member => {
  if (member.guild.id !== process.env.GUILD_ID) return;
  const channel = await getTextChannel(member.guild, process.env.WELCOME_CHANNEL_ID);
  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor(0x55DFFF)
    .setTitle("أهلاً وسهلاً بك في AmeeroSMP! 🩵")
    .setDescription(
      `أهلاً ${member}!\nنورت سيرفر **AmeeroSMP**. نتمنى لك وقتاً ممتعاً!\n\nلا تنسَ قراءة القوانين والتعرّف على مجتمعنا.`
    )
    .addFields({
      name: "عدد الأعضاء",
      value: String(member.guild.memberCount),
      inline: true
    })
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setFooter({ text: "AmeeroSMP • Community" })
    .setTimestamp();

  await channel.send({ embeds: [embed] }).catch(console.error);
});

client.on(Events.GuildMemberRemove, async member => {
  if (member.guild.id !== process.env.GUILD_ID) return;
  const channel = await getTextChannel(member.guild, process.env.GOODBYE_CHANNEL_ID);
  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor(0x87939E)
    .setTitle("غادر أحد الأعضاء")
    .setDescription(`غادر **${member.user.tag}** سيرفر **AmeeroSMP**. نتمنى له التوفيق!`)
    .setFooter({ text: "AmeeroSMP" })
    .setTimestamp();

  await channel.send({ embeds: [embed] }).catch(console.error);
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (!interaction.guild || interaction.guild.id !== process.env.GUILD_ID) return;

  try {
    const commandName = interaction.commandName;

    if (commandName === "ping") {
      return interaction.reply({
        content: `🏓 Pong! ${client.ws.ping}ms`,
        ephemeral: true
      });
    }

    if (commandName === "ip") {
      const address = process.env.MC_ADDRESS || "لم تتم إضافة عنوان السيرفر بعد.";
      const embed = new EmbedBuilder()
        .setColor(0x55DFFF)
        .setTitle("🌍 AmeeroSMP Minecraft Server")
        .setDescription(`**IP:** \`${address}\``);
      return interaction.reply({ embeds: [embed] });
    }

    if (commandName === "rules") {
      const defaultRules = [
        "1. احترم جميع اللاعبين.",
        "2. يمنع الغش واستغلال الثغرات.",
        "3. يمنع التخريب والسرقة المخالفة لقوانين السيرفر.",
        "4. يمنع السب والإزعاج.",
        "5. اتبع تعليمات الإدارة."
      ].join("\n");
      const rules = process.env.SERVER_RULES
        ? process.env.SERVER_RULES.replace(/\\n/g, "\n")
        : defaultRules;

      const embed = new EmbedBuilder()
        .setColor(0xF1C40F)
        .setTitle("📜 قوانين AmeeroSMP")
        .setDescription(rules);
      return interaction.reply({ embeds: [embed] });
    }

    if (commandName === "ranks") {
      const embed = new EmbedBuilder()
        .setColor(0x55DFFF)
        .setTitle("🏆 رتب AmeeroSMP")
        .setDescription([
          "👑 **Founder** — المؤسس",
          "⚖️ **Chief Justice** — رئيس المحكمة",
          "⚖️ **Judge** — القاضي",
          "📋 **Prosecutor** — المدعي العام",
          "🛡️ **Lawyer** — المحامي",
          "🔴 **Head Admin** — رئيس الإدارة",
          "🟠 **Admin** — إداري",
          "🟡 **Moderator** — مشرف",
          "🟢 **Helper** — مساعد"
        ].join("\n"));
      return interaction.reply({ embeds: [embed] });
    }

    if (commandName === "server") {
      const embed = new EmbedBuilder()
        .setColor(0x55DFFF)
        .setTitle("🩵 AmeeroSMP")
        .setDescription("مجتمع واحد، قوانين واحدة! أهلاً بك في سيرفر AmeeroSMP.")
        .addFields({
          name: "عدد أعضاء Discord",
          value: String(interaction.guild.memberCount),
          inline: true
        });
      return interaction.reply({ embeds: [embed] });
    }

    if (commandName === "announce") {
      const message = interaction.options.getString("message", true);
      const embed = new EmbedBuilder()
        .setColor(0xE67E22)
        .setTitle("📢 إعلان AmeeroSMP")
        .setDescription(message)
        .setFooter({ text: `بواسطة ${interaction.user.tag}` })
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }

    if (commandName === "founder-request" || commandName === "admin-request") {
      const channel = await getTextChannel(
        interaction.guild,
        process.env.APPLICATION_CHANNEL_ID
      );

      if (!channel) {
        return interaction.reply({
          content: "قناة الطلبات غير مضبوطة. أضف APPLICATION_CHANNEL_ID في إعدادات الاستضافة.",
          ephemeral: true
        });
      }

      const roleName = commandName === "founder-request" ? "Founder" : "Admin";
      const reason = interaction.options.getString("reason", true);

      const embed = new EmbedBuilder()
        .setColor(0x9B59B6)
        .setTitle(`طلب رتبة ${roleName}`)
        .addFields(
          { name: "مقدم الطلب", value: `${interaction.user} (${interaction.user.tag})` },
          { name: "السبب", value: reason.slice(0, 1024) }
        )
        .setTimestamp();

      await channel.send({ embeds: [embed] });
      return interaction.reply({
        content: "تم إرسال طلبك إلى الإدارة للمراجعة. 🩵",
        ephemeral: true
      });
    }
  } catch (error) {
    console.error("Interaction error:", error);
    const response = {
      content: "حدث خطأ أثناء تنفيذ الأمر. حاول مرة أخرى لاحقاً.",
      ephemeral: true
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(response).catch(console.error);
    } else {
      await interaction.reply(response).catch(console.error);
    }
  }
});

client.login(process.env.TOKEN).catch(error => {
  console.error("Discord login failed:", error);
  process.exit(1);
});
