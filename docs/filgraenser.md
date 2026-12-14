# Godkendte filer pr. opgave

Runneren har nu en teknisk filbegrænsning. Den betroede fil config/task-permissions.json indeholder en liste for hvert issue. De seks appopgaver 2–7 har de områder, brugeren allerede godkendte den 10. december: app/vagtplan/** og app/README.md. Godkendelsen er registreret på [issue 2](https://github.com/zaka23-cyber/Booking-medAI/issues/2#issuecomment-7594240603).

Eksempel: Issue 3 må ændre filer under app/vagtplan og filen app/README.md. Det giver ikke adgang til runner/server.py, AGENTS.md eller runnerens tilladelsesfil. /** betyder alle filer under den konkrete mappe. Et præcist filnavn giver kun adgang til den ene fil.

## Sådan håndhæves det

1. Runneren indlæser tilladelser fra sin egen checkout, før agenten starter. Der gættes ikke ud fra issuebeskrivelsen. En Approved-label kan ikke erstatte en manglende filgodkendelse: Ukendte issue-numre giver Stuck før agentstart.
2. Docker monterer hele projektkopien read-only. Kun de godkendte filer og mapper får særskilt skriveadgang. Git-oplysninger, regler og tilladelsesfil er skrivebeskyttede. Kontrolfiler og midlertidigt arbejdsområde til selve agentprocessen er separate fra projektfilerne.
3. Efter containeren er stoppet, sammenligner runneren alle projektfiler med en separat, betroet startkopi. Agentens oplysning om ændrede filer, patchfil og Git-konfiguration bruges ikke til denne beslutning.
4. Tilføjelser, ændringer, sletninger og begge sider af en omdøbning kontrolleres. Links, hårde links og særlige filtyper afvises. Hvis én ændring er ulovlig, kopieres heller ikke de lovlige dele tilbage.
5. Runneren fremstiller selv den tilladte patch og fører den til opgavens branch. Det gælder også lovlige delændringer ved et spørgsmål. Derefter udføres de uafhængige tests i containere med read-only projektfiler og uden netværk. Testkode kan ikke omskrive de andre tests i denne kopi under kørslen.

En afvist aflevering giver Stuck med en kort forklaring og ingen push eller PR for jobbet. Fejldetaljer holdes i den private log. Manglende/ugyldig tilladelsesfil stopper opstarten af den nye runner. Listen indlæses ved opstart; den kan ikke ændres gennem HTTP-kaldet, opgavens kommentarer eller agentoutput. Efter en manuelt godkendt ændring genstartes den ledige runner.

## Kontroller den 14. december 2026

37 Python-tests bestod lokalt og i den faktiske testcontainer med read-only projektfiler og uden netværk. Kontrollerne dækker blandt andet stigrænser, manglende tilladelse, tilføjelse, sletning, omdøbning, links, falske patch-/filoplysninger og bevarelse af lovlige delændringer ved spørgsmål. En kontrolleret Docker-prøve bekræftede afvist skrivning til AGENTS.md, runner/server.py, tilladelsesfilen og .git/config samt lovlig aflevering til appområdet. Et linkforsøg medførte afvisning af hele ændringen. De 12 resultat-/svarkontroller og 7 startkontroller bestod også. Prøverne brugte ingen modelkald og ingen nye appjobs.

## Praktiske grænser

- En godkendt mappe tillader både nye filer og ændringer/sletninger i den mappe.
- En enkelt fil monteres som fil. Den kan redigeres, men Docker tillader ikke, at agenten fjerner selve mountet eller erstatter det ved en omdøbning. En ny godkendt enkeltfil får en tom fil som skrivepunkt i agentkopien.
- Agenten kan stadig læse projektets almindelige kildefiler som kontekst. Denne kontrol begrænser ændringer, ikke al læsning af projektet.
- En tilladt fil kan stadig indeholde forkert kode. Tests og brugerens gennemgang er fortsat nødvendige. Tilladelsesfilen og værtsmaskinen skal fortsat beskyttes mod andre brugere/processer.
- Denne ændring af fabrikkens kontrol er lavet manuelt efter brugerens ønske. Kontrollerede Docker-prøver tæller ikke som rigtige kodeagentopgaver til eksamen. PR'en skal gennemgås før merge.
