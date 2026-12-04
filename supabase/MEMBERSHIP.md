# Medlemsinloggning
1. Säkerhetskopiera databasen. Kör membership.sql efter befintlig setup.sql (en gång). Befintliga konton får inte automatiskt medlemsåtkomst.
2. Skapa eller välj ditt administratörskonto i Authentication > Users. Kör i SQL Editor (ersätt UUID med ditt kontos ID):
```sql
insert into ml_private.members(user_id,admin) values ('DITT-UUID',true) on conflict(user_id) do update set admin=true,active=true;
```
Godkänn andra tidigare konton individuellt i samma tabell med admin=false.
3. Logga in med administratörens e-post och lösenord efter publicering av grenen. Välj Mitt boendekonto och byt medlemskod till en slumpmässig kod på minst 16 tecken (max 72 bytes). Dela endast i privat Facebookgrupp.
4. Skapa en Meta-app med Facebook Login. Lägg till Supabase-projektets https://<project-ref>.supabase.co/auth/v1/callback som giltig OAuth redirect URI. Ange App ID och App Secret i Supabase Authentication > Providers > Facebook. Lägg aldrig hemligheten i GitHub. Konfigurera Meta-appens publiceringskrav, integritetspolicy och dataradering.
5. Lägg webbplatsens exakta HTTPS-adress i Supabase Authentication > URL Configuration (Site URL och Redirect URLs). Tillåt registrering först efter att medlemsreglerna installerats. Kontrollera att inga andra policyer ger bredare åtkomst.
6. Testa admin, ny Facebook-användare utan kod (nekad databas och bildåtkomst), fel kod, rätt kod, blockerad medlem, utloggning och publicering av rim. Kontrollera också direkt REST- och Storage-åtkomst. Publicera inte medlemskoden förrän testerna passerar.

Session hålls i minnet, så omladdning kräver ny inloggning. Facebook verifierar identitet, inte gruppmedlemskap. Kod kan delas vidare. Administratör kan blockera och återaktivera medlemmar och rotera koden; ytterligare administratörer utses via SQL Editor. Moderering via Supabase Dashboard (posts och storage). Ingen komplett modereringsvy ännu. Försök begränsas per konto, inte globalt. Ingen liveverifiering utförd. Befintligt lösenordsåterställningsflöde är inte komplett.
