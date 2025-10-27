const express = require('express');
const { WhatsAppAPI } = require('whatsapp-cloud-api');

const app = express();
app.use(express.json());

// ===== CONFIGURACIÓN - REEMPLAZA ESTOS DATOS =====
const ACCESS_TOKEN = 'TU_ACCESS_TOKEN_DE_META';
const PHONE_NUMBER_ID = 'TU_PHONE_NUMBER_ID';
const WEBHOOK_VERIFY_TOKEN = 'MI_TOKEN_SECRETO_123';
// ================================================

const bot = new WhatsAppAPI({
  accessToken: ACCESS_TOKEN,
  senderPhoneNumber: PHONE_NUMBER_ID,
});

// Ruta para verificar el webhook con Meta
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === WEBHOOK_VERIFY_TOKEN) {
    console.log('✅ Webhook verificado correctamente');
    res.status(200).send(challenge);
  } else {
    console.log('❌ Error en verificación webhook');
    res.sendStatus(403);
  }
});

// Ruta principal donde Meta enviará los mensajes
app.post('/webhook', async (req, res) => {
  try {
    const data = req.body;
    res.status(200).send('EVENT_RECEIVED');

    if (data.object === 'whatsapp_business_account') {
      for (const entry of data.entry) {
        for (const change of entry.changes) {
          if (change.field === 'messages') {
            const message = change.value.messages?.[0];
            
            if (message && message.type === 'text') {
              await handleIncomingMessage(message);
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error procesando webhook:', error);
  }
});

// Lógica principal del bot
async function handleIncomingMessage(message) {
  const userMessage = message.text.body.toLowerCase().trim();
  const userPhone = message.from;
  
  console.log(`📨 Mensaje de ${userPhone}: ${userMessage}`);

  try {
    if (userMessage.includes('hola') || userMessage.includes('hi') || 
    userMessage.includes('menu') || userMessage.includes('ayuda') ||
    userMessage.includes('opcion') || userMessage.includes('informacion') ||
    userMessage.includes('buenas') || userMessage.includes('quiero saber') ||
    userMessage.includes('servicio')) {
  await sendMenu(userPhone);
    } 
    else if (userMessage === '1') {
      await bot.sendText(userPhone, '💰 *NUESTROS PRECIOS*:\n\n• Plan Básico: $10/mes\n• Plan Avanzado: $25/mes\n• Plan Empresarial: $50/mes\n\n¿Cuál plan te interesa? Responde "hola" para volver al menú.');
    } 
    else if (userMessage === '2') {
      await bot.sendText(userPhone, '🕐 *HORARIOS DE ATENCIÓN*:\n\n• Lunes a Viernes: 9:00 AM - 6:00 PM\n• Sábados: 9:00 AM - 1:00 PM\n• Domingos: Cerrado\n\nEstamos aquí para ayudarte. Responde "hola" para volver al menú.');
    } 
    else if (userMessage === '3') {
      await bot.sendText(userPhone, '🔧 *SOPORTE TÉCNICO*:\n\nPor favor describe tu problema técnico y nuestro equipo te ayudará en breve.\n\nEjemplo: "No puedo acceder a mi cuenta" o "Tengo error al realizar X acción".\n\nResponde "hola" para volver al menú.');
    } 
    else if (userMessage === '4') {
      // ¡ALERTA! Alguien quiere un funcionario
      await bot.sendText(userPhone, '👨‍💼 *SOLICITUD DE FUNCIONARIO*:\n\n¡Perfecto! Un funcionario se pondrá en contacto contigo en los próximos minutos. Por favor mantén tu WhatsApp a la mano.\n\n📞 Te contactaremos pronto.');
      
      // ¡ESTA ES LA ALERTA QUE TE LLEGARÁ A TI!
      console.log(`🚨 🚨 🚨 ¡ALERTA URGENTE!`);
      console.log(`📞 El cliente ${userPhone} quiere hablar con un funcionario`);
      console.log(`⏰ Hora: ${new Date().toLocaleString()}`);
      console.log(`🚨 🚨 🚨`);
      
    } 
    else {
      await bot.sendText(userPhone, '❓ No entendí tu mensaje. Por favor responde con el número de una de estas opciones:\n\n1. Precios\n2. Horarios\n3. Soporte técnico\n4. Hablar con funcionario\n\nO escribe "hola" para ver el menú completo.');
    }
    
    console.log(`✅ Respuesta enviada a ${userPhone}`);
    
  } catch (error) {
    console.error('Error enviando mensaje:', error);
  }
}

// Función para enviar el menú principal
async function sendMenu(userPhone) {
  const menuText = `👋 ¡Bienvenido! Soy tu asistente virtual.

¿En qué te puedo ayudar? Responde con el *número* de una de estas opciones:

1. 📊 Conocer precios
2. 🕐 Ver horarios de atención  
3. 🔧 Soporte técnico
4. 👨‍💼 Hablar con un funcionario humano

*Ejemplo: Escribe "1" para ver precios*`;

  await bot.sendText(userPhone, menuText);
}

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🤖 Bot de WhatsApp ejecutándose en puerto ${PORT}`);
  console.log(`🔗 Webhook: https://tudominio.render.com/webhook`);
  console.log(`📞 Listo para recibir mensajes...`);
});