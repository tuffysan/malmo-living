# Facebook och medlemskap – testkandidat
1. Säkerhetskopiera databasen. Kontrollera befintliga auth.users och att endast tidigare inbjudna e-postkonton finns. Kör supabase/facebook-membership.sql innan offentlig registrering aktiveras. Migreringen är avsedd för befintlig setup.sql, kör en gång.
2. Utse administratör via SQL Editor: update public.ml_members set admin=true, approved=true where user_id='<verifierat användar-ID>';
3. Skapa en lång slumpmässig kod lokalt, aldrig i GitHub. SQL: insert into public.ml_invites(code,expires_at,remaining) values ('<slumpkod>',now()+interval '7 days',100);
4. Aktivera registrering först efter RLS-migreringen. Publicera kod i gruppen. Administratören kontrollerar medlemskap manuellt innan godkännande.
5. Granska integritetspolicyn: fastställ personuppgiftsansvarig, direkt kontaktväg, rättslig grund, lagringstid och internationella överföringar innan publicering.
6. Testa Facebook med appadministratör, e-postkonto, ny användare utan kod, fel kod, väntande medlem, godkänd medlem och spärrad medlem. Testa direkta REST- och Storage-anrop för varje roll. Testa utloggning och radering (bilder före auth-konto). Ingen skarp drift innan tester passerat.
7. Meta: lägg in policy- och raderingsadresser, kategori, ikon och uppfyll aktuella publiceringskrav.
Kandidaten är inte verifierad mot live-Supabase. Sessionen hålls i minnet som tidigare. Profilbild och självbetjänad kontoradering återstår. Radering hanteras manuellt. GitHub Pages HTML är offentlig; endast databasinnehåll skyddas av RLS.
