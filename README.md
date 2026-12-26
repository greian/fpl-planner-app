# FPL Planner – app

En React Native-app (Expo SDK 58, Expo Router) för att planera ditt Fantasy Premier League-lag. Den använder API:t i [fpl-planner-server](https://github.com/greian/fpl-planner-server).

## Skärmar

- **Mitt lag**: truppen med uppskattat försäljningspris och förväntade poäng i nästa omgång och över din horisont.
- **Planera**:
  - fria byten, gräns för minuspoäng och omgångar där du sparar bytet;
  - horisont och fokus (nu, balans eller långsikt);
  - spelare som är låsta eller uteslutna, och spelare med din egen justering;
  - chips: Wildcard, Free Hit, Bench Boost och Triple Captain. Varje chip är Av, Auto (optimeraren väljer omgång) eller en vald omgång. Bara chips du har kvar visas;
  - max antal spelare per lag.
- **Din plan**: chip och byten per omgång (vid Free Hit bara för den omgången), startelva på en plan med kapten och vice, bänkordning och förväntade poäng.
- **Spelare**: sök och filtrera på position och pris. Tryck på en spelare för att låsa in, utesluta eller justera med −50 % till +100 %.
- **Inställningar**: lag-ID och serveradress.

Appen sparar bara lag-ID, serveradress och planeringsval, och bara lokalt på enheten (AsyncStorage). Den ber aldrig om FPL-lösenord.

## Kom igång

1. Starta servern (se server-repots README). Standardadressen är `http://localhost:3000`.
2. Installera och starta appen:

   ```bash
   npm install
   EXPO_PUBLIC_API_URL=http://192.168.1.20:3000 npx expo start
   ```

3. Öppna appen i Expo Go på telefonen, eller tryck `w` för webben.

På en telefon fungerar inte `localhost`. Ange datorns adress i nätverket, antingen i `EXPO_PUBLIC_API_URL` eller under Inställningar i appen. Android-emulatorn når datorn på `http://10.0.2.2:3000`.

## Utveckling

```bash
npm run typecheck
npx expo lint
```

Koden ligger i `src/`:

| Sökväg | Innehåll |
|---|---|
| `app/` | Skärmar (Expo Router) |
| `components/` | `Pitch` och gemensamma UI-delar |
| `lib/api.ts` | API-klient |
| `lib/types.ts` | Typer som speglar serverns svar |
| `lib/settings.tsx` | Sparade inställningar |
