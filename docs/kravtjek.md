# Kravtjek den 16. december 2026

Projektet er ikke afleveringsklart endnu. Fire appopgaver har PR. Brugeren har personligt afprøvet og gennemgået de tre første og godkendt merge af PR 9, PR 12 og PR 13. De otte personlige prøver på tilgængelighed og ugentlige timer bestod. Bemanding er bygget i PR 14 og afprøvet af Codex. Brugerens personlige prøve og diffgennemgang af PR 14 mangler. Flere appopgaver og den afsluttende vurdering mangler.

Grundlag: [eksamensopgaven, version 2](https://vogelsang.github.io/AI-Agenter-E2026-public/projects/factory-project.html). Kontrollen gælder Booking-medAI; gamle skakopgaver tælles ikke med.

| Krav eller del | Faktisk status |
| --- | --- |
| Ét offentligt repo med fabrik og appmappe | Repoet er offentligt. Fabrikken og de tre første appdele ligger på main efter merge af PR 9, PR 12 og PR 13. Workflowforklaringer i PR 8 og filbegrænsningen i PR 11 afventer fortsat brugerens gennemgang. De opdaterede workflows og filbegrænsningen kører lokalt. |
| n8n på tidsplan, GitHub-labels, AI-præcisering | De fire A–D-workflows er publiceret. Der er rigtige AI-kommentarer på de nye issues. Seneste kørsel af hver publiceret version havde status success. |
| Fast skabelon, prompt og arkitekturdiagram | Filerne findes. Brugeren skal selv gennemgå dem og kunne forklare valgene. |
| Basic B: HTTP-runner, ét job, egen forfatter, branch issue-N og PR | n8n har startet fire appjobs og afleveret resultater i PR 9, PR 12, PR 13 og PR 14. De første tre er personligt afprøvet, gennemgået og merged med brugerens konkrete godkendelse. PR 14 afventer brugerens afprøvning, diffgennemgang og konkrete godkendelse. |
| Spørgsmål, ejersvar, genkø og fejl/30 minutter | Lokale kontroller dækker reglerne. To faktiske startforsøg på issue 3 stoppede med HTTP 503; n8n registrerede Stuck og kvitterede resultaterne. En brudt loginfilbinding i gatewayen blev genetableret ved genstart, og opgaven genkøet. Et rigtigt question-forløb med ejersvar er stadig ikke dokumenteret. |
| Advanced-grundlag: uafhængige tests og Flagged | De fire appjobs bestod henholdsvis 8, 14, 18 og 23 apptests samt hver 26 runnertests og workflowkontrakten. Ingen af de fire ændrede eksisterende tests eller .github-filer. Selve flagreglen er testet lokalt. |
| Advanced-grundlag: isoleret kodeagent | Første appjob kørte isoleret. Docker-netværket er internt; agenten får en projektkopi og en afgrænset modelgateway. Testcontainerne har intet netværk. Dette er ikke en garanti mod alle tænkelige fejl. |
| Mindst fem virkelige opgaver med issues og PR'er | Fire appopgaver har PR; de tre første er personligt afprøvet, gennemgået og merged. PR 14 afventer brugerens gennemgang. Seks appopgaver er planlagt og godkendt. Fejlede forsøg og opsætnings-PR'er tæller ikke som ekstra appopgaver. |
| Rapport på højst fem sider | En rapport med to billeder findes i Google Docs og Word, begge kontrolleret som fem sider. Den beskriver faktiske resultater og begrænsninger, men skal opdateres med de resterende kørsler før aflevering. Ingen målt pris pr. opgave er dokumenteret. |
| Mundtlig demonstration og WISEflow-aflevering | Mangler. Brugeren skal kunne vise en opgave gennem systemet og forklare sine egne kontrolpunkter. |

Neo4j, et MCP-værktøj og en ekstra AI-reviewer er mulige advanced-udvidelser i opgaven. De er ikke alle obligatoriske. De findes ikke i denne version, og vi skal ikke påstå andet.

De lokale kontroller bestod ved dette kravtjek: 26 Python-tests, 14 præciseringskontroller, 7 startkontroller, 10 PR-sporingstests, 12 resultat-/svarkontroller og kontrollen af workflowgeneratorerne. Kontroller med fixtures dokumenterer logik; de tæller ikke som rigtige agentopgaver.

## Hvad skal der ske nu?

1. Brugeren prøver bemandingsvisningen og gennemgår PR 14. PR 9, PR 12 og PR 13 er merged med konkret godkendelse. PR 8 med workflowændringer og vejledninger samt PR 11 med filbegrænsningen afventer også brugerens gennemgang.
2. De resterende godkendte appopgaver køres én ad gangen efter den foregående gennemgang og merge. Hver opgave får dokumenteret resultat og faktiske tests. Mindstekravet er fem; den aftalte plan har seks.
3. Demonstrér og dokumentér også et spørgsmål med ejersvar. Den faktiske Stuck-fejl på opgave 3 er registreret; lokale fejlprøver holdes adskilt fra rigtige jobs.
4. Opdater rapporten ud fra de resterende forløb, gennemgå prompt og skabelon og øv demonstrationen.

Kravtjekket viser tilstedeværende dele og manglende evidens. Det er ikke en karaktergaranti eller en sikkerhedsrevision af hele maskinen.
