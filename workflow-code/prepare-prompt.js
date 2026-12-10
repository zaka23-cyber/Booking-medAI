const task = $('Vælg én opgave').first().json;
return [{ json: {
  ...task,
  task_context: JSON.stringify({
    project_context: {
      facts: [
        'Ét repository: zaka23-cyber/Booking-medAI. Tilstande er labels på issues, ikke kolonner eller et GitHub Project-board.',
        'AI-præcisering bruger Claude Sonnet 4.6 via en eksisterende Anthropic-credential. GitHub-skriveadgang konfigureres separat.',
        'Testcasen er en vagtplanlægger til en lille butik. HTML, CSS og JavaScript-moduler i app/vagtplan, Node indbyggede tests, ingen eksterne pakker eller rigtige medarbejderdata.',
        'Den foreslåede app bruger uger mandag til søndag og vagter samme dag mellem 08:00 og 20:00 i trin på 15 minutter. Godkendte issuebeskrivelser fastlægger omfanget. Ingen løn, juridiske regler, chatbot eller automatisk vagtfordeling.',
        'Specifikationsskabelonens sektioner er formål, ændring, afgrænsning, afhængigheder, acceptkriterier, åbne spørgsmål og testforslag.',
        'AI-svaret er JSON internt; workflowet validerer det og formaterer det som en læsbar Markdown-kommentar på GitHub.',
        'AI-kommentarer markeres med et fast præfiks og en inputnøgle. De udløser ikke selv ny præcisering. Nye brugerkommentarer kan udløse den.',
        'Kun brugeren godkender nye specifikationer. Ingen automatisk Approved eller merge. Højst én opgave behandles pr. workflowkørsel.',
      ],
      note: 'Dette er projektets faste valg, ikke dokumentation for at alle funktioner er færdige eller afprøvet. Stil ikke spørgsmål om disse allerede besluttede valg.',
    },
    issue_number: task.issue.number,
    task: task.input,
  }),
} }];
