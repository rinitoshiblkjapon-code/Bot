// ===============================================
// DISCORD BOT COMPLETO - ECONOMÍA, MINIJUEGOS, TICKETS
// Autor: Sistema Avanzado
// Prefijo: >
// ===============================================

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  StringSelectMenuBuilder,
  PermissionFlagsBits,
  Events,
  ActivityType
} = require('discord.js');
const fs = require('fs');
const path = require('path');

// ✅ AGREGAR KEEP ALIVE
const keep_alive = require('./server.js');

// ===============================================
// CONFIGURACIÓN INICIAL
// ===============================================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const PREFIX = '>';
const TOKEN = 'token_aqui';

// ===============================================
// IDS DE ROLES
// ===============================================
const ADMIN_ROLE_ID = '1400951955441979543';
const MOD_ROLE_ID = '1400951910932156456';
const VIP_ROLE_ID = '1412534291946012880';

// ===============================================
// IDS DE CATEGORIAS Y CANALES
// ===============================================
const TICKETS_CATEGORY_ID = '1476585246685139055';
const VOICE_VIP_CATEGORY_ID = '1476599908478746715';
const POSTULACIONES_CATEGORY_ID = '1476603211417653248';
const EVENTOS_CATEGORY_ID = '1476614705081618493';
const EVENTOS_CHANNEL_ID = '1412282127923281961';

let TICKETS_CHANNEL_ID = null;

// ===============================================
// URLs DE IMÁGENES PERSONALIZABLES
// ===============================================
const IMAGES = {
  ticket: 'https://i.imgur.com/pv5dIMI.jpg',
  evento: 'https://tenor.com/cdIxx6m0VDU.gif',
  postulacion: 'https://tenor.com/oopN0Kk3vfA.gif'
};

// ===============================================
// MASCOTAS
// ===============================================
const pets = [
  { name: 'Gato', emoji: '🐱', image: 'https://i.imgur.com/gato.png', money: 5, exp: 3 },
  { name: 'Perro', emoji: '🐶', image: 'https://i.imgur.com/perro.png', money: 7, exp: 5 },
  { name: 'Conejo', emoji: '🐰', image: 'https://i.imgur.com/conejo.png', money: 6, exp: 4 },
  { name: 'Pajaro', emoji: '🐦', image: 'https://i.imgur.com/pajaro.png', money: 4, exp: 3 },
];

// ===============================================
// PERSONAJES GACHA
// ===============================================
const characters = [
  { name: 'Asuna', rarity: '⭐⭐⭐⭐⭐', image: 'https://i.imgur.com/asuna.png' },
  { name: 'Rem', rarity: '⭐⭐⭐⭐⭐', image: 'https://i.imgur.com/rem.png' },
  { name: 'Emilia', rarity: '⭐⭐⭐⭐', image: 'https://i.imgur.com/emilia.png' },
  { name: 'Miku', rarity: '⭐⭐⭐⭐', image: 'https://i.imgur.com/miku.png' },
  { name: 'Rin', rarity: '⭐⭐⭐', image: 'https://i.imgur.com/rin.png' },
  { name: 'Saber', rarity: '⭐⭐⭐⭐⭐', image: 'https://i.imgur.com/saber.png' },
  { name: 'Tohka', rarity: '⭐⭐⭐⭐', image: 'https://i.imgur.com/tohka.png' },
  { name: 'Kurumi', rarity: '⭐⭐⭐⭐⭐', image: 'https://i.imgur.com/kurumi.png' },
];

// ===============================================
// TIENDA DE ITEMS
// ===============================================
const shopItems = {
  'pico': { name: 'Pico', emoji: '⛏️', price: 100 },
  'caña': { name: 'Caña de Pescar', emoji: '🎣', price: 150 },
  'corazón': { name: 'Corazón Extra', emoji: '❤️', price: 200 },
  'brújula': { name: 'Brújula', emoji: '💎', price: 300 },
  'linterna': { name: 'Linterna', emoji: '🔦', price: 250 },
  'mochila': { name: 'Mochila', emoji: '🎒', price: 400 },
};

// ===============================================
// PALABRAS PARA MINIJUEGOS
// ===============================================
const palabras = ['discord', 'programacion', 'javascript', 'bot', 'economia', 'minijuego', 'servidor', 'github', 'desarrollo', 'python'];

// ===============================================
// COOLDOWNS
// ===============================================
const cooldowns = {
  daily: {},
  minar: {},
  pescar: {},
  explorar: {},
  mascota: {}
};

const DAILY_COOLDOWN = 86400000;
const MINIJUEGO_COOLDOWN = 60000;
const MASCOTA_COOLDOWN = 300000;

// ===============================================
// RUTAS DE BASE DE DATOS
// ===============================================

const dbPath = path.join(__dirname, 'database');
if (!fs.existsSync(dbPath)) fs.mkdirSync(dbPath);

const ECONOMY_DB = path.join(dbPath, 'economy.json');
const EXPERIENCE_DB = path.join(dbPath, 'experience.json');
const VOICE_ROOMS_DB = path.join(dbPath, 'voice_rooms.json');
const PETS_DB = path.join(dbPath, 'pets.json');
const CONFIG_DB = path.join(dbPath, 'config.json');
const EVENTS_DB = path.join(dbPath, 'events.json');
const POSTULATIONS_DB = path.join(dbPath, 'postulations.json');

// ===============================================
// FUNCIONES DE BASE DE DATOS
// ===============================================

function loadDB(dbFile, defaultData = {}) {
  try {
    if (fs.existsSync(dbFile)) {
      const data = fs.readFileSync(dbFile, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.log(`[ERROR] Cargar ${dbFile}:`, error.message);
  }
  return defaultData;
}

function saveDB(dbFile, data) {
  try {
    fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error(`[ERROR] Guardar ${dbFile}:`, error.message);
  }
}

// ===============================================
// FUNCIONES AUXILIARES
// ===============================================

function removeAccents(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function normalizeCommand(cmd) {
  if (!cmd) return '';
  return removeAccents(cmd).toLowerCase().trim();
}

function getEconomyData(userId) {
  const data = loadDB(ECONOMY_DB, {});
  if (!data[userId]) {
    data[userId] = { balance: 100, inventory: {}, stats: {} };
    saveDB(ECONOMY_DB, data);
  }
  return data[userId];
}

function updateEconomy(userId, newData) {
  const data = loadDB(ECONOMY_DB, {});
  if (!data[userId]) {
    data[userId] = { balance: 100, inventory: {}, stats: {} };
  }
  data[userId] = { ...data[userId], ...newData };
  saveDB(ECONOMY_DB, data);
}

function getExperienceData(userId) {
  const data = loadDB(EXPERIENCE_DB, {});
  if (!data[userId]) {
    data[userId] = { level: 0, exp: 0 };
    saveDB(EXPERIENCE_DB, data);
  }
  return data[userId];
}

function updateExperience(userId, exp) {
  const data = loadDB(EXPERIENCE_DB, {});
  if (!data[userId]) {
    data[userId] = { level: 0, exp: 0 };
  }

  data[userId].exp += exp;
  data[userId].level = Math.floor(data[userId].exp / 100);

  saveDB(EXPERIENCE_DB, data);
  return data[userId];
}

function getPetData(userId) {
  const data = loadDB(PETS_DB, {});
  return data[userId] || null;
}

function updatePet(userId, pet) {
  const data = loadDB(PETS_DB, {});
  data[userId] = pet;
  saveDB(PETS_DB, data);
}

function checkCooldown(userId, commandType) {
  const now = Date.now();
  const userCooldowns = cooldowns[commandType];

  if (userCooldowns[userId]) {
    const expirationTime = userCooldowns[userId] + (commandType === 'daily' ? DAILY_COOLDOWN : commandType === 'mascota' ? MASCOTA_COOLDOWN : MINIJUEGO_COOLDOWN);

    if (now < expirationTime) {
      const timeLeft = (expirationTime - now) / 1000;
      return Math.ceil(timeLeft);
    }
  }

  userCooldowns[userId] = now;
  return 0;
}

function getCharacterInfo(name) {
  const normalizedName = normalizeCommand(name);
  return characters.find(c => normalizeCommand(c.name) === normalizedName);
}

// ===============================================
// COMANDO: BALANCE
// ===============================================

async function handleBalance(message, args) {
  try {
    const user = message.mentions.users.first() || message.author;
    const economyData = getEconomyData(user.id);
    const petData = getPetData(user.id);

    const inventoryText = Object.keys(economyData.inventory).length > 0 
      ? Object.entries(economyData.inventory).map(([k, v]) => {
          const shopItem = shopItems[k];
          const charItem = getCharacterInfo(k);
          const emoji = shopItem?.emoji || charItem ? '🎴' : '📦';
          const name = shopItem?.name || charItem?.name || k;
          return `${emoji} ${name}: ${v}`;
        }).join('\n') 
      : 'Vacío';

    const petText = petData ? `${petData.emoji} ${petData.name}` : 'Sin mascota';

    const embed = new EmbedBuilder()
      .setColor('#FFD700')
      .setTitle(`💰 Balance de ${user.username}`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: '💵 Monedas', value: `${economyData.balance.toLocaleString()}`, inline: true },
        { name: '🎒 Inventario', value: inventoryText, inline: true },
        { name: '🐾 Mascota', value: petText, inline: true }
      )
      .setFooter({ text: 'Sistema de Economía', iconURL: message.author.displayAvatarURL() })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleBalance:', error);
    await message.reply('❌ Error al obtener el balance').catch(() => {});
  }
}

// ===============================================
// COMANDO: INVENTARIO
// ===============================================

async function handleInventario(message, args) {
  try {
    const user = message.mentions.users.first() || message.author;
    const economyData = getEconomyData(user.id);

    const description = Object.keys(economyData.inventory).length > 0 
      ? Object.entries(economyData.inventory).map(([k, v]) => {
          const shopItem = shopItems[k];
          const charItem = getCharacterInfo(k);
          const emoji = shopItem?.emoji || charItem ? '🎴' : '📦';
          const name = shopItem?.name || charItem?.name || k;
          return `${emoji} **${name}**: ${v}`;
        }).join('\n') 
      : '❌ Inventario vacío';

    const embed = new EmbedBuilder()
      .setColor('#4169E1')
      .setTitle(`🎒 Inventario de ${user.username}`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true }))
      .setDescription(description)
      .setFooter({ text: 'Sistema de Economía' })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleInventario:', error);
    await message.reply('❌ Error al obtener inventario').catch(() => {});
  }
}

// ===============================================
// COMANDO: VENDER GACHA O ITEM
// ===============================================

