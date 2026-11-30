/**
 * Every authored word in the demo, in European Portuguese. Keeping the script in one module makes
 * the tone easy to revise and keeps gameplay code free of long strings.
 */

export const TITLE = 'GHOST STATION'
export const SUBTITLE = 'DEMONSTRAÇÃO'

export const INTRO_LINES = [
  'Turno da noite. Plataforma 9. 03:00.',
  'A cabina range, para, e não volta a responder.',
]

export const ELEVATOR_PROMPT = 'Sair do elevador'

export const BLACKOUT_LINES = [
  'A luz morre toda ao mesmo tempo.',
  'Não é o gerador. O gerador ainda respira.',
]

export const LUCAS_INTRO = [
  'Não devias estar aqui a esta hora. Eu também não devia.',
  'A câmara quatro está a gravar uma sala que já não existe.',
  'Se ouvires passos no teto, não olhes. Se ouvires a tua voz num armário, não abras.',
]

export const LUCAS_HINT = [
  'Ela vê a lanterna antes de te ver a ti. Apaga-a quando estiveres perto.',
  'Correr faz barulho. Andar não. Guarda o Shift para quando for mesmo preciso.',
  'Os três geradores não têm ordem. Depois, atravessa a Sala de Espera e sai pelo sudoeste.',
  'A Passageira do pátio tem radinhos a mais. Vai falar com ela.',
]

export const LUCAS_RADIO = [
  'Dá-me isso. Deixa-me ver se o canal dela ainda responde.',
  'Se precisares, chama-me. Digo-te onde ela está — mas falar no rádio também faz ruído.',
]

export const LUCAS_NPC3 = [
  'A Sala dos Sistemas não é necessária para abrir a saída.',
  'Se quiseres, podes explorar as consolas depois de ligar os três geradores.',
]

export const PASSAGEIRA_INTRO = [
  'Senta-te. Ou não. Não faz diferença nenhuma.',
  'Estou aqui desde o turno da noite passado. E do anterior.',
]

export const PASSAGEIRA_RADIOS = [
  'Leva três radinhos. Um para ti, um para o Lucas, e um para o homem do interfone e som.',
  'Se ele ainda estiver vivo, claro. O posto de som fica na ala leste.',
  'Quando eu disser, faço barulho no vagão. Ela vai atrás do barulho. Tu vais para o outro lado.',
]

export const PASSAGEIRA_HINT = [
  'Ela aprende. Três vezes pelo mesmo caminho e já sabe onde te vai apanhar.',
  'Muda de rota. Chega antes. Não apareças. Ela detesta estar errada.',
]

export const ECO_REVEAL = [
  'Alguma coisa atravessa o corredor sem tocar no chão.',
  'E para. E olha para ti.',
]

export const ECO_CHASE_LINE = 'CORRE.'

export const ENDING_MONSTER = 'Nós veremos em breve.'

export const ENDING_LINES = [
  'A porta de saída está aberta. A luz vem de fora e não devia ser tão branca.',
  'Atrás de ti, o portão fecha-se. Do outro lado, algo bate uma vez.',
]

export const DEMO_THANKS = 'Obrigado por ver a nossa Demonstração'

export const DEMO_NOTE = 'Esta é apenas uma demonstração. Os Finais 1 e 3 não estão incluídos.'

export const CREDITS: Array<{ role: string; name: string }> = [
  { role: 'CONCEITO E DIREÇÃO', name: 'Ghost Station' },
  { role: 'PROGRAMAÇÃO', name: 'Manus · Three.js' },
  { role: 'DESENHO DE NÍVEL', name: 'Plataforma 9' },
  { role: 'SOM E VOZ', name: 'Síntese Web Audio' },
  { role: 'CRIATURAS', name: 'A Eco · Observadora · Criatura dos Armários' },
  { role: 'ELENCO', name: 'Lucas · Passageira · Interfone e Som' },
  { role: 'TIPOGRAFIA', name: 'ManusCC0 (CC0 1.0)' },
  { role: 'MOTOR', name: 'three.js (MIT)' },
]

