# FPL Planner – app

En React Native-app (Expo SDK 58, Expo Router) för att planera ditt Fantasy Premier League-lag. Den använder API:t i [fpl-planner-server](https://github.com/greian/fpl-planner-server).

## Skärmar

- **Mitt lag**: truppen med uppskattat försäljningspris och förväntade poäng i nästa omgång och över din horisont. Byten du gjort inför nästa deadline läggs in under "Byten inför GW…" (FPL visar dem inte förrän deadline passerat) och tas bort av sig själva när FPL visar dem. Dra nedåt för att hämta laget på nytt.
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

## Kom igång på din egen dator

1. Starta servern enligt server-repots README: `npm install` och sedan `npm run local` i fpl-planner-server. Låt den terminalen vara öppen.
2. Installera appen i ett nytt terminalfönster, i den här mappen:

   ```bash
   npm install
   ```

3. Starta appen:

   ```bash
   npx expo start
   ```

4. Installera **Expo Go** från App Store eller Google Play. Skanna QR-koden som visas i terminalen (iPhone: med kameran, Android: i Expo Go). Telefonen måste vara på samma wifi som datorn.
5. I appen: ange ditt lag-ID. Gå sedan till Inställningar och ange serverns adress, alltså datorns adress i nätverket, till exempel `http://192.168.1.20:3000`.

På datorn kan du också trycka `w` i terminalen för att öppna appen i webbläsaren. Där fungerar `http://localhost:3000` direkt.

Vill du slippa ange adressen i appen kan du starta med `EXPO_PUBLIC_API_URL=http://192.168.1.20:3000 npx expo start` (Mac och Linux). Android-emulatorn når datorn på `http://10.0.2.2:3000`.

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
