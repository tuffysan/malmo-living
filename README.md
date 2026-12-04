# Malmö Living 9.0 – Community Edition (installationskandidat)

Bygger på 8.26.1. Statisk webb på GitHub Pages, privat gemenskapsdata i Supabase. Ingen betald AI. 

## Installation
1. Skapa ett Supabase-projekt (välj gratisnivå och lämplig EU-region). Kör `supabase/setup.sql` en gång i SQL Editor.
2. Stäng av offentlig registrering i Authentication. Skapa boendekonton manuellt med e-post och lösenord; verifiera att endast inbjudna konton kan logga in. Använd aldrig service_role eller secret key i webben.
3. Fyll i projektets HTTPS-URL och publishable/anon key i `config.js`.
4. Skapa ett GitHub-repository `malmo-living`. Lägg upp samtliga filer inklusive den dolda `.github`-mappen på main. Välj Settings > Pages > Source: GitHub Actions. Kör arbetsflödet Publish Malmö Living.
5. Öppna den URL som GitHub Actions rapporterar. Testa två olika boendekonton i separata webbläsare: publicera varje typ av bidrag, uppdatera i andra webbläsaren, kontrollera att utloggad användare inte kan läsa data. Testa bildgräns, fel vid nätavbrott och utgången session.

## Begränsningar före skarp drift
- Ej verifierad mot ett riktigt Supabase-projekt eller GitHub Pages. JavaScript-syntax kontrollerad.
- Inloggning är enkel och sessionen hålls i minnet; ny inloggning krävs vid omladdning eller utgången token. Ingen återställning av lösenord i appen.
- Uppdatering av bidrag sker manuellt med Uppdatera, inte i realtid. Senaste 200 bidragen hämtas. Ingen migrering av gamla lokala bidrag.
- Kalender, favoriter och lokala svarsmotorer behåller tidigare funktionalitet. Kalendern är fortfarande i preview-läge. Årstidsväxling och fullständiga säsongsteman är inte implementerade.
- Manifest och service worker är förberedda; installation på olika mobiler och offlinefunktion är inte verifierade. Ingen offline-cache.
- RLS skyddar mot anonyma läsningar och ändringar av andras poster. Ingen komplett spambegränsning, modereringsportal eller självbetjäning för borttagning ännu. Administratören kan ta bort poster och bilder i Supabase. Testa datavalidering, åtkomstregler och lagringskvoter innan lansering.
- Kontrollera bildrättigheter, personuppgiftsansvar, information till boende, lagringstid och aktuella evenemang. Huvudillustrationen är inte ett verifierat autentiskt foto.
- GitHub Pages och Supabase gratisnivåer har begränsningar och villkor; kostnadsfri drift kan inte garanteras vid ökad användning.