async function handleVender(message, args) {
  try {
    const item = normalizeCommand(args[0] || '');
    const cantidad = parseInt(args[1]) || 1;
    const userId = message.author.id;
    const economyData = getEconomyData(userId);

    // Buscar en items normalizados
    let shopItem = null;
    for (const [key, value] of Object.entries(shopItems)) {
      if (normalizeCommand(key) === item) {
        shopItem = value;
        break;
      }
    }

    const charItem = getCharacterInfo(item);
    const itemObj = shopItem || charItem;

    if (!item || !itemObj) {
      return await message.reply('❌ Uso: `>vender <item|personaje> [cantidad]`\nEjemplo: `>vender pico 2` o `>vender miku 1`\n\nItems: ' + Object.keys(shopItems).join(', ') + '\n\nPersonajes: ' + characters.map(c => c.name).join(', '));
    }

    // Buscar el inventario normalizando
    let inventoryKey = null;
    for (const key of Object.keys(economyData.inventory)) {
      if (normalizeCommand(key) === item) {
        inventoryKey = key;
        break;
      }
    }

    if (!inventoryKey || !economyData.inventory[inventoryKey] || economyData.inventory[inventoryKey] <= 0) {
      return await message.reply(`❌ No tienes **${itemObj.name}** en tu inventario`);
    }

    if (economyData.inventory[inventoryKey] < cantidad) {
      return await message.reply(`❌ Solo tienes ${economyData.inventory[inventoryKey]} **${itemObj.name}**`);
    }

    // Precio diferenciado para gachas y items
    let precioVenta;
    if (charItem) {
      precioVenta = 100; // Los gachas se venden por 100 monedas cada uno
    } else {
      precioVenta = Math.floor(shopItem.price * 0.5); // Los items se venden al 50%
    }

    const totalVenta = precioVenta * cantidad;

    economyData.inventory[inventoryKey] -= cantidad;
    if (economyData.inventory[inventoryKey] <= 0) {
      delete economyData.inventory[inventoryKey];
    }
    economyData.balance += totalVenta;
    updateEconomy(userId, economyData);

    const emoji = shopItem?.emoji || '⛩️☯🌸';
    const sellEmbed = new EmbedBuilder()
      .setColor('#FF6347')
      .setTitle('💸 ¡Venta Exitosa!')
      .setDescription(`Vendiste: **${cantidad}x ${emoji} ${itemObj.name}**`)
      .addFields(
        { name: '💰 Precio Unitario', value: `${precioVenta} monedas`, inline: true },
        { name: '💵 Total Obtenido', value: `${totalVenta} monedas`, inline: true },
        { name: '💳 Balance Actual', value: `${economyData.balance.toLocaleString()} monedas`, inline: true }
      )
      .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: '¡Gracias por vender!' })
      .setTimestamp();

    await message.reply({ embeds: [sellEmbed] });
  } catch (error) {
    console.error('[ERROR] handleVender:', error);
    await message.reply('❌ Error al vender').catch(() => {});
  }
}

// ===============================================
// COMANDO: REGALAR ITEM O GACHA
// ===============================================

async function handleRegalar(message, args) {
  try {
    const targetUser = message.mentions.users.first();
    const item = normalizeCommand(args[1] || '');
    const cantidad = parseInt(args[2]) || 1;
    const userId = message.author.id;
    const economyData = getEconomyData(userId);

    if (!targetUser) {
      return await message.reply('❌ Uso: `>regalar @usuario <item|personaje> [cantidad]`\nEjemplo: `>regalar @juanito pico 2` o `>regalar @juanito miku 1`');
    }

    // Buscar en items normalizados
    let shopItem = null;
    for (const [key, value] of Object.entries(shopItems)) {
      if (normalizeCommand(key) === item) {
        shopItem = value;
        break;
      }
    }

    const charItem = getCharacterInfo(item);
    const itemObj = shopItem || charItem;

    if (!item || !itemObj) {
      return await message.reply('❌ Item o personaje no válido');
    }

    // Buscar el inventario normalizando
    let inventoryKey = null;
    for (const key of Object.keys(economyData.inventory)) {
      if (normalizeCommand(key) === item) {
        inventoryKey = key;
        break;
      }
    }

    if (!inventoryKey || !economyData.inventory[inventoryKey] || economyData.inventory[inventoryKey] <= 0) {
      return await message.reply(`❌ No tienes **${itemObj.name}** en tu inventario`);
    }

    if (economyData.inventory[inventoryKey] < cantidad) {
      return await message.reply(`❌ Solo tienes ${economyData.inventory[inventoryKey]} **${itemObj.name}**`);
    }

    const targetData = getEconomyData(targetUser.id);

    economyData.inventory[inventoryKey] -= cantidad;
    if (economyData.inventory[inventoryKey] <= 0) {
      delete economyData.inventory[inventoryKey];
    }

    // Usar la clave del inventario original para el regalo
    targetData.inventory[inventoryKey] = (targetData.inventory[inventoryKey] || 0) + cantidad;

    updateEconomy(userId, economyData);
    updateEconomy(targetUser.id, targetData);

    const emoji = shopItem?.emoji || '⛩️☯🌸';
    const giftEmbed = new EmbedBuilder()
      .setColor('#00CED1')
      .setTitle('🎁 ¡Regalo Enviado!')
      .setDescription(`${message.author.username} te regaló: **${cantidad}x ${emoji} ${itemObj.name}**`)
      .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: '¡Qué generosidad!' })
      .setTimestamp();

    const confirmEmbed = new EmbedBuilder()
      .setColor('#00CED1')
      .setTitle('✅ Regalo Enviado')
      .setDescription(`Regalaste **${cantidad}x ${emoji} ${itemObj.name}** a ${targetUser}`)
      .setTimestamp();

    try {
      await targetUser.send({ embeds: [giftEmbed] });
    } catch (e) {}

    await message.reply({ embeds: [confirmEmbed] });
  } catch (error) {
    console.error('[ERROR] handleRegalar:', error);
    await message.reply('❌ Error al regalar').catch(() => {});
  }
}

// ===============================================
// COMANDO: MONEDAS (ADMIN)
// ===============================================

async function handleMonedas(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID)) {
      return await message.reply('❌ Solo administradores');
    }

    const user = message.mentions.users.first();
    const action = normalizeCommand(args[1] || '');
    const amount = parseInt(args[2]) || 0;

    if (!user || !action || isNaN(amount) || amount <= 0) {
      return await message.reply('❌ Uso: `>monedas @usuario <agregar|quitar> <cantidad>`\nEjemplo: `>monedas @juanito agregar 1000`');
    }

    const economyData = getEconomyData(user.id);

    if (action === 'agregar') {
      economyData.balance += amount;
      updateEconomy(user.id, economyData);

      const addEmbed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle('💰 Monedas Agregadas')
        .setDescription(`Se agregaron **${amount}** monedas a ${user.username}`)
        .addFields(
          { name: 'Nuevo Balance', value: `${economyData.balance.toLocaleString()}`, inline: true }
        )
        .setTimestamp();

      try {
        await user.send({ embeds: [addEmbed] });
      } catch (e) {}

      await message.reply({ embeds: [addEmbed] });
    } else if (action === 'quitar') {
      economyData.balance -= amount;
      if (economyData.balance < 0) economyData.balance = 0;
      updateEconomy(user.id, economyData);

      const removeEmbed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('💸 Monedas Retiradas')
        .setDescription(`Se retiraron **${amount}** monedas de ${user.username}`)
        .addFields(
          { name: 'Nuevo Balance', value: `${economyData.balance.toLocaleString()}`, inline: true }
        )
        .setTimestamp();

      try {
        await user.send({ embeds: [removeEmbed] });
      } catch (e) {}

      await message.reply({ embeds: [removeEmbed] });
    } else {
      return await message.reply('❌ La acción debe ser `agregar` o `quitar`');
    }
  } catch (error) {
    console.error('[ERROR] handleMonedas:', error);
    await message.reply('❌ Error al modificar monedas').catch(() => {});
  }
}

// ===============================================
// MINIJUEGO: MINAR
// ===============================================