export const CONTROLS: Array<{ keys: string; action: string }> = [
  { keys: 'W A S D / SETAS', action: 'Andar' },
  { keys: 'RATO', action: 'Olhar (clica para capturar o rato; sem captura, arrasta com o botão esquerdo)' },
  { keys: 'SHIFT (SEGURAR)', action: 'Correr (mais rápido, mas faz mais ruído)' },
  { keys: 'Q (SEGURAR)', action: 'Agachar (câmara mais baixa, menos velocidade e ruído)' },
  { keys: 'E (APERTAR / SEGURAR)', action: 'Interação universal: apanhar, abrir, usar e resolver' },
  { keys: 'L (ALTERNAR)', action: 'Ligar / desligar a lanterna' },
  { keys: 'R (ALTERNAR)', action: 'Ligar / desligar o rádio' },
  { keys: '1 – 5', action: 'Selecionar slot do inventário / equipar item' },
  { keys: 'ESC', action: 'Pausar e abrir o menu' },
]

export const RADIO_CHANNELS = [
  { id: 'lucas', name: 'Lucas · Segurança', command: 'Localiza a Eco.' },
  { id: 'passageira', name: 'Passageira · Vagões', command: 'Faz barulho no vagão.' },
  { id: 'interfone', name: 'Interfone e Som · Sala trancada', command: 'Chamar o posto.' },
]

export const RADIO_REPLIES: Record<string, string[]> = {
  lucas: ['Ela está perto de ti. Não corras.', 'Está no corredor norte. Vai por baixo.', 'Perdi-a. Ou ela perdeu-me a mim.'],
  passageira: ['Já está. Fiz barulho no vagão. Vai.', 'Bateste no vagão? Ainda estou a ouvir.', 'Ela foi. Por agora.'],
  interfone: ['...', 'Sem sinal. A sala continua trancada.', 'Só estática.'],
}

export const VERIFY_LABELS = { name: 'Nome', who: 'Quem é', saw: 'Viu algo' }

export const OBJECTIVE_TOASTS: Record<string, string> = {
  'arrival.exit': 'Missão concluída: A CHEGADA',
  'shift.terminal': 'Missão concluída: O TURNO DA NOITE',
  'blackout.lights': 'Iluminação de emergência restaurada',
  'blackout.vent': 'Ventilação rebobinada',
  'blackout.report': 'Missão concluída: APAGÃO',
  'eco.discover': 'Missão concluída: ALGO ESTÁ AQUI',
  genA: 'Gerador da Sala de Som ligado · 1/3',
  genB: 'Gerador do Pátio ligado · 2/3',
  genC: 'Gerador da Sala de Espera ligado · 3/3',
  'systems.key': 'Chave da Sala dos Sistemas obtida',
  'systems.door': 'Sala dos Sistemas aberta',
  'systems.con1': 'Energia distribuída: segurança',
  'systems.con2': 'Energia distribuída: portas',
  'systems.con3': 'Energia distribuída: iluminação e ventilação',
  'escape.run': 'Chegaste à Sala de Espera',
  'escape.doors': 'Saída sudoeste aberta',
  'radio.lucas': 'Radinho entregue ao Lucas',
  'radio.interfone': 'Interfone contactado',
}

export const DEATH_LINES: Record<string, { title: string; text: string }> = {
  eco: { title: 'ELA ENCONTROU-TE', text: 'Voltas ao início sem os itens que carregavas. As missões concluídas ficam.' },
  oxygen: { title: 'ASFIXIA', text: 'O oxigénio acabou. Voltas ao início sem os itens. A ventilação continua à tua espera.' },
  wardrobe: { title: 'ABRISTE O ARMÁRIO ERRADO', text: 'Ela não estava à espera. Estava. Voltas ao início sem os itens.' },
  chase: { title: 'NÃO CHEGASTE À SAÍDA', text: 'Ela apanhou-te no corredor. As missões concluídas ficam.' },
}

export const NOTE_UI = { close: 'Fechar', read: 'Ler' }

export const HUD_LABELS = {
  mission: 'MISSÃO ATUAL',
  oxygen: 'OXIGÉNIO',
  ventilation: 'VENTILAÇÃO',
  noise: 'RUÍDO',
  mic: 'MICROFONE',
  hidden: 'ESCONDIDO',
  watched: 'ESTÁS A SER OBSERVADO',
  objective: 'OBJETIVO',
  optional: 'OPCIONAL',
  inventory: 'INVENTÁRIO',
  exit: 'SAÍDA',
  ecoNear: 'A ECO ESTÁ PERTO',
  clock: 'HORA',
  demo: 'DEMO',
}
