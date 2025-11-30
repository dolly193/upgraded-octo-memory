const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');
const express = require('express');

// Configuração do Bot
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers // Necessário para acessar msg.member
    ]
});

// Configuração do Servidor Web para o Uptime Robot
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('O bot está online!');
});

app.listen(port, () => {
    console.log(`Servidor web rodando na porta ${port}`);
});

// Evento que é acionado quando o bot está pronto
client.on('ready', () => {
    console.log(`Bot logado como ${client.user.tag}!`);
});

// Evento que é acionado a cada mensagem enviada
client.on('messageCreate', async msg => {
    // Ignora mensagens que não são de um servidor (ex: DMs) ou de outros bots
    if (!msg.guild || msg.author.bot) return;

    // Verifica se o membro que enviou a mensagem é um administrador
    if (msg.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        return; // Se for admin, ignora o resto do código
    }

    // Regex para detectar links
    const linkRegex = /(https?:\/\/[^\s]+)/g;

    if (linkRegex.test(msg.content)) {
        // Apaga a mensagem que contém o link
        try {
            await msg.delete();
        } catch (error) {
            console.error("Falha ao apagar a mensagem. Verifique as permissões.");
            return; // Para a execução se não puder apagar a mensagem
        }


        // Envia a mensagem privada para o autor da mensagem
        try {
            await msg.author.send('Você recebeu uma advertência: não mande links neste servidor.');
        } catch (error) {
            console.error(`Não foi possível enviar DM para ${msg.author.tag}. O usuário pode ter DMs desativadas.`);
        }

        // Aplica o castigo de 5 minutos
        const fiveMinutes = 5 * 60 * 1000;
        try {
            await msg.member.timeout(fiveMinutes, 'Enviou um link no chat.');
            
            // Avisa no canal sobre a punição e apaga a mensagem depois de 10 segundos
            const replyMsg = await msg.channel.send(`${msg.author}, você foi colocado de castigo por 5 minutos por enviar um link.`);
            setTimeout(() => replyMsg.delete(), 10000);

        } catch (error) {
            console.error(`Falha ao aplicar castigo em ${msg.author.tag}. Verifique se o bot tem a permissão "Membros de Castigo" e se seu cargo está acima do cargo do membro.`);
        }
        
        return; // Para a execução para não processar outros comandos
    }

    // Comando de teste "ping"
    if (msg.content.toLowerCase() === 'ping') {
        msg.reply('Pong!');
    }
});

// Lê o token da variável de ambiente
const TOKEN = process.env.DISCORD_TOKEN;

// Verifica se o token foi fornecido antes de tentar fazer o login
if (!TOKEN) {
    console.error("Erro: A variável de ambiente DISCORD_TOKEN não foi definida. Certifique-se de configurá-la na sua plataforma de hospedagem (Render).");
    process.exit(1); // Encerra o processo se o token não for encontrado
}

client.login(TOKEN);
