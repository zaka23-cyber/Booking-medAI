"""Giv de fire workflows en læsbar forklaring uden at fjerne deres kontrolpunkter."""
import uuid


def note(workflow, title, text, position, width, height, color=7):
    workflow['nodes'].append({
        'id': str(uuid.uuid5(uuid.NAMESPACE_URL, workflow['id'] + title)),
        'name': title, 'type': 'n8n-nodes-base.stickyNote', 'typeVersion': 1,
        'parameters': {'content': '## ' + title + '\n' + text, 'width': width, 'height': height, 'color': color},
        'position': list(position),
    })


def place(workflow, names, y, start=0, gap=215):
    positions = {name: [start + index * gap, y] for index, name in enumerate(names)}
    for node in workflow['nodes']:
        if node['name'] in positions:
            node['position'] = positions[node['name']]


def explain(workflow, phase):
    names = {
        'refine': 'Vagtplan · A – Gør idéen klar',
        'start': 'Vagtplan · B – Start kodeagenten',
        'result': 'Vagtplan · C – Hent agentens resultat',
        'pr': 'Vagtplan · D – Følg pull requesten',
    }
    workflow['name'] = names[phase]
    if phase == 'refine':
        # Den publicerede skriveversion behøver ikke tre valg om forhåndsvisning.
        # Forhåndsvisning bevares, når generatoren køres uden --write-to-github.
        config = next(n for n in workflow['nodes'] if n['name'] == 'Konfiguration')
        writing = next(v['value'] for v in config['parameters']['assignments']['assignments'] if v['name'] == 'write_to_github')
        if writing:
            bypass = {'Skriv før AI?': 'Kontroller før start', 'Skriv til GitHub?': 'Læs opgaven igen',
                      'Reparer kun i skrivemodus?': 'Læs opgaven igen'}
            removed = {*bypass, 'Forhåndsvisning', 'Eksisterende forslag', 'Sådan bruges workflowet'}
            workflow['nodes'] = [n for n in workflow['nodes'] if n['name'] not in removed]
            workflow['connections'] = {name: ports for name, ports in workflow['connections'].items() if name not in removed}
            for ports in workflow['connections'].values():
                for outputs in ports.values():
                    for edges in outputs:
                        for edge in edges:
                            edge['node'] = bypass.get(edge['node'], edge['node'])
            place(workflow, ['Start manuelt'], 70, -250)
            place(workflow, ['Hvert andet minut'], 245, -250)
            place(workflow, ['Konfiguration','Læs åbne issues','Udvælg kandidater','Læs kommentarer','Vælg én opgave','Skal AI køre?'], 70)
            place(workflow, ['Kontroller før start','Kontroller overtagelse','Sæt Refining','Forbered AI-input','AI præciserer opgaven','Valider AI-forslag'], 620)
            # AI-noden er bredere end de almindelige noder.
            place(workflow, ['Valider AI-forslag'], 620, 1290)
            place(workflow, ['Claude Sonnet 4.6'], 820, 860)
            place(workflow, ['Læs opgaven igen','Kontroller opgaven','Ny kommentar?','Skriv AI-forslag','Læs før statusskift','Bevar brugerens valg','Sæt Ready for approval','Afsluttet'], 1160)
            note(workflow, '1. Find en idé', 'Hvert andet minut læses GitHub. Kun ejerens opgaver vælges. Samme input giver ikke et nyt AI-kald.', (-330,-140), 1990, 470)
            note(workflow, '2. Lav et AI-forslag', 'Opgaven sættes i Refining. Claude udfylder skabelonen. Svarets format kontrolleres; AI godkender aldrig opgaven.', (-330,410), 1990, 550, 5)
            note(workflow, '3. Aflever til brugeren', 'Forslaget skrives som kommentar. Ready for approval betyder, at brugeren skal tage stilling. De ekstra læsninger beskytter brugerens statusvalg.', (-330,970), 1990, 420)
        else:
            note(workflow, 'Kun forhåndsvisning', 'Denne generatorvariant viser et forslag uden at skrive til GitHub. Den er ikke den publicerede skriveversion.', (700,-440), 850, 240)
    elif phase == 'start':
        note(workflow, '1. Find en godkendt opgave', 'Læs køen og vælg kun ejerens Approved-opgave. En Building-opgave spærrer nye starter.', (180,-300), 460, 270)
        note(workflow, '2. Reserver plads', 'Runneren reserveres før statusskift. Er den optaget, slutter kørslen her.', (640,-300), 460, 270)
        note(workflow, '3. Start arbejdet', 'Godkendelsen genlæses, Building sættes, og runneren startes. HTTP-kaldet venter ikke på, at Codex bliver færdig.', (1100,-300), 930, 270, 5)
    elif phase == 'result':
        note(workflow, '1. Hent et resultat', 'Hvert minut spørges runneren. Ingen færdige jobs betyder ingen ændring på GitHub.', (180,-380), 880, 270)
        note(workflow, '2. Brug resultatets status', 'done → PR og Your QA\n\nquestion → kommentar og Waiting for you\n\nstuck → forklaring og Stuck', (1080,-380), 1060, 270, 5)
        note(workflow, '3. Afslut sikkert', 'Læs brugerens status igen. Bevar brugerens beslutning. Kvitter derefter jobbet, så køen bliver fri. Ingen automatisk merge.', (2160,-380), 1080, 270)
        note(workflow, '4. Et svar genstarter en ventende opgave', 'Kun et nyt svar fra ejeren efter agentens spørgsmål genkøer den allerede godkendte opgave. En ny specifikation kræver stadig brugerens godkendelse.', (180,360), 1660, 430)
    elif phase == 'pr':
        note(workflow, '1. Find PR og opgave', "Læs PR'er og issues fra dette repo. Branch-navnet issue-N kobler dem sammen.", (180,-300), 470, 270)
        note(workflow, '2. Find den rigtige status', 'En åben PR kan give Your QA. En merged PR eller et lukket issue giver Done.', (680,-300), 470, 270, 5)
        note(workflow, '3. Opdater kun ved behov', 'Opgaven genlæses, og andre labels bevares. Denne del følger dine beslutninger; den godkender og merger ikke.', (1180,-300), 650, 270)
    return workflow
