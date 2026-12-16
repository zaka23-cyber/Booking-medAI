# Kravtjek den 16. december 2026

Seks opgaver er kørt gennem fabrikken. Hver opgave har et issue og en pull request. Brugeren har afprøvet alle seks appdele og godkendt hver merge. Grundlaget er [eksamensopgaven, version 2](https://vogelsang.github.io/AI-Agenter-E2026-public/projects/factory-project.html).

| Krav | Resultat |
| --- | --- |
| Offentligt repo med fabrik og app | App, n8n-workflows og Python-runner ligger i Booking-medAI. Se [startvejledningen](../app/README.md). |
| Arkitektur, skabelon og AI-prompt | Se [arkitekturdiagram](arkitektur.md), [specifikationsskabelon](../templates/specifikation.md) og [præciseringsprompt](../prompts/refinement.md). |
| Fire workflows og asynkron HTTP-runner | n8n kører de fire A–D-workflows på tidsplan. Runneren starter ét job ad gangen for ejerens godkendte issues. Resultaterne blev afleveret som PR 9, 12, 13, 14, 15 og 16. |
| Spørgsmål, genkø og fejl | Lokale tests dækker spørgsmål, ejersvar, genkø og tidsfrist. To faktiske forsøg på issue 3 gav HTTP 503 og Stuck. En genstart af modelgatewayen løste fejlen, og næste forsøg afleverede PR 12. Spørgsmål med ejersvar er dokumenteret med testdata. |
| Uafhængige tests og filgrænser | De seks jobs bestod 8, 14, 18, 23, 43 og 48 apptests plus runnerens og workflowets kontroller. Den samlede prøve med filbegrænsning bestod 37 runnertests i en separat Docker-container. Se [filgrænser](filgraenser.md). |
| Mindst fem faktiske opgaver | Seks appopgaver med issue og PR er gennemført og merged. Se [evidens](evidence/) for resultaterne. |
| Rapport på højst fem sider | Rapporten dokumenterer arkitektur, prompt, resultater og begrænsninger. Både Word og Google Docs er kontrolleret til fem sider. |

Ved afleveringen vedlægges rapporten og linket til repoet i WISEflow. Til den mundtlige prøve kan PR 9 vise forløbet fra issue til gennemgået kode. PR 16 viser den sidste appprøve med import af CSV i Numbers.