async function handleMinar(message, args) {
  try {
    const userId = message.author.id;
    const timeLeft = checkCooldown(userId, 'minar');

    if (timeLeft > 0) {
      return await message.reply(`⏳ Puedes volver a minar en **${timeLeft}s**`);
    }

    const economyData = getEconomyData(userId);

    if (!economyData.inventory['pico'] || economyData.inventory['pico'] <= 0) {
      return await message.reply('❌ Necesitas un **pico** para minar. Usa `>tienda` para comprarlo.');
    }

    const chances = { success: 0.6, death: 0.3, nothing: 0.1 };
    const random = Math.random();
    let reward = 0;
    let message_text = '';

    if (random < chances.success) {
      reward = Math.floor(Math.random() * (150 - 50) + 50);
      message_text = `✅ ¡Excelente minería! Obtuviste **${reward}** monedas`;
    } else if (random < chances.success + chances.death) {
      reward = -Math.floor(Math.random() * (100 - 20) + 20);
      message_text = `💀 ¡MORISTE EN LA MINA! Perdiste **${Math.abs(reward)}** monedas y debes escapar`;
    } else {
      reward = 0;
      message_text = `⚪ No encontraste nada interesante`;
    }

    economyData.balance += reward;
    economyData.inventory['pico']--;
    updateEconomy(userId, economyData);
    updateExperience(userId, 10);

    const embed = new EmbedBuilder()
      .setColor(reward >= 0 ? '#00FF00' : '#FF0000')
      .setTitle('⛏️ Resultados de la Minería')
      .setDescription(message_text)
      .addFields(
        { name: '💰 Balance Actual', value: `${economyData.balance.toLocaleString()}`, inline: true },
        { name: '⛏️ Picos Restantes', value: `${economyData.inventory['pico']}`, inline: true }
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleMinar:', error);
    await message.reply('❌ Error en minar').catch(() => {});
  }
}

// ===============================================
// MINIJUEGO: PESCAR
// ===============================================

async function handlePescar(message, args) {
  try {
    const userId = message.author.id;
    const timeLeft = checkCooldown(userId, 'pescar');

    if (timeLeft > 0) {
      return await message.reply(`⏳ Puedes volver a pescar en **${timeLeft}s**`);
    }

    const economyData = getEconomyData(userId);

    if (!economyData.inventory['caña'] || economyData.inventory['caña'] <= 0) {
      return await message.reply('❌ Necesitas una **caña** para pescar. Usa `>tienda` para comprarla.');
    }

    const locations = ['río', 'océano', 'lago', 'cascada'];
    const location = locations[Math.floor(Math.random() * locations.length)];

    const chances = { success: 0.55, death: 0.35, nothing: 0.1 };
    const random = Math.random();
    let reward = 0;
    let message_text = '';

    if (random < chances.success) {
      const fishes = ['Bagre', 'Trucha', 'Salmón', 'Carpa'];
      const fish_type = fishes[Math.floor(Math.random() * fishes.length)];
      reward = Math.floor(Math.random() * (200 - 60) + 60);
      message_text = `🎣 ¡Pescaste un **${fish_type}** en el ${location}! Ganaste **${reward}** monedas`;
    } else if (random < chances.success + chances.death) {
      reward = -Math.floor(Math.random() * (80 - 15) + 15);
      message_text = `🌊 ¡TE AHOGASTE EN EL ${location.toUpperCase()}! Perdiste **${Math.abs(reward)}** monedas`;
    } else {
      reward = 0;
      message_text = `⚪ No pescaste nada en el ${location}`;
    }

    economyData.balance += reward;
    economyData.inventory['caña']--;
    updateEconomy(userId, economyData);
    updateExperience(userId, 15);

    const embed = new EmbedBuilder()
      .setColor(reward >= 0 ? '#0099FF' : '#FF0000')
      .setTitle('🎣 Resultados de la Pesca')
      .setDescription(message_text)
      .addFields(
        { name: '📍 Ubicación', value: location, inline: true },
        { name: '💰 Balance Actual', value: `${economyData.balance.toLocaleString()}`, inline: true }
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handlePescar:', error);
    await message.reply('❌ Error en pescar').catch(() => {});
  }
}

// ===============================================
// MINIJUEGO: EXPLORAR
// ===============================================

async function handleExplorar(message, args) {
  try {
    const userId = message.author.id;
    const timeLeft = checkCooldown(userId, 'explorar');

    if (timeLeft > 0) {
      return await message.reply(`⏳ Puedes volver a explorar en **${timeLeft}s**`);
    }

    const economyData = getEconomyData(userId);
    const locations = ['Bosque Encantado', 'Cueva Misteriosa', 'Ruinas Antiguas', 'Castillo Abandonado', 'Montaña Nevada'];
    const location = locations[Math.floor(Math.random() * locations.length)];

    const chances = { treasure: 0.35, danger: 0.45, death: 0.2 };
    const random = Math.random();
    let reward = 0;
    let message_text = '';

    if (random < chances.treasure) {
      reward = Math.floor(Math.random() * (300 - 100) + 100);
      message_text = `💎 ¡Encontraste un tesoro en ${location}! Ganaste **${reward}** monedas`;
    } else if (random < chances.treasure + chances.danger) {
      reward = -Math.floor(Math.random() * (150 - 50) + 50);
      message_text = `⚠️ ¡Encontraste un peligro en ${location}! Perdiste **${Math.abs(reward)}** monedas`;
    } else {
      reward = -Math.floor(Math.random() * (120 - 40) + 40);
      message_text = `💀 ¡MORISTE EN ${location.toUpperCase()}! Perdiste **${Math.abs(reward)}** monedas`;
    }

    economyData.balance += reward;
    updateEconomy(userId, economyData);
    updateExperience(userId, 20);

    const embed = new EmbedBuilder()
      .setColor(reward >= 0 ? '#00FF00' : '#FF0000')
      .setTitle('🗺️ Resultados de Exploración')
      .setDescription(message_text)
      .addFields(
        { name: '📍 Ubicación', value: location, inline: true },
        { name: '💰 Balance Actual', value: `${economyData.balance.toLocaleString()}`, inline: true }
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleExplorar:', error);
    await message.reply('❌ Error en explorar').catch(() => {});
  }
}

// ===============================================
// MINIJUEGO: ADIVINAR
// ===============================================

async function handleAdivinar(message, args) {
  try {
    const userId = message.author.id;
    const palabra = palabras[Math.floor(Math.random() * palabras.length)];
    const revealed = Math.ceil(palabra.length / 2);
    const pista = palabra.substring(0, revealed) + '_'.repeat(palabra.length - revealed);

    const embed = new EmbedBuilder()
      .setColor('#9370DB')
      .setTitle('🎮 Adivina la Palabra')
      .setDescription(`**Pista:** ${pista}\n**Letras:** ${palabra.length}\n\nEscribe la palabra completa para adivinar`)
      .setFooter({ text: 'Solo tienes 1 intento' })
      .setTimestamp();

    const sentMsg = await message.reply({ embeds: [embed] });

    const filter = (msg) => msg.author.id === userId && msg.content.toLowerCase() !== PREFIX;
    const collector = message.channel.createMessageCollector({ filter, max: 1 });

    collector.on('collect', (msg) => {
      const guess = normalizeCommand(msg.content);

      if (guess === palabra) {
        const reward = 150;
        const economyData = getEconomyData(userId);
        economyData.balance += reward;
        updateEconomy(userId, economyData);
        updateExperience(userId, 20);

        const correctEmbed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ ¡Correcto!')
          .setDescription(`La palabra era: **${palabra}**\nGanaste **${reward}** monedas`)
          .setTimestamp();

        msg.reply({ embeds: [correctEmbed] }).catch(() => {});
      } else {
        const wrongEmbed = new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('❌ Incorrecto')
          .setDescription(`La palabra correcta era: **${palabra}**`)
          .setTimestamp();

        msg.reply({ embeds: [wrongEmbed] }).catch(() => {});
      }
    });
  } catch (error) {
    console.error('[ERROR] handleAdivinar:', error);
    await message.reply('❌ Error en adivinar').catch(() => {});
  }
}

// ===============================================
// MINIJUEGO: AHORCADO
// ===============================================

async function handleAhorcado(message, args) {
  try {
    const userId = message.author.id;
    const palabra = palabras[Math.floor(Math.random() * palabras.length)];
    let guessed = [];
    let mistakes = 0;
    const maxMistakes = 6;

    const displayWord = () => palabra.split('').map(l => guessed.includes(l) ? l : '*').join(' ');

    const embed = new EmbedBuilder()
      .setColor('#FF6347')
      .setTitle('🎮 Ahorcado')
      .setDescription(`**Palabra:** ${displayWord()}\n**Letras:** ${palabra.length}\n\nEscribe las letras una por una`)
      .addFields(
        { name: '❌ Errores', value: `${mistakes}/${maxMistakes}`, inline: true },
        { name: '📝 Letras', value: guessed.join(', ') || 'Ninguna', inline: true }
      )
      .setTimestamp();

    const sentMsg = await message.reply({ embeds: [embed] });

    const filter = (msg) => msg.author.id === userId && msg.content.length === 1 && /[a-z]/i.test(msg.content);
    const collector = message.channel.createMessageCollector({ filter });

    collector.on('collect', (msg) => {
      const letra = normalizeCommand(msg.content);

      if (guessed.includes(letra)) {
        msg.reply('⚠️ Ya adivinaste esa letra').catch(() => {});
        return;
      }

      guessed.push(letra);

      if (!palabra.includes(letra)) {
        mistakes++;
      }

      const current = displayWord();

      if (current.replace(/ /g, '') === palabra) {
        const reward = 200;
        const economyData = getEconomyData(userId);
        economyData.balance += reward;
        updateEconomy(userId, economyData);
        updateExperience(userId, 25);

        const winEmbed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ ¡Ganaste!')
          .setDescription(`La palabra era: **${palabra}**\nGanaste **${reward}** monedas`)
          .setTimestamp();

        collector.stop();
        message.channel.send({ embeds: [winEmbed] }).catch(() => {});
      } else if (mistakes >= maxMistakes) {
        const loseEmbed = new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('💀 Perdiste')
          .setDescription(`La palabra era: **${palabra}**`)
          .setTimestamp();

        collector.stop();
        message.channel.send({ embeds: [loseEmbed] }).catch(() => {});
      } else {
        const updateEmbed = new EmbedBuilder()
          .setColor('#FF6347')
          .setTitle('🎮 Ahorcado')
          .setDescription(`**Palabra:** ${current}`)
          .addFields(
            { name: '❌ Errores', value: `${mistakes}/${maxMistakes}`, inline: true },
            { name: '📝 Letras', value: guessed.join(', '), inline: true }
          )
          .setTimestamp();

        msg.reply({ embeds: [updateEmbed] }).catch(() => {});
      }
    });
  } catch (error) {
    console.error('[ERROR] handleAhorcado:', error);
    await message.reply('❌ Error en ahorcado').catch(() => {});
  }
}

// ===============================================
// MINIJUEGO: SLOT
// ===============================================

async function handleSlot(message, args) {
  try {
    const userId = message.author.id;
    const economyData = getEconomyData(userId);
    const bet = parseInt(args[0]) || 50;

    if (isNaN(bet)) {
      return await message.reply('❌ La apuesta debe ser un número válido');
    }

    if (bet < 10) {
      return await message.reply('❌ La apuesta mínima es 10 monedas');
    }

    if (economyData.balance < bet) {
      return await message.reply(`❌ No tienes suficientes monedas. Tienes ${economyData.balance}`);
    }

    economyData.balance -= bet;

    const symbols = ['🍎', '🍊', '🍇', '🍓', '⭐', '💎'];
    const reels = [
      symbols[Math.floor(Math.random() * symbols.length)],
      symbols[Math.floor(Math.random() * symbols.length)],
      symbols[Math.floor(Math.random() * symbols.length)]
    ];

    let reward = 0;

    if (reels[0] === reels[1] && reels[1] === reels[2]) {
      reward = bet * 50;
    } else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) {
      reward = bet * 3;
    }

    economyData.balance += reward;
    updateEconomy(userId, economyData);
    updateExperience(userId, 5);

    const embed = new EmbedBuilder()
      .setColor(reward > 0 ? '#00FF00' : '#FFA500')
      .setTitle('🎰 Máquina Tragamonedas')
      .setDescription(`${reels.join(' ')}`)
      .addFields(
        { name: '💵 Apuesta', value: `${bet}`, inline: true },
        { name: '🏆 Ganancia', value: `${reward}`, inline: true },
        { name: '💰 Balance', value: `${economyData.balance.toLocaleString()}`, inline: true }
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleSlot:', error);
    await message.reply('❌ Error en slots').catch(() => {});
  }
}

// ===============================================
// MINIJUEGO: GACHA
// ===============================================

async function handleGacha(message, args) {
  try {
    const userId = message.author.id;
    const economyData = getEconomyData(userId);
    const cost = 200;

    if (economyData.balance < cost) {
      return await message.reply(`❌ Necesitas ${cost} monedas. Tienes ${economyData.balance}`);
    }

    economyData.balance -= cost;

    const character = characters[Math.floor(Math.random() * characters.length)];

    if (!economyData.inventory[character.name]) {
      economyData.inventory[character.name] = 1;
    } else {
      economyData.inventory[character.name]++;
    }

    updateEconomy(userId, economyData);
    updateExperience(userId, 30);

    const embed = new EmbedBuilder()
      .setColor('#FF1493')
      .setTitle('🎴 ¡Resultado del Gacha!')
      .setDescription(`**${character.name}**`)
      .addFields(
        { name: '⭐ Rareza', value: character.rarity, inline: true },
        { name: '💰 Balance', value: `${economyData.balance.toLocaleString()}`, inline: true },
        { name: '📦 Cantidad', value: `${economyData.inventory[character.name]}`, inline: true }
      )
      .setImage(character.image)
      .setTimestamp();

    const thankYouEmbed = new EmbedBuilder()
      .setColor('#FFD700')
      .setTitle('¡Gracias por tu compra!')
      .setDescription('Esperamos que disfrutes tu nuevo personaje')
      .setImage('https://media1.tenor.com/m/P7hCyZlzDH4AAAAC/wink-anime.gif')
      .setTimestamp();

    await message.reply({ embeds: [embed] });
    await message.channel.send({ embeds: [thankYouEmbed] }).catch(() => {});
  } catch (error) {
    console.error('[ERROR] handleGacha:', error);
    await message.reply('❌ Error en gacha').catch(() => {});
  }
}

// ===============================================
// COMANDO: DAILY
// ===============================================

async function handleDaily(message, args) {
  try {
    const userId = message.author.id;
    const timeLeft = checkCooldown(userId, 'daily');

    if (timeLeft > 0) {
      const hours = Math.floor(timeLeft / 3600);
      const minutes = Math.floor((timeLeft % 3600) / 60);
      return await message.reply(`⏳ Vuelve en **${hours}h ${minutes}m**`);
    }

    const economyData = getEconomyData(userId);
    const reward = 500;

    economyData.balance += reward;
    updateEconomy(userId, economyData);
    updateExperience(userId, 50);

    const embed = new EmbedBuilder()
      .setColor('#FFD700')
      .setTitle('🎁 Recompensa Diaria')
      .setDescription(`¡Obtuviste tu recompensa diaria!`)
      .addFields(
        { name: '💵 Monedas', value: `+${reward}`, inline: true },
        { name: '⭐ Experiencia', value: `+50`, inline: true },
        { name: '💰 Balance Total', value: `${economyData.balance.toLocaleString()}`, inline: true }
      )
      .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleDaily:', error);
    await message.reply('❌ Error en daily').catch(() => {});
  }
}

// ===============================================
// COMANDO: MASCOTA
// ===============================================

async function handleMascota(message, args) {
  try {
    const userId = message.author.id;
    const command = normalizeCommand(args[0]) || 'ver';

    if (command === 'ver') {
      const petData = getPetData(userId);

      if (!petData) {
        const shopEmbed = new EmbedBuilder()
          .setColor('#FF69B4')
          .setTitle('🐾 Tienda de Mascotas')
          .setDescription('¡Compra una mascota para recibir bonificaciones!')
          .addFields(
            pets.map((pet, index) => ({
              name: `${pet.emoji} ${pet.name}`,
              value: `Precio: 300 monedas\n+${pet.money}% dinero | +${pet.exp}% exp\n\`>mascota comprar ${index + 1}\``,
              inline: true
            }))
          )
          .setFooter({ text: 'Las mascotas dan bonificación' })
          .setTimestamp();

        return await message.reply({ embeds: [shopEmbed] });
      }

      const embed = new EmbedBuilder()
        .setColor('#FF69B4')
        .setTitle('🐾 Tu Mascota')
        .setThumbnail(petData.image)
        .setDescription(`**${petData.emoji} ${petData.name}**`)
        .addFields(
          { name: '💵 Bonificación de Dinero', value: `+${petData.money}%`, inline: true },
          { name: '⭐ Bonificación de Exp', value: `+${petData.exp}%`, inline: true }
        )
        .setTimestamp();

      return await message.reply({ embeds: [embed] });
    }

    if (command === 'comprar') {
      const timeLeft = checkCooldown(userId, 'mascota');

      if (timeLeft > 0) {
        return await message.reply(`⏳ Puedes comprar en **${timeLeft}s**`);
      }

      const petIndex = parseInt(args[1]) - 1;

      if (isNaN(petIndex) || petIndex < 0 || petIndex >= pets.length) {
        return await message.reply('❌ Índice inválido');
      }

      const economyData = getEconomyData(userId);
      const petCost = 300;

      if (economyData.balance < petCost) {
        return await message.reply(`❌ Te faltan ${petCost - economyData.balance} monedas`);
      }

      economyData.balance -= petCost;
      updateEconomy(userId, economyData);

      const selectedPet = pets[petIndex];
      updatePet(userId, selectedPet);

      const buyEmbed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle('✨ ¡Mascota Comprada!')
        .setThumbnail(selectedPet.image)
        .setDescription(`Has comprado: **${selectedPet.emoji} ${selectedPet.name}**`)
        .addFields(
          { name: '💵 Dinero', value: `+${selectedPet.money}%`, inline: true },
          { name: '⭐ Exp', value: `+${selectedPet.exp}%`, inline: true },
          { name: '💰 Balance', value: `${economyData.balance.toLocaleString()}`, inline: true }
        )
        .setTimestamp();

      await message.reply({ embeds: [buyEmbed] });
    }
  } catch (error) {
    console.error('[ERROR] handleMascota:', error);
    await message.reply('❌ Error con mascota').catch(() => {});
  }
}

// ===============================================
// COMANDO: TIENDA
// ===============================================

async function handleTienda(message, args) {
  try {
    const command = normalizeCommand(args[0]) || 'ver';

    if (command === 'ver' || command === 'menu') {
      const fields = [];
      for (const [key, item] of Object.entries(shopItems)) {
        fields.push({
          name: `${item.emoji} ${item.name}`,
          value: `💰 ${item.price} monedas\n\`>comprar ${key}\``,
          inline: true
        });
      }

      const shopEmbed = new EmbedBuilder()
        .setColor('#FFD700')
        .setTitle('🏪 Tienda de Objetos')
        .setDescription('Compra herramientas para los minijuegos')
        .addFields(...fields)
        .setFooter({ text: 'Ejemplo: >comprar pico' })
        .setTimestamp();

      return await message.reply({ embeds: [shopEmbed] });
    }

    if (command === 'comprar') {
      const item = normalizeCommand(args[1] || '');
      const userId = message.author.id;
      const economyData = getEconomyData(userId);

      // Buscar en items normalizados
      let shopItem = null;
      let itemKey = null;
      for (const [key, value] of Object.entries(shopItems)) {
        if (normalizeCommand(key) === item) {
          shopItem = value;
          itemKey = key;
          break;
        }
      }

      if (!item || !shopItem) {
        return await message.reply('❌ Uso: `>comprar <item>`\nEjemplo: `>comprar pico`\n\nItems disponibles: ' + Object.keys(shopItems).join(', '));
      }

      if (economyData.balance < shopItem.price) {
        return await message.reply(`❌ Te faltan ${shopItem.price - economyData.balance} monedas`);
      }

      economyData.balance -= shopItem.price;
      economyData.inventory[itemKey] = (economyData.inventory[itemKey] || 0) + 1;
      updateEconomy(userId, economyData);

      const buyEmbed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle('✨ ¡Compra Exitosa!')
        .setDescription(`Has comprado: **${shopItem.emoji} ${shopItem.name}**`)
        .addFields(
          { name: '💰 Costo', value: `${shopItem.price} monedas`, inline: true },
          { name: '💵 Balance', value: `${economyData.balance.toLocaleString()}`, inline: true },
          { name: '📦 Cantidad', value: `${economyData.inventory[itemKey]}`, inline: true }
        )
        .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: '¡Esperamos que disfrutes!' })
        .setTimestamp();

      const thankYouEmbed = new EmbedBuilder()
        .setColor('#FFD700')
        .setTitle('¡Gracias por tu compra!')
        .setDescription('Te esperamos para la próxima compra')
        .setImage('https://tenor.com/bOr4J.gif')
        .setTimestamp();

      await message.reply({ embeds: [buyEmbed] });
      await message.channel.send({ embeds: [thankYouEmbed] }).catch(() => {});
    }
  } catch (error) {
    console.error('[ERROR] handleTienda:', error);
    await message.reply('❌ Error en tienda').catch(() => {});
  }
}

// ===============================================
// COMANDO: AGREGAR ITEM
// ===============================================

async function handleAgregarItem(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID)) {
      return await message.reply('❌ Solo administradores');
    }

    const itemKey = normalizeCommand(args[0] || '');
    const itemName = args[1];
    const emoji = args[2];
    const price = parseInt(args[3]);

    if (!itemKey || !itemName || !emoji || isNaN(price)) {
      return await message.reply('❌ Uso: `>agregaritem <clave> <nombre> <emoji> <precio>`\nEjemplo: `>agregaritem espada Espada ⚔️ 500`');
    }

    if (shopItems[itemKey]) {
      return await message.reply('❌ Este item ya existe');
    }

    shopItems[itemKey] = { name: itemName, emoji: emoji, price: price };

    const embed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('✅ Item Agregado a la Tienda')
      .addFields(
        { name: 'Clave', value: `\`${itemKey}\``, inline: true },
        { name: 'Nombre', value: itemName, inline: true },
        { name: 'Emoji', value: emoji, inline: true },
        { name: 'Precio', value: `${price} monedas`, inline: true }
      )
      .setFooter({ text: 'Ahora los usuarios pueden comprar con: >comprar ' + itemKey })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleAgregarItem:', error);
    await message.reply('❌ Error al agregar item').catch(() => {});
  }
}

