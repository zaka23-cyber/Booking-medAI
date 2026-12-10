# De fire workflows, forklaret enkelt

## A: Gør idéen klar

**Idé → AI-forslag → min godkendelse.** n8n finder en idé på GitHub og beder Claude udfylde den faste skabelon. Forslaget kommer som en kommentar. Ready for approval betyder, at jeg skal læse det og tage stilling. AI'en må ikke godkende.

## B: Start kodeagenten

**Godkendt opgave → ledig runner → kodearbejde.** n8n vælger en Approved-opgave og reserverer plads. Der må kun være ét byggejob ad gangen. Opgaven får Building, og runneren starter Codex i sin container.

## C: Hent agentens resultat

**done, question eller stuck → det rigtige næste trin.** n8n spørger runneren på en tidsplan. Ved done bliver resultatet en PR i Your QA. Ved question kommer spørgsmålet på issuet. Ved stuck får jeg en forklaring og vælger, hvad der skal ske. Et nyt svar fra mig kan genstarte en ventende, allerede godkendt opgave.

## D: Følg pull requesten

**PR → min gennemgang → Done.** n8n forbinder PR'en med issue-N. En åben PR kan give Your QA. Når jeg har gennemgået resultatet og godkendt merge, kan n8n se det og sætte Done. Workflowet merger aldrig selv.

## Hvorfor er der flere små noder?

De fire korte forklaringer er hovedforløbet. HTTP-noderne læser og skriver på GitHub eller runneren. Code-noderne kontrollerer blandt andet forfatter, status og gentagelser. Opgaven læses igen lige før en skrivning, så et gammelt resultat ikke overskriver et nyt valg fra mig. IF-noderne vælger næste vej.

På canvas er trinene samlet under forklarende felter. I den publicerede præciseringsversion er tre konstante valg om forhåndsvisning fjernet. Tjek af ejer, format, gentagelser og brugerens beslutning er bevaret. Generatorens særskilte forhåndsvisningsversion kan stadig bygges til en prøve uden GitHub-skrivning.

## Kort forklaring til eksamen

Jeg har delt fabrikken i fire dele. Den første gør idéen klar. Den anden starter en godkendt opgave. Den tredje henter resultatet. Den fjerde følger PR'en til afslutning. Jeg godkender specifikationen og gennemgår koden; n8n sørger for, at opgaven bevæger sig mellem trinene.

Det er en forklaring, der skal forstås og prøves. Den er ikke dokumentation for en personlig gennemgang, før den faktisk er udført.
