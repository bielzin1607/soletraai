# 🎮 Soletrando! — Guia de Desenvolvimento e Publicação

## Pré-requisitos

- Node.js 18+
- Conta no [expo.dev](https://expo.dev) (grátis)
- Android com Expo Go instalado (para testar)

---

## 1. Instalar dependências

```bash
cd SoletraaiApp
npm install
```

---

## 2. Testar no celular (mais fácil)

```bash
npx expo start
```

- Instale o app **Expo Go** no Android
- Escaneie o QR code que aparecer no terminal
- O jogo abre instantaneamente no seu celular!

---

## 3. Testar em emulador Android

```bash
npm run android
# ou
npx expo start --android
```

---

## 4. Gerar APK para Play Store

### 4.1 — Instalar EAS CLI
```bash
npm install -g eas-cli
eas login
```

### 4.2 — Configurar o projeto
```bash
eas build:configure
```

### 4.3 — Gerar APK (para testes internos / enviar para amigos)
```bash
npm run build:apk
```

### 4.4 — Gerar AAB (para publicar na Play Store)
```bash
eas build --platform android --profile production
```

O arquivo será gerado na nuvem (Expo EAS Build). Você receberá o link para download.

---

## 5. Publicar na Play Store

1. Vá em [play.google.com/console](https://play.google.com/console) e crie uma conta de desenvolvedor (~$25 taxa única)
2. Crie um novo app → "Soletrando"
3. Faça upload do `.aab` gerado no passo 4.4
4. Preencha descrição, screenshots, classificação etária
5. Publique!

---

## 📁 Estrutura do Projeto

```
SoletraaiApp/
├── App.js                    ← Entrada, navegação
├── app.json                  ← Config do Expo (nome, pacote Android)
├── eas.json                  ← Config do build
├── src/
│   ├── constants/theme.js    ← Cores, config de dificuldades
│   ├── data/words.js         ← Banco de palavras por dificuldade
│   ├── utils/
│   │   ├── speech.js         ← Text-to-Speech (pt-BR)
│   │   └── storage.js        ← AsyncStorage (ranking)
│   └── screens/
│       ├── MenuScreen.js     ← Tela inicial
│       ├── SetupScreen.js    ← Configuração do jogo
│       ├── GameScreen.js     ← Jogo principal
│       └── ResultsScreen.js  ← Resultados e ranking
```

---

## ⚙️ Personalizar

### Adicionar palavras
Edite `src/data/words.js` — adicione na lista `facil`, `medio`, `dificil` ou `expert`.

### Mudar nome do app / pacote Android
Edite `app.json`:
```json
"name": "Soletrando!",
"android": {
  "package": "com.seuapp.soletrando"  ← mude isso
}
```

### Mudar ícone
Adicione `assets/icon.png` (1024x1024) e `assets/adaptive-icon.png` (1024x1024) e referencie em `app.json`.