// ===============================================
// COMANDO: TOP
// ===============================================

async function handleTop(message, args) {
  try {
    const type = normalizeCommand(args[0]) || 'economia';

    if (type === 'economia' || type === 'dinero' || type === 'balance') {
      const economyData = loadDB(ECONOMY_DB, {});
      const topUsers = Object.entries(economyData)
        .sort((a, b) => b[1].balance - a[1].balance)
        .slice(0, 10);

      let description = '';
      for (let i = 0; i < topUsers.length; i++) {
        try {
          const user = await client.users.fetch(topUsers[i][0]).catch(() => null);
          const username = user ? user.username : 'Desconocido';
          description += `**${i + 1}.** ${username}: ${topUsers[i][1].balance.toLocaleString()} 💵\n`;
        } catch (e) {
          description += `**${i + 1}.** Desconocido: ${topUsers[i][1].balance.toLocaleString()} 💵\n`;
        }
      }

      const embed = new EmbedBuilder()
        .setColor('#FFD700')
        .setTitle('💰 Top 10 - Economía')
        .setDescription(description || 'Sin datos')
        .setTimestamp();

      return await message.reply({ embeds: [embed] });
    }

    if (type === 'experiencia' || type === 'exp' || type === 'level') {
      const experienceData = loadDB(EXPERIENCE_DB, {});
      const topUsers = Object.entries(experienceData)
        .sort((a, b) => b[1].level - a[1].level)
        .slice(0, 10);

      let description = '';
      for (let i = 0; i < topUsers.length; i++) {
        try {
          const user = await client.users.fetch(topUsers[i][0]).catch(() => null);
          const username = user ? user.username : 'Desconocido';
          description += `**${i + 1}.** ${username}: Nivel ${topUsers[i][1].level} ⭐\n`;
        } catch (e) {
          description += `**${i + 1}.** Desconocido: Nivel ${topUsers[i][1].level}\n`;
        }
      }

      const embed = new EmbedBuilder()
        .setColor('#9370DB')
        .setTitle('📊 Top 10 - Experiencia')
        .setDescription(description || 'Sin datos')
        .setTimestamp();

      return await message.reply({ embeds: [embed] });
    }
  } catch (error) {
    console.error('[ERROR] handleTop:', error);
    await message.reply('❌ Error en top').catch(() => {});
  }
}

// ===============================================
// COMANDO: PERFIL
// ===============================================

