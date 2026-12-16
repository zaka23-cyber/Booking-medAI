# Booking-medAI: en softwarefabrik med vagtplanlægger

Mit eksamensprojekt er en softwarefabrik, der kan tage en GitHub-opgave, præcisere den med AI og få Codex til at bygge et forslag til ændringer. Testcasen er en vagtplanlægger til en lille butik.

**Status:** De fem første appopgaver er afprøvet af brugeren og merged med konkrete godkendelser. Resultaterne findes i [PR 9](https://github.com/zaka23-cyber/Booking-medAI/pull/9), [PR 12](https://github.com/zaka23-cyber/Booking-medAI/pull/12), [PR 13](https://github.com/zaka23-cyber/Booking-medAI/pull/13), [PR 14](https://github.com/zaka23-cyber/Booking-medAI/pull/14) og [PR 15](https://github.com/zaka23-cyber/Booking-medAI/pull/15). Fabrikken afleverede den sjette appopgave om kopiering af uge og CSV i [PR 16](https://github.com/zaka23-cyber/Booking-medAI/pull/16). Brugerens afprøvning og godkendelse af PR 16 afventer.

## Hvad appen skal kunne

1. Vise medarbejdere og en uge fra mandag til søndag.
2. Oprette og ændre vagter og forhindre overlap for samme medarbejder.
3. Tage hensyn til utilgængelighed og en valgt ugentlig timegrænse.
4. Vise, hvor butikken mangler bemanding.
5. Gemme og hente planen lokalt med kontrol af data.
6. Kopiere en uge og eksportere planen som CSV.

De seks konkrete opgaver er godkendt af brugeren. Der er ikke godkendt en AI-vagtfordeler, lønberegning, rigtige medarbejderdata eller en forbindelse til en virksomhed.

## Fabrikken

- GitHub samler opgaver, kommentarer, labels og PR'er i dette ene repo.
- n8n præciserer, starter og følger arbejdet på en tidsplan.
- En lokal Python-runner starter Codex i en isoleret Docker-container.
- Runneren tester selv resultatet, før der afleveres en PR.
- Brugeren gennemgår koden og prøver resultatet før merge.

[Forstå hele systemet](docs/forstaa-systemet.md) · [Kravtjek](docs/kravtjek.md) · [Workflows forklaret enkelt](docs/workflows-forklaret.md) · [Arkitektur](docs/arkitektur.md) · [Opsætning](docs/opsaetning.md) · [Specifikationsskabelon](templates/specifikation.md) · [Prompt](prompts/refinement.md) · [Kodegenbrug og logbog](docs/logbog.md)

## Lokale kontroller

```sh
python3 -m unittest discover -s runner -p 'test_*.py'
node scripts/verify_refinement.mjs
node scripts/verify_start.mjs
node scripts/verify_pr_status.mjs
node scripts/verify_http_workflows.mjs
```

På en branch med appen køres dens tests med `node --test app/vagtplan/*.test.mjs`. Se [første faktiske kørsel](docs/evidence/01-medarbejdere-uge.json) for runnerens testresultat og den efterfølgende browserprøve. Grønne tests erstatter ikke brugerens gennemgang.

## Eksamensgrundlag

[Opgavebeskrivelsen](https://vogelsang.github.io/AI-Agenter-E2026-public/projects/factory-project.html) tillader egen testcase. Der skal dokumenteres mindst fem rigtige opgaver, og den studerende skal kunne forklare fabrikkens valg og vise sin egen kontrol. En rapport med billeder findes i Google Docs og Word. Den er stadig en arbejdsversion, som opdateres med faktiske kørsler og brugerens gennemgang før aflevering.
