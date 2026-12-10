# Specifikationsskabelon

De syv sektioner er fælles for AI-promptens JSON og den læsbare kommentar. Skabelonen er genbrugt fra den tidligere fabriksprototype og skal nu afprøves på vagtplanopgaverne. Brugeren skal kunne forklare og godkende de konkrete kriterier. Et AI-forslag er aldrig en godkendelse.

## Formål

Hvem skal have gavn af ændringen, og hvilket problem løser den?

## Det skal bygges

En konkret beskrivelse af ændringen.

## Afgrænsning og begrænsninger

Berørte områder, krav og hvad der ligger uden for opgaven.

## Afhængigheder

Andre issues, nødvendige filer eller forudsætninger.

## Acceptkriterier

- Et observerbart resultat, som kan kontrolleres med en test eller en konkret manuel handling.

## Åbne spørgsmål

Hvad skal brugeren afklare før godkendelse?

## Forslag til afprøvning

Hvordan kan resultatet kontrolleres? Dette er planlagte tests, ikke udførte tests.

## Hvorfor disse felter?

Formål forklarer nytten, mens ændring beskriver arbejdet. Afgrænsning holder en lille opgave lille. Afhængigheder forhindrer eksempelvis, at gem/hent bygges før datamodellen og vagtreglerne. Acceptkriterier gør gennemgangen konkret. Spørgsmål giver plads til at stoppe, og testforslag fortæller, hvordan vi senere kan kontrollere resultatet.

JSON-felterne er `formaal`, `aendring`, `afgraensning`, `afhaengigheder`, `acceptkriterier`, `spoergsmaal` og `testforslag`. Prompt og validator er den kørbare kontrakt; denne fil er den læsbare udgave.