async function handlePerfil(message, args) {
  try {
    const user = message.mentions.users.first() || message.author;
    const economyData = getEconomyData(user.id);
    const experienceData = getExperienceData(user.id);

    const expProgress = experienceData.exp % 100;

    const embed = new EmbedBuilder()
      .setColor('#00BFFF')
      .setTitle(`👤 Perfil de ${user.username}`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: '📊 Nivel', value: `${experienceData.level}`, inline: true },
        { name: '⭐ Experiencia', value: `${experienceData.exp} (${expProgress}/100)`, inline: true },
        { name: '💰 Monedas', value: `${economyData.balance.toLocaleString()}`, inline: true }
      )
      .setFooter({ text: 'Sistema de Perfiles' })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handlePerfil:', error);
    await message.reply('❌ Error en perfil').catch(() => {});
  }
}

// ===============================================
// COMANDO: SET TICKET
// ===============================================

async function handleSetTicket(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID)) {
      return await message.reply('❌ Solo administradores');
    }

    const channel = message.mentions.channels.first() || message.channel;
    TICKETS_CHANNEL_ID = channel.id;

    const config = loadDB(CONFIG_DB, {});
    config.ticketChannelId = channel.id;
    saveDB(CONFIG_DB, config);

    const ticketEmbed = new EmbedBuilder()
      .setColor('#00BFFF')
      .setTitle('🎫 Sistema de Tickets')
      .setDescription('¿Necesitas ayuda? ¡Crea un ticket!\n\nHaz clic en el botón para abrir un ticket de soporte.')
      .setImage(IMAGES.ticket)
      .setThumbnail(message.guild.iconURL({ dynamic: true }))
      .setTimestamp();

    const button = new ButtonBuilder()
      .setCustomId('create_ticket')
      .setLabel('📝 Crear Ticket')
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder().addComponents(button);

    await channel.send({ embeds: [ticketEmbed], components: [row] });

    await message.reply(`✅ Tickets configurado en ${channel}`);
  } catch (error) {
    console.error('[ERROR] handleSetTicket:', error);
    await message.reply('❌ Error al configurar').catch(() => {});
  }
}

// ===============================================
// COMANDO: AYUDA - SELECTIVO
// ===============================================

async function handleHelp(message, args) {
  try {
    const isAdmin = message.member.roles.cache.has(ADMIN_ROLE_ID);
    const isMod = message.member.roles.cache.has(MOD_ROLE_ID);
    const isVip = message.member.roles.cache.has(VIP_ROLE_ID);

    const selectOptions = [
      {
        label: 'Usuario',
        description: 'Comandos básicos para usuarios',
        value: 'user_commands',
        emoji: '👤'
      }
    ];

    if (isVip) {
      selectOptions.push({
        label: 'VIP',
        description: 'Beneficios exclusivos VIP',
        value: 'vip_commands',
        emoji: '👑'
      });
    }

    if (isMod) {
      selectOptions.push({
        label: 'Moderador',
        description: 'Comandos de moderador',
        value: 'mod_commands',
        emoji: '⚠️'
      });
    }

    if (isAdmin) {
      selectOptions.push({
        label: 'Administrador',
        description: 'Comandos de administrador',
        value: 'admin_commands',
        emoji: '🔑'
      });
    }

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_select')
      .setPlaceholder('📚 Selecciona una categoría...')
      .addOptions(selectOptions);

    const row = new ActionRowBuilder().addComponents(selectMenu);

    const mainEmbed = new EmbedBuilder()
      .setColor('#9370DB')
      .setTitle('📚 Centro de Ayuda')
      .setDescription('Selecciona una categoría para ver los comandos disponibles')
      .setThumbnail(message.guild.iconURL({ dynamic: true }))
      .setTimestamp();

    await message.reply({ embeds: [mainEmbed], components: [row] });
  } catch (error) {
    console.error('[ERROR] handleHelp:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: AVISAR
// ===============================================

async function handleAvisar(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID) && !message.member.roles.cache.has(MOD_ROLE_ID)) {
      return await message.reply('❌ No tienes permiso');
    }

    const user = message.mentions.users.first();
    const reason = args.slice(1).join(' ') || 'Sin razón';

    if (!user) return await message.reply('❌ Menciona un usuario');

    const warnEmbed = new EmbedBuilder()
      .setColor('#FFA500')
      .setTitle('⚠️ Advertencia')
      .addFields(
        { name: 'Usuario', value: `${user.username}`, inline: true },
        { name: 'Razón', value: reason, inline: true },
        { name: 'Por', value: message.author.username, inline: true }
      )
      .setTimestamp();

    try {
      await user.send({ embeds: [warnEmbed] });
    } catch (e) {}

    await message.reply({ embeds: [warnEmbed] });
  } catch (error) {
    console.error('[ERROR] handleAvisar:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: AISLAR
// ===============================================

async function handleAislar(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID) && !message.member.roles.cache.has(MOD_ROLE_ID)) {
      return await message.reply('❌ No tienes permiso');
    }

    const user = message.mentions.users.first();
    const reason = args.slice(1).join(' ') || 'Sin razón';

    if (!user) return await message.reply('❌ Menciona un usuario');

    const member = await message.guild.members.fetch(user.id).catch(() => null);
    if (!member) return await message.reply('❌ Usuario no encontrado');

    let muteRole = message.guild.roles.cache.find(r => r.name.toLowerCase() === 'silenciado');

    if (!muteRole) {
      muteRole = await message.guild.roles.create({ 
        name: 'Silenciado', 
        color: '#808080'
      });
    }

    await member.roles.add(muteRole);

    const embed = new EmbedBuilder()
      .setColor('#FF6347')
      .setTitle('🔇 Usuario Aislado')
      .addFields(
        { name: 'Usuario', value: `${user.username}`, inline: true },
        { name: 'Razón', value: reason, inline: true },
        { name: 'Por', value: message.author.username, inline: true }
      )
      .setTimestamp();

    try {
      await user.send({ embeds: [embed] });
    } catch (e) {}

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleAislar:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: DESAISLAR
// ===============================================

async function handleDesaislar(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID) && !message.member.roles.cache.has(MOD_ROLE_ID)) {
      return await message.reply('❌ No tienes permiso');
    }

    const user = message.mentions.users.first();

    if (!user) return await message.reply('❌ Menciona un usuario');

    const member = await message.guild.members.fetch(user.id).catch(() => null);
    if (!member) return await message.reply('❌ Usuario no encontrado');

    const muteRole = message.guild.roles.cache.find(r => r.name.toLowerCase() === 'silenciado');

    if (!muteRole) {
      return await message.reply('❌ Usuario no está aislado');
    }

    await member.roles.remove(muteRole);

    const embed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('✅ Aislamiento Removido')
      .setDescription(`${user.username} fue liberado`)
      .setTimestamp();

    await message.reply({ embeds: [embed] });

    try {
      await user.send({ embeds: [embed] });
    } catch (e) {}
  } catch (error) {
    console.error('[ERROR] handleDesaislar:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: BANEAR
// ===============================================

async function handleBanear(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID) && !message.member.roles.cache.has(MOD_ROLE_ID)) {
      return await message.reply('❌ No tienes permiso');
    }

    const user = message.mentions.users.first();
    const reason = args.slice(1).join(' ') || 'Sin razón';

    if (!user) return await message.reply('❌ Menciona un usuario');

    const member = await message.guild.members.fetch(user.id).catch(() => null);
    if (!member) return await message.reply('❌ Usuario no encontrado');

    await message.guild.bans.create(user, { reason });

    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('⛔ Usuario Baneado')
      .addFields(
        { name: 'Usuario', value: `${user.username}`, inline: true },
        { name: 'Razón', value: reason, inline: true },
        { name: 'Por', value: message.author.username, inline: true }
      )
      .setTimestamp();

    try {
      await user.send({ embeds: [embed] });
    } catch (e) {}

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleBanear:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: EXPULSAR
// ===============================================

async function handleExpulsar(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID)) {
      return await message.reply('❌ Solo administradores');
    }

    const user = message.mentions.users.first();
    const reason = args.slice(1).join(' ') || 'Sin razón';

    if (!user) return await message.reply('❌ Menciona un usuario');

    const member = await message.guild.members.fetch(user.id).catch(() => null);
    if (!member) return await message.reply('❌ Usuario no encontrado');

    await member.kick(reason);

    const embed = new EmbedBuilder()
      .setColor('#FF8C00')
      .setTitle('🚪 Usuario Expulsado')
      .addFields(
        { name: 'Usuario', value: `${user.username}`, inline: true },
        { name: 'Razón', value: reason, inline: true },
        { name: 'Por', value: message.author.username, inline: true }
      )
      .setTimestamp();

    try {
      await user.send({ embeds: [embed] });
    } catch (e) {}

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleExpulsar:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: MUTEAR (TEXTO Y VOZ)
// ===============================================

async function handleMutear(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID) && !message.member.roles.cache.has(MOD_ROLE_ID)) {
      return await message.reply('❌ No tienes permiso');
    }

    const user = message.mentions.users.first();

    if (!user) return await message.reply('❌ Menciona un usuario');

    const member = await message.guild.members.fetch(user.id).catch(() => null);
    if (!member) return await message.reply('❌ Usuario no encontrado');

    if (member.voice.channel) {
      await member.voice.setMute(true);
    }

    let muteRole = message.guild.roles.cache.find(r => r.name.toLowerCase() === 'muteado');

    if (!muteRole) {
      muteRole = await message.guild.roles.create({ 
        name: 'Muteado', 
        color: '#606060'
      });
    }

    await member.roles.add(muteRole);

    const embed = new EmbedBuilder()
      .setColor('#FF6347')
      .setTitle('🔇 Usuario Muteado')
      .setDescription(`${user.username} fue muteado en texto y voz`)
      .addFields(
        { name: 'Estado', value: 'Silenciado completamente', inline: true }
      )
      .setTimestamp();

    try {
      await user.send({ embeds: [embed] });
    } catch (e) {}

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleMutear:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: DESMUTEAR (TEXTO Y VOZ)
// ===============================================

async function handleDesmutear(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID) && !message.member.roles.cache.has(MOD_ROLE_ID)) {
      return await message.reply('❌ No tienes permiso');
    }

    const user = message.mentions.users.first();

    if (!user) return await message.reply('❌ Menciona un usuario');

    const member = await message.guild.members.fetch(user.id).catch(() => null);
    if (!member) return await message.reply('❌ Usuario no encontrado');

    if (member.voice.channel) {
      await member.voice.setMute(false);
    }

    const muteRole = message.guild.roles.cache.find(r => r.name.toLowerCase() === 'muteado');

    if (muteRole) {
      await member.roles.remove(muteRole);
    }

    const embed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('🔊 Usuario Desmuteado')
      .setDescription(`${user.username} fue desmuteado completamente`)
      .addFields(
        { name: 'Estado', value: 'Puede hablar de nuevo', inline: true }
      )
      .setTimestamp();

    try {
      await user.send({ embeds: [embed] });
    } catch (e) {}

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleDesmutear:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: CREAR EVENTO
// ===============================================

