# Kravtjek den 10. december 2026

Projektet er ikke afleveringsklart endnu. Fabrikkens hovedforløb har bygget én rigtig appopgave og åbnet dens PR. Det er ikke tilstrækkeligt til at vise alle krav opfyldt.

Grundlag: [eksamensopgaven, version 2](https://vogelsang.github.io/AI-Agenter-E2026-public/projects/factory-project.html). Kontrollen gælder Booking-medAI; gamle skakopgaver tælles ikke med.

| Krav eller del | Faktisk status |
| --- | --- |
| Ét offentligt repo med fabrik og appmappe | Repoet er offentligt. Fabrikken ligger på main; første appdel ligger i PR 9, endnu ikke merged. |
| n8n på tidsplan, GitHub-labels, AI-præcisering | De fire A–D-workflows er publiceret. Der er rigtige AI-kommentarer på de nye issues. Seneste kørsel af hver publiceret version havde status success. |
| Fast skabelon, prompt og arkitekturdiagram | Filerne findes. Brugeren skal selv gennemgå dem og kunne forklare valgene. |
| Basic B: HTTP-runner, ét job, egen forfatter, branch issue-N og PR | Issue 2 blev startet automatisk, bygget i container og afleveret i PR 9. Første hele forløb frem til brugerens gennemgang og merge er endnu ikke afsluttet. |
| Spørgsmål, ejersvar, genkø og fejl/30 minutter | Implementeret og dækket af lokale kontroller. Ingen rigtig question- eller stuck-opgave er dokumenteret i det nye repo. |
| Advanced-grundlag: uafhængige tests og Flagged | Runneren har faktisk kørt 8 apptests, 26 runnertests og workflowkontrakten for issue 2. Ingen filer udløste Flagged i den opgave; selve flagreglen er testet lokalt. |
| Advanced-grundlag: isoleret kodeagent | Første appjob kørte isoleret. Docker-netværket er internt; agenten får en projektkopi og en afgrænset modelgateway. Testcontainerne har intet netværk. Dette er ikke en garanti mod alle tænkelige fejl. |
| Mindst fem virkelige opgaver med issues og PR'er | Én appopgave har PR. Ingen af de nye app-PR'er er personligt gennemgået og merged endnu. Seks appopgaver er planlagt og godkendt. |
| Rapport på højst fem sider | Mangler for den nye testcase, herunder vurdering af modelvalg, omkostninger, begrænsninger, resultater og egen indgriben. Ingen målt pris pr. ny opgave er dokumenteret. |
| Mundtlig demonstration og WISEflow-aflevering | Mangler. Brugeren skal kunne vise en opgave gennem systemet og forklare sine egne kontrolpunkter. |

Neo4j, et MCP-værktøj og en ekstra AI-reviewer er mulige advanced-udvidelser i opgaven. De er ikke alle obligatoriske. De findes ikke i denne version, og vi skal ikke påstå andet.

De lokale kontroller bestod ved dette kravtjek: 26 Python-tests, 14 præciseringskontroller, 7 startkontroller, 10 PR-sporingstests, 12 resultat-/svarkontroller og kontrollen af workflowgeneratorerne. Kontroller med fixtures dokumenterer logik; de tæller ikke som rigtige agentopgaver.

## Hvad skal der ske nu?

1. Brugeren prøver appen og læser PR 9. Rettelser laves efter behov; først derefter kan merge godkendes. PR 8 med workflowændringer og vejledninger afventer også gennemgang. De lokale n8n-visninger er opdateret; ændringerne ligger fortsat i PR'en.
2. De resterende godkendte appopgaver køres én ad gangen efter den foregående gennemgang og merge. Hver opgave får dokumenteret resultat og faktiske tests. Mindstekravet er fem; den aftalte plan har seks.
3. Demonstrér og dokumentér også et spørgsmål med ejersvar samt fejlhåndtering. Markér eventuelle kontrollerede fejlprøver tydeligt som prøver.
4. Skriv rapporten ud fra de faktiske nye forløb, gennemgå prompt og skabelon og øv demonstrationen.

Kravtjekket viser tilstedeværende dele og manglende evidens. Det er ikke en karaktergaranti eller en sikkerhedsrevision af hele maskinen.
