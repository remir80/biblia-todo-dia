# Publicar "A Bíblia Todo Dia" na Google Play Store (PWABuilder)

O aplicativo já está pronto como PWA completo (manifesto, ícones 192/512/maskable, funcionamento offline sem erros e política de privacidade pública).

## Passo 1 — Enviar esta versão para o ar
Clique no botão **GitHub** no AI Studio e aguarde o workflow **Deploy para Hostinger** ficar verde.
Confirme que os dois endereços abrem normalmente:
- App: `https://ibt.org.br/leitura/`
- Política de privacidade: `https://ibt.org.br/leitura/privacidade.html`

## Passo 2 — Gerar o pacote Android (`.aab`) no PWABuilder
1. Acesse: `https://www.pwabuilder.com/`
2. Cole **`https://ibt.org.br/leitura/`** e clique em **Start**.
3. Clique em **Package for Stores → Android → Generate Package**.
4. Preencha os campos principais:
   - **Package ID:** `br.org.ibt.bibliatododia`
   - **App name:** `A Bíblia Todo Dia`
   - **Short name:** `Bíblia Dia`
   - **Display mode:** `standalone`
   - **Start URL:** `/leitura/`
5. Baixe o arquivo `.zip` gerado e **guarde em local seguro** o arquivo `signing.keystore` e as senhas (eles são obrigatórios para atualizar o app no futuro).

## Passo 3 — Remover a barra do navegador no app Android (`assetlinks.json`)
Dentro do `.zip` baixado do PWABuilder há o arquivo `assetlinks.json`.
Na Hostinger (Gerenciador de Arquivos), envie esse arquivo para:
```
/public_html/.well-known/assetlinks.json
```
Verifique se abre em: `https://ibt.org.br/.well-known/assetlinks.json`

## Passo 4 — Enviar na Google Play Console
1. Acesse `https://play.google.com/console` (taxa única do Google: US$ 25).
2. Clique em **Criar app** → nome **A Bíblia Todo Dia**, idioma **Português (Brasil)**, tipo **App**, gratuito.
3. Na ficha da loja, envie:
   - **Ícone do app (512×512):** `https://ibt.org.br/leitura/app-logo-512.png`
   - **Imagem de destaque (1024×500):** `https://ibt.org.br/leitura/play-store-feature-1024x500.png`
   - **Capturas de tela (celular):** 2 a 4 prints do app no Android ou iPhone.
4. **Descrição curta (até 80 caracteres):**
   > Acompanhe sua leitura bíblica diária com planos, notas e funcionamento offline.
5. **Descrição completa:**
   > A Bíblia Todo Dia é um aplicativo simples, elegante e minimalista para acompanhar sua leitura bíblica diária sem distrações.
   >
   > • Planos prontos: 365 Direto, 365 Mix (AT, Salmos e NT), 365 Novo Testamento e Plano Personalizado.
   > • Marque capítulos e dias lidos e acompanhe seu progresso em tempo real.
   > • Crie anotações no menu Notas (ligadas a uma data ou notas livres).
   > • Versículo diário e versículo para memorizar a cada 15 dias.
   > • Funciona offline e oferece salvamento opcional na nuvem com conta Google.
   > • Lembrete diário de leitura e tema claro/escuro.
6. **Política de privacidade:**
   `https://ibt.org.br/leitura/privacidade.html`
7. **Segurança dos dados (Data safety):**
   - Coleta dados? **Sim** (apenas se o usuário optar por entrar com Google: nome, e-mail, ID do usuário e conteúdo gerado pelo usuário — progresso/notas).
   - Criptografado em trânsito? **Sim** (HTTPS).
   - Compartilha com terceiros ou exibe anúncios? **Não**.
   - Permite solicitar exclusão dos dados? **Sim**.
8. Envie o arquivo **`.aab`** do `.zip` em **Testes internos** ou **Produção**, aguarde a revisão do Google e publique!