async function handleCrearEvento(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID) && !message.member.roles.cache.has(MOD_ROLE_ID)) {
      return await message.reply('❌ No tienes permiso');
    }

    const eventName = args[0];
    const eventDescription = args.slice(1).join(' ') || 'Sin descripción';

    if (!eventName) {
      return await message.reply('❌ Uso: `>evento crear <nombre> [descripción]`\nEjemplo: `>evento crear Torneo Esto es un torneo de PvP`');
    }

    const eventId = Date.now().toString();
    const eventsData = loadDB(EVENTS_DB, {});

    const guild = message.guild;
    let category = guild.channels.cache.get(EVENTOS_CATEGORY_ID);

    if (!category) {
      category = await guild.channels.create({
        name: '🎉-eventos',
        type: ChannelType.GuildCategory
      });
    }

    const eventChannel = await guild.channels.create({
      name: `📍-${eventName.toLowerCase().replace(/\s/g, '-')}`,
      type: ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites: [
        {
          id: guild.id,
          allow: [PermissionFlagsBits.ViewChannel]
        }
      ]
    });

    eventsData[eventId] = {
      name: eventName,
      description: eventDescription,
      creator: message.author.id,
      createdAt: new Date().toLocaleString(),
      participants: [],
      active: true,
      channelId: eventChannel.id
    };

    saveDB(EVENTS_DB, eventsData);

    const embed = new EmbedBuilder()
      .setColor('#FFD700')
      .setTitle(`🎉 ${eventName}`)
      .setDescription(eventDescription)
      .setImage(IMAGES.evento)
      .addFields(
        { name: 'Creador', value: `${message.author.username}`, inline: true },
        { name: 'Participantes', value: '0', inline: true },
        { name: 'Estado', value: '✅ Activo', inline: true }
      )
      .setTimestamp();

    const joinButton = new ButtonBuilder()
      .setCustomId(`join_event_${eventId}`)
      .setLabel('✅ Unirse')
      .setStyle(ButtonStyle.Success);

    const leaveButton = new ButtonBuilder()
      .setCustomId(`leave_event_${eventId}`)
      .setLabel('❌ Salir')
      .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder().addComponents(joinButton, leaveButton);

    const eventMsg = await eventChannel.send({ embeds: [embed], components: [row] });
    eventsData[eventId].messageId = eventMsg.id;
    saveDB(EVENTS_DB, eventsData);

    const confirmEmbed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('✅ Evento Creado')
      .setDescription(`Evento **${eventName}** creado en ${eventChannel}`)
      .setTimestamp();

    await message.reply({ embeds: [confirmEmbed] });
  } catch (error) {
    console.error('[ERROR] handleCrearEvento:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: ELIMINAR EVENTO
// ===============================================

async function handleEliminarEvento(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID) && !message.member.roles.cache.has(MOD_ROLE_ID)) {
      return await message.reply('❌ No tienes permiso');
    }

    const eventName = args.join(' ');

    if (!eventName) {
      return await message.reply('❌ Uso: `>evento eliminar <nombre>`\nEjemplo: `>evento eliminar Torneo`');
    }

    const eventsData = loadDB(EVENTS_DB, {});
    const eventId = Object.keys(eventsData).find(id => normalizeCommand(eventsData[id].name) === normalizeCommand(eventName));

    if (!eventId) {
      return await message.reply('❌ Evento no encontrado');
    }

    const event = eventsData[eventId];
    const channel = message.guild.channels.cache.get(event.channelId);

    if (channel) {
      await channel.delete().catch(() => {});
    }

    delete eventsData[eventId];
    saveDB(EVENTS_DB, eventsData);

    await message.reply(`✅ Evento **${event.name}** eliminado`);
  } catch (error) {
    console.error('[ERROR] handleEliminarEvento:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: CREAR SALA VIP
// ===============================================

async function handleCrearSala(message, args) {
  try {
    if (!message.member.roles.cache.has(VIP_ROLE_ID)) {
      return await message.reply('❌ Solo VIP');
    }

    const user = message.author;
    const voiceData = loadDB(VOICE_ROOMS_DB, {});

    if (voiceData[user.id] && voiceData[user.id].roomId) {
      return await message.reply('❌ Ya tienes una sala abierta');
    }

    const guild = message.guild;
    let category = guild.channels.cache.get(VOICE_VIP_CATEGORY_ID);

    if (!category) {
      return await message.reply('❌ Categoría no configurada');
    }

    const voiceChannel = await guild.channels.create({
      name: `🎤 ${user.username}`,
      type: ChannelType.GuildVoice,
      parent: category.id,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.Connect]
        },
        {
          id: user.id,
          allow: [PermissionFlagsBits.Connect, PermissionFlagsBits.Speak, PermissionFlagsBits.ManageChannels]
        }
      ]
    });

    const textChannel = await guild.channels.create({
      name: `💬-${user.username}`,
      type: ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: user.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels]
        }
      ]
    });

    voiceData[user.id] = {
      roomId: voiceChannel.id,
      textChannelId: textChannel.id,
      owner: user.id,
      members: [user.id]
    };
    saveDB(VOICE_ROOMS_DB, voiceData);

    const embed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('✅ Sala Privada Creada')
      .addFields(
        { name: '🔊 Voz', value: `${voiceChannel}`, inline: true },
        { name: '💬 Texto', value: `${textChannel}`, inline: true }
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });

    const cmdEmbed = new EmbedBuilder()
      .setColor('#00BFFF')
      .setTitle('🎤 Comandos VIP')
      .addFields(
        { name: '`>invitar @usuario`', value: 'Invitar', inline: false },
        { name: '`>bloquear @usuario`', value: 'Bloquear', inline: false },
        { name: '`>vipmutear @usuario`', value: 'Mutear', inline: false },
        { name: '`>vipdesmutear @usuario`', value: 'Desmutear', inline: false },
        { name: '`>cerrarsala`', value: 'Cerrar sala', inline: false }
      )
      .setTimestamp();

    await textChannel.send({ embeds: [cmdEmbed] });
  } catch (error) {
    console.error('[ERROR] handleCrearSala:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: INVITAR A SALA
// ===============================================

async function handleInvitar(message, args) {
  try {
    const user = message.author;
    const voiceData = loadDB(VOICE_ROOMS_DB, {});
    const targetUser = message.mentions.users.first();

    if (!voiceData[user.id] || !voiceData[user.id].roomId) {
      return await message.reply('❌ No tienes sala');
    }

    if (!targetUser) return await message.reply('❌ Menciona un usuario');

    const voiceChannel = await message.guild.channels.fetch(voiceData[user.id].roomId).catch(() => null);
    const textChannel = await message.guild.channels.fetch(voiceData[user.id].textChannelId).catch(() => null);

    if (!voiceChannel || !textChannel) return await message.reply('❌ Canales no existen');

    await voiceChannel.permissionOverwrites.create(targetUser.id, {
      Connect: true,
      Speak: true
    });

    await textChannel.permissionOverwrites.create(targetUser.id, {
      ViewChannel: true,
      SendMessages: true
    });

    if (!voiceData[user.id].members.includes(targetUser.id)) {
      voiceData[user.id].members.push(targetUser.id);
    }

    saveDB(VOICE_ROOMS_DB, voiceData);

    const embed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('✅ Invitado')
      .setDescription(`${targetUser.username} invitado`)
      .setTimestamp();

    await message.reply({ embeds: [embed] });

    const dmEmbed = new EmbedBuilder()
      .setColor('#00BFFF')
      .setTitle('🎤 Invitación a Sala Privada')
      .setDescription(`${user.username} te ha invitado a su sala privada VIP`)
      .setTimestamp();

    try {
      await targetUser.send({ embeds: [dmEmbed] });
    } catch (e) {}
  } catch (error) {
    console.error('[ERROR] handleInvitar:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: BLOQUEAR EN SALA
// ===============================================

async function handleBloquear(message, args) {
  try {
    const user = message.author;
    const voiceData = loadDB(VOICE_ROOMS_DB, {});
    const targetUser = message.mentions.users.first();

    if (!voiceData[user.id] || !voiceData[user.id].roomId) {
      return await message.reply('❌ No tienes sala');
    }

    if (!targetUser) return await message.reply('❌ Menciona un usuario');

    const voiceChannel = await message.guild.channels.fetch(voiceData[user.id].roomId).catch(() => null);

    if (!voiceChannel) return await message.reply('❌ Canal no existe');

    await voiceChannel.permissionOverwrites.create(targetUser.id, {
      Connect: false
    });

    const index = voiceData[user.id].members.indexOf(targetUser.id);
    if (index > -1) voiceData[user.id].members.splice(index, 1);

    saveDB(VOICE_ROOMS_DB, voiceData);

    const embed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('🚫 Bloqueado')
      .setDescription(`${targetUser.username} bloqueado`)
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleBloquear:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: VIP MUTEAR
// ===============================================

async function handleVIPMutear(message, args) {
  try {
    const user = message.author;
    const voiceData = loadDB(VOICE_ROOMS_DB, {});

    if (!voiceData[user.id] || !voiceData[user.id].roomId) {
      return await message.reply('❌ No tienes sala privada');
    }

    const targetUser = message.mentions.users.first();

    if (!targetUser) return await message.reply('❌ Menciona un usuario');

    const member = await message.guild.members.fetch(targetUser.id).catch(() => null);
    if (!member) return await message.reply('❌ Usuario no encontrado');

    await member.voice.setMute(true);

    const embed = new EmbedBuilder()
      .setColor('#FF6347')
      .setTitle('🔇 Usuario Muteado')
      .setDescription(`${targetUser.username} fue muteado en tu sala`)
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleVIPMutear:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: VIP DESMUTEAR
// ===============================================

async function handleVIPDesmutear(message, args) {
  try {
    const user = message.author;
    const voiceData = loadDB(VOICE_ROOMS_DB, {});

    if (!voiceData[user.id] || !voiceData[user.id].roomId) {
      return await message.reply('❌ No tienes sala privada');
    }

    const targetUser = message.mentions.users.first();

    if (!targetUser) return await message.reply('❌ Menciona un usuario');

    const member = await message.guild.members.fetch(targetUser.id).catch(() => null);
    if (!member) return await message.reply('❌ Usuario no encontrado');

    await member.voice.setMute(false);

    const embed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('🔊 Usuario Desmuteado')
      .setDescription(`${targetUser.username} fue desmuteado en tu sala`)
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleVIPDesmutear:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: CERRAR SALA
// ===============================================

async function handleCerrarSala(message, args) {
  try {
    const user = message.author;
    const voiceData = loadDB(VOICE_ROOMS_DB, {});

    if (!voiceData[user.id] || !voiceData[user.id].roomId) {
      return await message.reply('❌ No tienes sala');
    }

    const voiceChannel = await message.guild.channels.fetch(voiceData[user.id].roomId).catch(() => null);
    const textChannel = await message.guild.channels.fetch(voiceData[user.id].textChannelId).catch(() => null);

    if (textChannel) await textChannel.delete().catch(() => {});
    if (voiceChannel) await voiceChannel.delete().catch(() => {});

    delete voiceData[user.id];
    saveDB(VOICE_ROOMS_DB, voiceData);

    const embed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('✅ Sala Cerrada')
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('[ERROR] handleCerrarSala:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}

// ===============================================
// COMANDO: POSTULACIONES
// ===============================================

async function handlePostulaciones(message, args) {
  try {
    if (!message.member.roles.cache.has(ADMIN_ROLE_ID)) {
      return await message.reply('❌ Solo administradores');
    }

    const guild = message.guild;
    let category = guild.channels.cache.get(POSTULACIONES_CATEGORY_ID);

    if (!category) {
      return await message.reply('❌ Categoría no configurada');
    }

    let modChannel = guild.channels.cache.find(c => c.name === '📋-postulaciones-mod' && c.parent === category.id);

    if (!modChannel) {
      modChannel = await guild.channels.create({
        name: '📋-postulaciones-mod',
        type: ChannelType.GuildText,
        parent: category.id,
        permissionOverwrites: [
          {
            id: guild.id,
            allow: [PermissionFlagsBits.ViewChannel],
            deny: [PermissionFlagsBits.SendMessages]
          }
        ]
      });
    }

    let adminChannel = guild.channels.cache.find(c => c.name === '📋-postulaciones-admin' && c.parent === category.id);

    if (!adminChannel) {
      adminChannel = await guild.channels.create({
        name: '📋-postulaciones-admin',
        type: ChannelType.GuildText,
        parent: category.id,
        permissionOverwrites: [
          {
            id: guild.id,
            allow: [PermissionFlagsBits.ViewChannel],
            deny: [PermissionFlagsBits.SendMessages]
          }
        ]
      });
    }

    const modEmbed = new EmbedBuilder()
      .setColor('#FF6347')
      .setTitle('📋 Postulaciones - Moderador')
      .setDescription('¿Quieres ser **Moderador**?\n\nHaz clic en el botón para enviar tu solicitud')
      .setImage(IMAGES.postulacion)
      .setTimestamp();

    const modButton = new ButtonBuilder()
      .setCustomId('apply_mod')
      .setLabel('⚠️ Postularme para Moderador')
      .setStyle(ButtonStyle.Primary);

    const modRow = new ActionRowBuilder().addComponents(modButton);

    await modChannel.send({ embeds: [modEmbed], components: [modRow] });

    const adminEmbed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('📋 Postulaciones - Administrador')
      .setDescription('¿Quieres ser **Administrador**?\n\nHaz clic en el botón para enviar tu solicitud')
      .setImage(IMAGES.postulacion)
      .setTimestamp();

    const adminButtonComp = new ButtonBuilder()
      .setCustomId('apply_admin')
      .setLabel('🔑 Postularme para Administrador')
      .setStyle(ButtonStyle.Danger);

    const adminRow = new ActionRowBuilder().addComponents(adminButtonComp);

    await adminChannel.send({ embeds: [adminEmbed], components: [adminRow] });

    await message.reply(`✅ Postulaciones creadas en ${modChannel} y ${adminChannel}`);
  } catch (error) {
    console.error('[ERROR] handlePostulaciones:', error);
    await message.reply('❌ Error').catch(() => {});
  }
}


// ===============================================
// EVENTO: MESSAGE CREATE
// ===============================================

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.content.startsWith(PREFIX)) return;

  try {
    const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
    const command = normalizeCommand(args[0]);

    // USUARIO
    if (command === 'balance') await handleBalance(message, args.slice(1));
    if (command === 'inventario') await handleInventario(message, args.slice(1));
    if (command === 'vender') await handleVender(message, args.slice(1));
    if (command === 'regalar') await handleRegalar(message, args.slice(1));
    if (command === 'perfil') await handlePerfil(message, args.slice(1));
    if (command === 'ayuda') await handleHelp(message, args.slice(1));
    if (command === 'top') await handleTop(message, args.slice(1));

    // MINIJUEGOS
    if (command === 'minar') await handleMinar(message, args.slice(1));
    if (command === 'pescar') await handlePescar(message, args.slice(1));
    if (command === 'explorar') await handleExplorar(message, args.slice(1));
    if (command === 'adivina') await handleAdivinar(message, args.slice(1));
    if (command === 'ahorcado') await handleAhorcado(message, args.slice(1));
    if (command === 'slot') await handleSlot(message, args.slice(1));
    if (command === 'gacha') await handleGacha(message, args.slice(1));

    // ECONOMÍA
    if (command === 'daily') await handleDaily(message, args.slice(1));
    if (command === 'mascota') await handleMascota(message, args.slice(1));
    if (command === 'tienda') await handleTienda(message, args.slice(1));
    if (command === 'comprar') await handleTienda(message, ['comprar', ...args.slice(1)]);
    if (command === 'agregaritem') await handleAgregarItem(message, args.slice(1));
    if (command === 'monedas') await handleMonedas(message, args.slice(1));

    // ADMINISTRACIÓN
    if (command === 'set' && normalizeCommand(args[1] || '') === 'ticket') await handleSetTicket(message, args.slice(2));
    if (command === 'postulaciones') await handlePostulaciones(message, args.slice(1));
    if (command === 'evento') {
      const sub = normalizeCommand(args[1] || '');
      if (sub === 'crear') await handleCrearEvento(message, args.slice(2));
      if (sub === 'eliminar') await handleEliminarEvento(message, args.slice(2));
    }

    // MOD/ADMIN
    if (command === 'avisar') await handleAvisar(message, args.slice(1));
    if (command === 'aislar') await handleAislar(message, args.slice(1));
    if (command === 'desaislar') await handleDesaislar(message, args.slice(1));
    if (command === 'banear') await handleBanear(message, args.slice(1));
    if (command === 'expulsar') await handleExpulsar(message, args.slice(1));
    if (command === 'mutear') await handleMutear(message, args.slice(1));
    if (command === 'desmutear') await handleDesmutear(message, args.slice(1));

    // VIP
    if (command === 'crearsala') await handleCrearSala(message, args.slice(1));
    if (command === 'invitar') await handleInvitar(message, args.slice(1));
    if (command === 'bloquear') await handleBloquear(message, args.slice(1));
    if (command === 'vipmutear') await handleVIPMutear(message, args.slice(1));
    if (command === 'vipdesmutear') await handleVIPDesmutear(message, args.slice(1));
    if (command === 'cerrarsala') await handleCerrarSala(message, args.slice(1));
  } catch (error) {
    console.error('[ERROR]:', error);
  }
});

// ===============================================
// EVENTO: INTERACTION CREATE
// ===============================================

client.on('interactionCreate', async (interaction) => {
  try {
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId === 'help_select') {
        const value = interaction.values[0];
        let embed;

        if (value === 'user_commands') {
          embed = new EmbedBuilder()
            .setColor('#00BFFF')
            .setTitle('👤 Comandos de Usuario')
            .addFields(
              {
                name: '💰 Economía',
                value: '`>balance` - Ver balance\n`>inventario` - Ver inventario\n`>tienda` - Ver tienda\n`>comprar <item>` - Comprar item\n`>vender <item|personaje> [cantidad]` - Vender item o personaje\n`>regalar @usuario <item|personaje> [cantidad]` - Regalar item o personaje\n`>mascota ver` - Ver mascota\n`>mascota comprar <#>` - Comprar mascota',
                inline: false
              },
              {
                name: '🎮 Minijuegos',
                value: '`>minar` - Minar\n`>pescar` - Pescar\n`>explorar` - Explorar\n`>adivina` - Adivinar palabra\n`>ahorcado` - Ahorcado\n`>slot <apuesta>` - Tragamonedas\n`>gacha` - Gacha anime',
                inline: false
              },
              {
                name: '📊 Otros',
                value: '`>daily` - Recompensa diaria\n`>perfil` - Ver perfil\n`>top economia` - Top dinero\n`>top experiencia` - Top exp',
                inline: false
              }
            )
            .setTimestamp();
        }

        if (value === 'vip_commands') {
          embed = new EmbedBuilder()
            .setColor('#FFD700')
            .setTitle('👑 Comandos VIP')
            .addFields(
              {
                name: '🎤 Salas Privadas',
                value: '`>crearsala` - Crear sala\n`>invitar @user` - Invitar\n`>bloquear @user` - Bloquear\n`>vipmutear @user` - Mutear\n`>vipdesmutear @user` - Desmutear\n`>cerrarsala` - Cerrar',
                inline: false
              }
            )
            .setTimestamp();
        }

        if (value === 'mod_commands') {
          embed = new EmbedBuilder()
            .setColor('#FF6347')
            .setTitle('⚠️ Comandos Moderador')
            .addFields(
              {
                name: '🔨 Moderación',
                value: '`>avisar @user <razón>` - Avisar\n`>aislar @user <razón>` - Aislar\n`>desaislar @user` - Desaislar\n`>banear @user <razón>` - Banear\n`>mutear @user` - Mutear\n`>desmutear @user` - Desmutear\n`>evento crear <nombre> [desc]` - Crear evento\n`>evento eliminar <nombre>` - Eliminar evento',
                inline: false
              }
            )
            .setTimestamp();
        }

        if (value === 'admin_commands') {
          embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle('🔑 Comandos Administrador')
            .addFields(
              {
                name: '👑 Administración',
                value: '`>avisar @user <razón>` - Avisar\n`>aislar @user <razón>` - Aislar\n`>desaislar @user` - Desaislar\n`>banear @user <razón>` - Banear\n`>expulsar @user <razón>` - Expulsar\n`>mutear @user` - Mutear\n`>desmutear @user` - Desmutear\n`>monedas @user <agregar|quitar> <cantidad>` - Modificar monedas\n`>set ticket #canal` - Configurar tickets\n`>postulaciones` - Crear postulaciones\n`>evento crear <nombre> [desc]` - Crear evento\n`>evento eliminar <nombre>` - Eliminar evento\n`>agregaritem <clave> <nombre> <emoji> <precio>` - Agregar item',
                inline: false
              }
            )
            .setTimestamp();
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
      }
    }

    if (interaction.isButton()) {
      // TICKETS
      if (interaction.customId === 'create_ticket') {
        const userId = interaction.user.id;
        const guild = interaction.guild;

        let category = guild.channels.cache.get(TICKETS_CATEGORY_ID);

        if (!category) {
          return await interaction.reply({ content: '❌ Categoría no configurada', ephemeral: true });
        }

        const ticketChannel = await guild.channels.create({
          name: `🎫-ticket-${userId}`,
          type: ChannelType.GuildText,
          parent: category.id,
          permissionOverwrites: [
            {
              id: guild.id,
              deny: [PermissionFlagsBits.ViewChannel]
            },
            {
              id: userId,
              allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
            }
          ]
        });

        const embed = new EmbedBuilder()
          .setColor('#00BFFF')
          .setTitle('🎫 Nuevo Ticket Abierto')
          .setDescription(`Ticket creado por ${interaction.user.username}\n\nNuestro equipo te ayudará pronto.`)
          .setImage(IMAGES.ticket)
          .addFields(
            { name: 'Usuario', value: `${interaction.user}`, inline: true },
            { name: 'Fecha', value: new Date().toLocaleString(), inline: true },
            { name: 'ID', value: ticketChannel.id, inline: true }
          )
          .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
          .setTimestamp();

        const closeButton = new ButtonBuilder()
          .setCustomId('close_ticket')
          .setLabel('🗑️ Cerrar')
          .setStyle(ButtonStyle.Danger);

        const claimButton = new ButtonBuilder()
          .setCustomId('claim_ticket')
          .setLabel('👤 Reclamar')
          .setStyle(ButtonStyle.Primary);

        const row = new ActionRowBuilder().addComponents(claimButton, closeButton);

        await ticketChannel.send({ embeds: [embed], components: [row] });

        const confirmEmbed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Ticket Creado')
          .setDescription(`${ticketChannel}`)
          .setTimestamp();

        await interaction.reply({ embeds: [confirmEmbed], ephemeral: true });
      }

      if (interaction.customId === 'claim_ticket') {
        if (!interaction.member.roles.cache.has(ADMIN_ROLE_ID) && !interaction.member.roles.cache.has(MOD_ROLE_ID)) {
          return await interaction.reply({ content: '❌ Solo mods/admins', ephemeral: true });
        }

        const claimEmbed = new EmbedBuilder()
          .setColor('#FFD700')
          .setTitle('👤 Reclamado')
          .setDescription(`${interaction.user.username} está ayudando`)
          .setTimestamp();

        await interaction.channel.send({ embeds: [claimEmbed] });
        await interaction.reply({ content: '✅ Reclamado', ephemeral: true });
      }

      if (interaction.customId === 'close_ticket') {
        const confirmEmbed = new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('⚠️ ¿Cerrar?')
          .setTimestamp();

        const yesButton = new ButtonBuilder()
          .setCustomId('confirm_close')
          .setLabel('✅ Sí')
          .setStyle(ButtonStyle.Success);

        const noButton = new ButtonBuilder()
          .setCustomId('cancel_close')
          .setLabel('❌ No')
          .setStyle(ButtonStyle.Danger);

        const row = new ActionRowBuilder().addComponents(yesButton, noButton);

        await interaction.reply({ embeds: [confirmEmbed], components: [row], ephemeral: true });
      }

      if (interaction.customId === 'confirm_close') {
        const channel = interaction.channel;
        const closeEmbed = new EmbedBuilder()
          .setColor('#FFA500')
          .setTitle('⏳ Cerrando en 5s')
          .setTimestamp();

        await interaction.reply({ embeds: [closeEmbed] });

        setTimeout(() => {
          channel.delete().catch(() => {});
        }, 5000);
      }

      if (interaction.customId === 'cancel_close') {
        const embed = new EmbedBuilder()
          .setColor('#FFA500')
          .setTitle('❌ Cancelado')
          .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      // POSTULACIONES
      if (interaction.customId === 'apply_mod' || interaction.customId === 'apply_admin') {
        const userId = interaction.user.id;
        const guild = interaction.guild;
        const rol = interaction.customId === 'apply_mod' ? 'Moderador' : 'Administrador';

        let category = guild.channels.cache.get(POSTULACIONES_CATEGORY_ID);

        if (!category) {
          return await interaction.reply({ content: '❌ Categoría no configurada', ephemeral: true });
        }

        const appChannel = await guild.channels.create({
          name: `📋-${interaction.user.username}`,
          type: ChannelType.GuildText,
          parent: category.id,
          permissionOverwrites: [
            {
              id: guild.id,
              deny: [PermissionFlagsBits.ViewChannel]
            },
            {
              id: userId,
              allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
            }
          ]
        });

        const appEmbed = new EmbedBuilder()
          .setColor('#FFD700')
          .setTitle(`📋 Nueva Solicitud - ${rol}`)
          .setDescription(`${interaction.user.username} se ha postulado para **${rol}**`)
          .setImage(IMAGES.postulacion)
          .addFields(
            { name: 'Usuario', value: `${interaction.user}`, inline: true },
            { name: 'Rol', value: rol, inline: true },
            { name: 'Canal', value: `${appChannel}`, inline: true }
          )
          .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
          .setTimestamp();

        const approveButton = new ButtonBuilder()
          .setCustomId(`approve_app_${userId}`)
          .setLabel('✅ Aceptar')
          .setStyle(ButtonStyle.Success);

        const rejectButton = new ButtonBuilder()
          .setCustomId(`reject_app_${userId}`)
          .setLabel('❌ Rechazar')
          .setStyle(ButtonStyle.Danger);

        const row = new ActionRowBuilder().addComponents(approveButton, rejectButton);

        const adminChannel = guild.channels.cache.get(EVENTOS_CHANNEL_ID);
        if (adminChannel) {
          await adminChannel.send({ embeds: [appEmbed], components: [row] });
        }

        // Guardar referencia del canal en la base de datos
        const postulationsData = loadDB(POSTULATIONS_DB, {});
        postulationsData[userId] = {
          channelId: appChannel.id,
          role: rol,
          timestamp: Date.now()
        };
        saveDB(POSTULATIONS_DB, postulationsData);

        const confirmEmbed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Solicitud Enviada')
          .setDescription(`Tu solicitud para **${rol}** fue enviada`)
          .setTimestamp();

        await interaction.reply({ embeds: [confirmEmbed], ephemeral: true });

        const dmEmbed = new EmbedBuilder()
          .setColor('#00BFFF')
          .setTitle('📋 Tu Solicitud está en Revisión')
          .setDescription(`Tu solicitud para **${rol}** fue enviada\n\nAccede a tu canal privado para más información`)
          .addFields(
            { name: 'Canal', value: `${appChannel}`, inline: false }
          )
          .setTimestamp();

        try {
          await interaction.user.send({ embeds: [dmEmbed] });
        } catch (e) {}
      }

      // POSTULACIONES - APROBAR/RECHAZAR
      if (interaction.customId.startsWith('approve_app_')) {
        if (!interaction.member.roles.cache.has(ADMIN_ROLE_ID)) {
          return await interaction.reply({ content: '❌ Solo administradores', ephemeral: true });
        }

        const userId = interaction.customId.split('_')[2];
        const user = await client.users.fetch(userId).catch(() => null);

        const approveEmbed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Solicitud Aprobada')
          .setDescription(`Tu solicitud ha sido **APROBADA** ✅`)
          .setThumbnail(user?.displayAvatarURL({ dynamic: true }))
          .setTimestamp();

        try {
          await user.send({ embeds: [approveEmbed] });
        } catch (e) {}

        const confirmEmbed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Aprobado')
          .setDescription(`${user?.username} ha sido aprobado`)
          .setTimestamp();

        await interaction.reply({ embeds: [confirmEmbed], ephemeral: true });
      }

      if (interaction.customId.startsWith('reject_app_')) {
        if (!interaction.member.roles.cache.has(ADMIN_ROLE_ID)) {
          return await interaction.reply({ content: '❌ Solo administradores', ephemeral: true });
        }

        const userId = interaction.customId.split('_')[2];
        const user = await client.users.fetch(userId).catch(() => null);

        const rejectEmbed = new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('❌ Solicitud Rechazada')
          .setDescription(`Tu solicitud ha sido **RECHAZADA** ❌\n\nIntenta en próxima oportunidad`)
          .setThumbnail(user?.displayAvatarURL({ dynamic: true }))
          .setTimestamp();

        try {
          await user.send({ embeds: [rejectEmbed] });
        } catch (e) {}

        const confirmEmbed = new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('❌ Rechazado')
          .setDescription(`${user?.username} ha sido rechazado`)
          .setTimestamp();

        // Cerrar el canal de postulación
        const postulationsData = loadDB(POSTULATIONS_DB, {});
        if (postulationsData[userId]) {
          const channelId = postulationsData[userId].channelId;
          const channel = await interaction.guild.channels.fetch(channelId).catch(() => null);

          if (channel) {
            await channel.delete().catch(() => {});
          }

          delete postulationsData[userId];
          saveDB(POSTULATIONS_DB, postulationsData);
        }

        await interaction.reply({ embeds: [confirmEmbed], ephemeral: true });
      }

      // EVENTOS - UNIRSE
      if (interaction.customId.startsWith('join_event_')) {
        const eventId = interaction.customId.split('_')[2];
        const eventsData = loadDB(EVENTS_DB, {});

        if (!eventsData[eventId]) {
          return await interaction.reply({ content: '❌ Evento no existe', ephemeral: true });
        }

        if (!eventsData[eventId].participants.includes(interaction.user.id)) {
          eventsData[eventId].participants.push(interaction.user.id);
          saveDB(EVENTS_DB, eventsData);
        }

        await interaction.reply({ content: `✅ Te uniste a **${eventsData[eventId].name}**`, ephemeral: true });

        const channel = client.channels.cache.get(eventsData[eventId].channelId);
        if (channel) {
          const messages = await channel.messages.fetch({ limit: 1 });
          const msg = messages.first();

          if (msg && msg.embeds[0]) {
            const updatedEmbed = new EmbedBuilder(msg.embeds[0])
              .setFields(
                { name: 'Creador', value: `<@${eventsData[eventId].creator}>`, inline: true },
                { name: 'Participantes', value: `${eventsData[eventId].participants.length}`, inline: true },
                { name: 'Estado', value: '✅ Activo', inline: true }
              );

            await msg.edit({ embeds: [updatedEmbed] });
          }
        }
      }

      // EVENTOS - SALIR
      if (interaction.customId.startsWith('leave_event_')) {
        const eventId = interaction.customId.split('_')[2];
        const eventsData = loadDB(EVENTS_DB, {});

        if (!eventsData[eventId]) {
          return await interaction.reply({ content: '❌ Evento no existe', ephemeral: true });
        }

        const index = eventsData[eventId].participants.indexOf(interaction.user.id);
        if (index > -1) {
          eventsData[eventId].participants.splice(index, 1);
          saveDB(EVENTS_DB, eventsData);
        }

        await interaction.reply({ content: `❌ Saliste de **${eventsData[eventId].name}**`, ephemeral: true });

        const channel = client.channels.cache.get(eventsData[eventId].channelId);
        if (channel) {
          const messages = await channel.messages.fetch({ limit: 1 });
          const msg = messages.first();

          if (msg && msg.embeds[0]) {
            const updatedEmbed = new EmbedBuilder(msg.embeds[0])
              .setFields(
                { name: 'Creador', value: `<@${eventsData[eventId].creator}>`, inline: true },
                { name: 'Participantes', value: `${eventsData[eventId].participants.length}`, inline: true },
                { name: 'Estado', value: '✅ Activo', inline: true }
              );

            await msg.edit({ embeds: [updatedEmbed] });
          }
        }
      }
    }
  } catch (error) {
    console.error('[ERROR] interaction:', error);
  }
});

// ===============================================
// EVENT: READY
// ===============================================

client.once(Events.ClientReady, (c) => {
  console.log(`✅ Bot conectado como ${c.user.tag}`);
  console.log(`🎮 Prefijo: ${PREFIX}`);
  c.user.setActivity('🎮 Minijuegos | >ayuda', { type: ActivityType.Playing });
});

// ===============================================
// LOGIN
// ===============================================

client.login(TOKEN);