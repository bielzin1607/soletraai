// ============================================================
// WORDS       → sem acento (para comparação com o que o usuário digita)
// WORDS_DISPLAY → com acento (para exibir no feedback após resposta)
// Os arrays DEVEM ser paralelos (mesmo índice = mesma palavra)
// ============================================================

export const WORDS = {
  // ──────────────────────────────────────────────────────────
  // FÁCIL — 180 palavras (60 originais + 120 novas)
  // Palavras comuns do cotidiano, 3–7 letras
  // ──────────────────────────────────────────────────────────
  facil: [
    // — originais —
    'casa', 'gato', 'mesa', 'bola', 'pato', 'sapo', 'faca', 'dedo', 'sol', 'lua',
    'mar', 'rio', 'pao', 'avo', 'cama', 'livro', 'agua', 'fogo', 'vento', 'flor',
    'pele', 'olho', 'boca', 'orelha', 'peixe', 'zebra', 'tigre', 'urso', 'lobo', 'rato',
    'porco', 'sino', 'lago', 'neve', 'nuvem', 'chuva', 'medo', 'amor', 'ilha', 'praia',
    'porta', 'janela', 'carro', 'trem', 'barco', 'aviao', 'sapato', 'lapis', 'papel', 'caneta',
    'escola', 'cadeira', 'relogio', 'espelho', 'tapete', 'toalha', 'colher', 'garfo', 'prato', 'copo',
    // — animais novos —
    'ave', 'cobra', 'ganso', 'corvo', 'pombo', 'lebre', 'burro', 'cabra', 'cisne', 'puma',
    'tatu', 'anta', 'arara', 'tucano', 'mico', 'coruja', 'jabuti', 'ema', 'capim', 'bisao',
    // — comida e bebida —
    'uva', 'noz', 'mel', 'ovo', 'sal', 'cafe', 'bolo', 'torta', 'sopa', 'leite',
    'suco', 'manga', 'coco', 'pera', 'figo', 'limao', 'milho', 'arroz', 'feijao', 'maça',
    // — corpo humano —
    'nariz', 'dente', 'joelho', 'ombro', 'punho', 'unha', 'rosto', 'testa', 'queixo', 'tornozelo',
    // — casa e objetos —
    'sofa', 'vela', 'lata', 'fita', 'fio', 'balde', 'escova', 'cofre', 'quadro', 'luva',
    'mala', 'bolsa', 'chave', 'forno', 'gaveta', 'moldura', 'concha', 'cesta',
    // — cores —
    'azul', 'preto', 'branco', 'verde', 'roxo', 'rosa', 'cinza', 'bege',
    // — natureza —
    'rocha', 'onda', 'gota', 'lama', 'duna', 'folha', 'pedra', 'campo', 'vale', 'mato',
    'barro', 'areia', 'raio', 'geada', 'gruta',
    // — abstrato / cotidiano —
    'paz', 'dor', 'voz', 'luz', 'lei', 'hora', 'jogo', 'nota', 'obra', 'peso',
    'arte', 'bem', 'mal', 'rota', 'rede', 'tenda', 'lona', 'cabo', 'polo', 'ruido',
    // — vestuário —
    'cinto', 'farol', 'moto', 'mapa', 'alvo', 'arma', 'bomba', 'musgo', 'palco', 'pluma',
    'tribo', 'turma', 'beco', 'molde', 'curva', 'jaula', 'lenco', 'farda', 'coroa', 'dado',
    // — novas (100) —
    'asa', 'pe', 'mao', 'rei', 'fe', 'ceu', 'chao', 'pai', 'mae', 'filho',
    'neto', 'tio', 'braco', 'perna', 'barba', 'bigode', 'sonho', 'riso', 'grito', 'passo',
    'sinal', 'plano', 'lista', 'conta', 'pote', 'caixa', 'banco', 'tronco', 'ramo', 'raiz',
    'semente', 'fruto', 'casca', 'galho', 'ferro', 'cobre', 'prata', 'ouro', 'vidro', 'couro',
    'faixa', 'arco', 'tijolo', 'parede', 'teto', 'degrau', 'trilha', 'ponte', 'muro', 'cerca',
    'poco', 'fonte', 'brejo', 'selva', 'mata', 'bosque', 'sertao', 'ninho', 'teia', 'escama',
    'garra', 'chifre', 'rabo', 'pelo', 'pena', 'larva', 'vaca', 'ovelha', 'touro', 'bezerro',
    'potro', 'coelho', 'patinho', 'grilo', 'mosca', 'vespa', 'abelha', 'prego', 'martelo', 'tesoura',
    'pincel', 'vassoura', 'regador', 'lampada', 'tomada', 'pilha', 'flauta', 'tambor', 'violao', 'rabeca',
    'berco', 'frango', 'camarao', 'lagosta', 'marisco', 'polvo', 'lula', 'canudo', 'espeto', 'foice',
    // — novas (+100) —
    'dia', 'noite', 'tarde', 'manha', 'semana', 'mes', 'ano', 'tempo', 'nome', 'amigo',
    'vizinho', 'povo', 'gente', 'festa', 'danca', 'canto', 'verso', 'conto', 'fada', 'bruxa',
    'anjo', 'monstro', 'heroi', 'rainha', 'principe', 'castelo', 'torre', 'espada', 'escudo', 'lanca',
    'flecha', 'tesouro', 'moeda', 'joia', 'anel', 'colar', 'brinco', 'pulseira', 'relva', 'horta',
    'pomar', 'roseira', 'cravo', 'lirio', 'tulipa', 'girassol', 'cacto', 'samambaia', 'trevo', 'junco',
    'broto', 'seiva', 'polen', 'nectar', 'orvalho', 'neblina', 'granizo', 'trovao', 'relampago', 'brisa',
    'furacao', 'tufao', 'maremoto', 'terremoto', 'enchente', 'seca', 'clima', 'estacao', 'outono', 'verao',
    'frio', 'calor', 'quente', 'morno', 'gelo', 'fumaca', 'brasa', 'chama', 'tocha', 'lampiao',
    'abajur', 'cortina', 'lencol', 'travesseiro', 'manta', 'cobertor', 'almofada', 'cortica', 'estante', 'armario',
    'comoda', 'bau', 'cesto', 'jarra', 'tigela', 'frigideira', 'bule', 'xicara', 'caneca', 'bandeja',
  ],

  // ──────────────────────────────────────────────────────────
  // MÉDIO — 180 palavras (60 originais + 120 novas)
  // Vocabulário intermediário, 6–10 letras
  // ──────────────────────────────────────────────────────────
  medio: [
    // — originais —
    'jardim', 'arvore', 'familia', 'crianca', 'caminho', 'beleza', 'cabelo', 'cabeca', 'coracao', 'estrela',
    'cachorro', 'cozinha', 'barulho', 'alegria', 'palavra', 'guitarra', 'borracha', 'abacaxi', 'banana', 'laranja',
    'cenoura', 'batata', 'tomate', 'feijao', 'farinha', 'acucar', 'manteiga', 'queijo', 'alface', 'arroz',
    'borboleta', 'tartaruga', 'elefante', 'girafa', 'macaco', 'pinguim', 'papagaio', 'golfinho', 'cavalo', 'baleia',
    'montanha', 'floresta', 'oceano', 'deserto', 'vulcao', 'tempestade', 'horizonte', 'hospital', 'farmacia', 'mercado',
    'padaria', 'restaurante', 'sorvete', 'chocolate', 'brigadeiro', 'caipirinha', 'cafezinho', 'churrasco', 'farofa', 'coxinha',
    // — lugares e serviços —
    'aeroporto', 'avenida', 'catedral', 'garagem', 'oficina', 'pousada', 'prefeitura', 'calcada', 'escadaria', 'armazem',
    // — animais —
    'formiga', 'galinha', 'guerreiro', 'mangueira', 'morango', 'motorista', 'pardal', 'peixaria', 'pescador', 'polvinho',
    // — comida brasileira —
    'feijoada', 'picanha', 'pastelao', 'laranjada', 'merenda', 'cerveja', 'garrafa', 'chaleira', 'geladeira', 'panela',
    // — sociedade e valores —
    'amizade', 'confianca', 'coragem', 'cultura', 'educacao', 'emocao', 'emprego', 'energia', 'fortuna', 'historia',
    'humildade', 'infancia', 'inverno', 'jornada', 'justica', 'leitura', 'liberdade', 'licenca', 'melodia', 'memoria',
    // — esporte e lazer —
    'atletismo', 'bicicleta', 'capoeira', 'carnaval', 'ciclismo', 'futebol', 'aventura', 'bandeira', 'cruzeiro', 'gigante',
    // — profissões e trabalho —
    'barbeiro', 'bombeiro', 'ferreiro', 'costureira', 'padeiro', 'policial',
    // — substantivos gerais —
    'acidente', 'agenda', 'ambiente', 'atitude', 'caminhao', 'centavos', 'cintura', 'clareza', 'colmeia', 'conjunto',
    'conselho', 'contrato', 'criatura', 'curiosidade', 'discurso', 'diversao', 'dominio', 'esforco', 'espirito', 'estrada',
    'fazenda', 'governo', 'gravata', 'heranca', 'imposto', 'jantar', 'milagre', 'mineiro', 'mistura', 'musica',
    'natureza', 'novidade', 'parceria', 'passagem', 'pensamento', 'perfeito', 'planilha', 'pratica', 'protecao', 'receita',
    'reflexao', 'remedio', 'saudade', 'segredo', 'sensacao', 'silencio', 'sorriso', 'surpresa', 'trabalho', 'viagem',
    // — novas (100) —
    'abrigo', 'acervo', 'acesso', 'acordo', 'afeto', 'algodao', 'alimento', 'ameixa', 'amendoa', 'amostra',
    'ancora', 'andorinha', 'antena', 'arquivo', 'assunto', 'atalho', 'automovel', 'bagagem', 'bagunca', 'balanco',
    'barbante', 'batismo', 'boletim', 'botequim', 'caatinga', 'caiaque', 'calcario', 'caloria', 'canivete', 'canteiro',
    'cardapio', 'carteira', 'casamento', 'castanha', 'caverna', 'celeiro', 'cerimonia', 'chamine', 'chocalho', 'cidadao',
    'clareira', 'colchao', 'colega', 'colheita', 'comarca', 'companhia', 'concerto', 'congresso', 'costela', 'cotovelo',
    'crepusculo', 'critica', 'culinaria', 'delicia', 'dentista', 'deposito', 'derrame', 'desvio', 'dilema', 'dinheiro',
    'distrito', 'docura', 'dragao', 'egoismo', 'embrulho', 'encontro', 'enfeite', 'engano', 'estaleiro', 'estoque',
    'estrondo', 'exame', 'faxina', 'feriado', 'ferragem', 'figueira', 'folclore', 'freio', 'fronteira', 'galpao',
    'geleia', 'gengibre', 'gerencia', 'gincana', 'grafico', 'gratidao', 'guarana', 'hospede', 'incendio', 'inseto',
    'jangada', 'lanterna', 'leiteiro', 'lendario', 'limoeiro', 'malandro', 'marmelada', 'mascote', 'maxixe', 'mexilhao',
    // — novas (+100) —
    'paisagem', 'ferramenta', 'brinquedo', 'presente', 'embalagem', 'mensagem', 'linguagem', 'vantagem', 'homenagem', 'personagem',
    'percentual', 'orcamento', 'pagamento', 'desconto', 'economia', 'comercio', 'industria', 'fabrica', 'produto', 'servico',
    'cliente', 'vendedor', 'gerente', 'diretor', 'funcionario', 'salario', 'profissao', 'carreira', 'formatura', 'diploma',
    'faculdade', 'professor', 'estudante', 'caderno', 'mochila', 'lousa', 'biblioteca', 'dicionario', 'gramatica', 'redacao',
    'resposta', 'pergunta', 'problema', 'solucao', 'resultado', 'medalha', 'trofeu', 'campeonato', 'torneio', 'partida',
    'jogador', 'torcida', 'estadio', 'ginasio', 'piscina', 'quadra', 'raquete', 'natacao', 'corrida', 'ginastica',
    'boliche', 'xadrez', 'domino', 'baralho', 'fantasia', 'desfile', 'festival', 'teatro', 'cinema', 'plateia',
    'palhaco', 'circo', 'magica', 'orquestra', 'cantora', 'violino', 'trompete', 'saxofone', 'bateria', 'partitura',
    'refrao', 'cantiga', 'acorde', 'tonalidade', 'pintura', 'desenho', 'aquarela', 'retrato', 'galeria', 'exposicao',
    'escultor', 'artista', 'talento', 'inspiracao', 'criacao', 'fabula', 'lenda', 'mitologia', 'heroismo', 'aventureiro',
  ],

  // ──────────────────────────────────────────────────────────
  // DIFÍCIL — 170 palavras (50 originais + 120 novas)
  // Vocabulário avançado, grafia complexa, 8–14 letras
  // ──────────────────────────────────────────────────────────
  dificil: [
    // — originais —
    'responsavel', 'transmissao', 'exercicio', 'silhueta', 'maravilhoso', 'escorpiao', 'cogumelo', 'ambulancia', 'hipopotamo', 'rinoceronte',
    'crocodilo', 'camalao', 'crisantemo', 'bibliotecario', 'contribuicao', 'tecnologia', 'eletricidade', 'democracia', 'constituicao', 'psicologia',
    'astronomia', 'fotografia', 'arquitetura', 'engenharia', 'medicina', 'veterinario', 'microchipe', 'reciclagem', 'biodiversidade', 'sustentabilidade',
    'frequencia', 'consequencia', 'equivalente', 'questionario', 'desequilibrio', 'irregularidade', 'inconveniencia', 'insuficiencia', 'compatibilidade', 'vulnerabilidade',
    'paleontologia', 'nanotecnologia', 'neurociencia', 'criminalistica', 'epidemiologia', 'meteorologia', 'dermatologia', 'hematologia', 'imunologia', 'traumatologia',
    // — ciências e áreas do conhecimento —
    'cardiologia', 'climatologia', 'cosmetologia', 'gerontologia', 'odontologia', 'oftalmologia', 'oncologia', 'ortopedia', 'patologia', 'radiologia',
    // — termos técnicos e abstratos —
    'abundancia', 'adaptacao', 'adolescente', 'aeronautica', 'alcoolismo', 'alinhamento', 'alternativa', 'ambiguidade', 'arbitragem', 'arquipelago',
    'articulacao', 'assassinato', 'assombrado', 'atmosfera', 'atrocidade', 'autarquia', 'avicultura', 'bacharelado', 'beneficencia', 'burocracia',
    'cachoeira', 'calamidade', 'calorifico', 'camaradagem', 'capacitacao', 'capitalismo', 'catastrofe', 'celebridade', 'cemiterio', 'certificacao',
    'coexistencia', 'colaboracao', 'colonizacao', 'comemoracao', 'competencia', 'comportamento', 'concordancia', 'consolidacao', 'contradicao', 'controversia',
    'convivencia', 'corporativo', 'criatividade', 'criminalidade', 'cronograma', 'curiosidade', 'desempenho', 'diagnostico', 'discriminacao', 'documentario',
    'eletronico', 'enciclopedia', 'equilibrio', 'erradicacao', 'estabilidade', 'estereotipo', 'estrategia', 'estruturacao', 'evangelismo', 'expectativa',
    'experiencia', 'faturamento', 'federalismo', 'fenomeno', 'fertilizante', 'financiamento', 'formalidade', 'fotossintese', 'generosidade', 'globalizacao',
    'habilitacao', 'hereditario', 'hierarquia', 'hipocondria', 'identidade', 'iluminacao', 'imperialismo', 'imprudencia', 'influencia', 'intolerancia',
    'investigacao', 'isolamento', 'jurisdicao', 'legislacao', 'legitimidade', 'materialidade', 'obsolescencia', 'organizacional', 'padronizacao', 'patrimonial',
    // — novas (100) —
    'abominavel', 'anarquismo', 'animosidade', 'antagonismo', 'antecipacao', 'antiquario', 'aprendizado', 'artesanato', 'ascensao', 'assinatura',
    'assimilacao', 'associacao', 'autenticidade', 'avalanche', 'barricada', 'beneficiario', 'biotecnologia', 'calafrio', 'capacidade', 'caranguejo',
    'cativeiro', 'ceticismo', 'clausura', 'coletividade', 'colonialismo', 'comunicacao', 'compulsao', 'condenacao', 'consciencia', 'constatacao',
    'contemplacao', 'continuidade', 'convocacao', 'coordenacao', 'cotidiano', 'cruzamento', 'cumplicidade', 'decrepito', 'deliberacao', 'delinquencia',
    'demarcacao', 'denominacao', 'deploravel', 'deposicao', 'derrocada', 'desafiador', 'desaprovacao', 'desfalque', 'desilusao', 'destituicao',
    'determinacao', 'devastacao', 'diligencia', 'dissidencia', 'distribuicao', 'durabilidade', 'ecossistema', 'efetividade', 'elaboracao', 'eloquencia',
    'emancipacao', 'emigracao', 'encarnacao', 'enfermidade', 'equanimidade', 'escravidao', 'espiritismo', 'estagnacao', 'evolucao', 'exaltacao',
    'excentricidade', 'exoneracao', 'expropriacao', 'exuberancia', 'falibilidade', 'fermentacao', 'fidelidade', 'frugalidade', 'fundamentacao', 'humanizacao',
    'hipocrisia', 'igualdade', 'imaginacao', 'implicacao', 'impunidade', 'incerteza', 'inclusao', 'indignacao', 'individualismo', 'inevitabilidade',
    'infidelidade', 'informalidade', 'ingenuidade', 'injustica', 'inovacao', 'inscricao', 'instalacao', 'interlocutor', 'intimidade', 'intoxicacao',
    // — novas (+100) —
    'jurisprudencia', 'legitimacao', 'liberalidade', 'longevidade', 'luminosidade', 'magnetismo', 'magnitude', 'manifestacao', 'manuscrito', 'maquinaria',
    'masculinidade', 'maternidade', 'mecanismo', 'mediocridade', 'mensuravel', 'mercantil', 'metabolismo', 'metodologia', 'migracao', 'militancia',
    'modalidade', 'moderacao', 'modulacao', 'monarquia', 'monopolio', 'moralidade', 'mortalidade', 'motivacao', 'mobilidade', 'nacionalidade',
    'narrativa', 'natalidade', 'negociacao', 'neutralidade', 'nobreza', 'nomenclatura', 'notoriedade', 'obediencia', 'objetividade', 'obrigacao',
    'ocorrencia', 'ocupacao', 'oficializacao', 'operacao', 'opressao', 'originalidade', 'ornamentacao', 'oscilacao', 'paciencia', 'parlamento',
    'participacao', 'passividade', 'penalidade', 'perplexidade', 'perseveranca', 'personalidade', 'perspectiva', 'persuasao', 'pertinencia', 'plausibilidade',
    'pluralidade', 'ponderacao', 'popularidade', 'possibilidade', 'precariedade', 'precipitacao', 'predominancia', 'preferencia', 'preliminar', 'preocupacao',
    'prerrogativa', 'prevalencia', 'privacidade', 'probabilidade', 'procedimento', 'produtividade', 'profundidade', 'prosperidade', 'providencia', 'proximidade',
    'publicidade', 'qualificacao', 'racionalidade', 'radicalismo', 'realidade', 'reciprocidade', 'reconciliacao', 'recuperacao', 'redundancia', 'regularidade',
    'relevancia', 'religiosidade', 'remuneracao', 'renovacao', 'rentabilidade', 'resiliencia', 'resistencia', 'respeitabilidade', 'responsabilizacao', 'reverberacao',
  ],

  // ──────────────────────────────────────────────────────────
  // EXPERT — 160 palavras (40 originais + 120 novas)
  // Palavras longas, raras ou de grafia muito desafiadora
  // ──────────────────────────────────────────────────────────
  expert: [
    // — originais —
    'responsabilidade', 'extraordinario', 'desenvolvimento', 'inconstitucional', 'estabelecimento', 'representatividade', 'internacionalizacao', 'desdobramento', 'incompreensivel', 'impermeabilizacao',
    'interoperabilidade', 'indispensavel', 'supersticao', 'quatrocentos', 'caracteristicas', 'simultaneamente', 'pormenorizado', 'diametralmente', 'especificamente', 'revolucionario',
    'psicoanalitico', 'cardiovascular', 'neurolinguistica', 'epistemologico', 'fenomenologico', 'paleontologico', 'eletromagnetico', 'termodinamico', 'eletroencefalograma', 'descomunal',
    'recalcitrante', 'assintomatico', 'hermeneutico', 'anticonstitucionalmente', 'contraproducente', 'pseudocientifico', 'paradoxalmente', 'indiscutivelmente', 'inquestionavelmente', 'inegavelmente',
    // — substantivos longos —
    'administrativo', 'amadurecimento', 'ambientalismo', 'analfabetismo', 'aperfeicoamento', 'autoconhecimento', 'biodegradavel', 'cardiologista', 'competitividade', 'contemporaneo',
    'cosmopolitismo', 'desigualdade', 'digitalizacao', 'discriminatorio', 'diversificacao', 'empreendedorismo', 'enriquecimento', 'espontaneidade', 'espiritualidade', 'estruturalismo',
    'exclusividade', 'experimentacao', 'expressividade', 'familiarizacao', 'fundamentalismo', 'generalizacao', 'governabilidade', 'hierarquizacao', 'humanitarismo', 'hipoglicemia',
    'identificacao', 'implementacao', 'impossibilidade', 'imprescindivel', 'industrializacao', 'informatizacao', 'intelectualidade', 'intermediacao', 'interpretacao', 'jurisdicional',
    'marginalidade', 'materialismo', 'meritocracia', 'modernizacao', 'multiculturalismo', 'naturalizacao', 'neoliberalismo', 'normalizacao', 'organizacional', 'particularidade',
    'patrimonialismo', 'permeabilidade', 'construtivismo', 'determinismo', 'transitoriedade', 'contemporaneidade', 'desapropriacao', 'hiperventilacao', 'antiinflamatorio', 'descredenciamento',
    // — advérbios e adjetivos complexos —
    'substancialmente', 'fundamentalmente', 'historicamente', 'definitivamente', 'democraticamente', 'necessariamente', 'compulsoriamente', 'proporcionalmente', 'coletivamente', 'individualmente',
    'horizontalmente', 'politicamente', 'economicamente', 'culturalmente', 'tecnologicamente', 'relativamente', 'eficientemente', 'efetivamente', 'corretamente', 'constantemente',
    'frequentemente', 'provavelmente', 'obrigatoriamente', 'voluntariamente', 'permanentemente', 'momentaneamente', 'anteriormente', 'posteriormente', 'respectivamente', 'consecutivamente',
    'consequentemente', 'adicionalmente', 'automaticamente', 'convenientemente', 'essencialmente', 'imediatamente', 'instantaneamente', 'cumulativamente', 'metodicamente', 'continuamente',
    'gradualmente', 'sistematicamente', 'paralelamente', 'independentemente', 'surpreendentemente', 'extraordinariamente', 'precipitadamente', 'meticulosamente', 'inconsequentemente', 'aparentemente',
    // — termos científicos e filosóficos —
    'incompatibilidade', 'irresponsabilidade', 'constitucionalidade', 'transubstanciacao', 'desfragmentacao', 'superdimensionado', 'constrangimento', 'comprometimento', 'desenvolvimentismo', 'descontextualizado',
    'multipolaridade', 'descredibilidade', 'intransigencia', 'multidisciplinar', 'sobredeterminacao', 'hiperinflacao', 'contraordenacao', 'retroalimentacao', 'ultranacionalismo', 'autossuficiencia',
    // — novas (100) —
    'abrangencia', 'acessibilidade', 'agenciamento', 'amalgamacao', 'ambivalencia', 'anticoncepcional', 'antidemocratico', 'antidepressivo', 'antisseptico', 'apaziguamento',
    'aprimoramento', 'artificialidade', 'autodeterminacao', 'autofinanciamento', 'autonomizacao', 'balanceamento', 'bioluminescencia', 'burocratizacao', 'capitalizacao', 'caracterizacao',
    'circularidade', 'classificacao', 'coletivizacao', 'comercializacao', 'comissionamento', 'comunicabilidade', 'conscientizacao', 'contabilizacao', 'contextualizado', 'contrariedade',
    'contratualismo', 'convencionalismo', 'corresponsabilidade', 'credibilidade', 'criminalizacao', 'desburocratizacao', 'descentralizacao', 'desestruturacao', 'desindexacao', 'desmilitarizacao',
    'desmoronamento', 'desregulamentacao', 'diferencialmente', 'discursivamente', 'economicidade', 'eletrodomestico', 'elucidativo', 'empreendimento', 'encaminhamento', 'encarceramento',
    'endividamento', 'entorpecimento', 'equidistante', 'esclarecimento', 'esquematizacao', 'especializacao', 'espontaneamente', 'estereotipizacao', 'estratificacao', 'eventualidade',
    'exacerbacao', 'excepcionalmente', 'exterioridade', 'extravagancia', 'factibilidade', 'fantasiosamente', 'federalizacao', 'financeiramente', 'flexibilizacao', 'fragmentacao',
    'fraternalmente', 'funcionalidade', 'genericamente', 'gerenciamento', 'gratuidade', 'habitualmente', 'hegemonicamente', 'heterogeneidade', 'homogeneidade', 'horizontalidade',
    'hostilidade', 'hipertensao', 'impermeabilidade', 'incomensuravel', 'incongruencia', 'indissociavel', 'inevitavelmente', 'infraestrutura', 'instrumentalizacao', 'intangibilidade',
    'interculturalidade', 'interdependencia', 'legitimamente', 'liberalizacao', 'maximizacao', 'metaforicamente', 'mobilizacao', 'municipalizacao', 'neurodesenvolvimento', 'oligarquizacao',
    // — novas (+100) —
    'otimizacao', 'paralelismo', 'parametrizacao', 'patenteamento', 'perfeccionismo', 'periodicidade', 'permissividade', 'personificacao', 'pluralismo', 'pontualidade',
    'positividade', 'potencializacao', 'pragmatismo', 'predestinacao', 'preponderancia', 'pressurizacao', 'previsibilidade', 'processamento', 'profissionalismo', 'profissionalizacao',
    'programacao', 'progressividade', 'proibicionismo', 'proliferacao', 'pronunciamento', 'proporcionalidade', 'protagonismo', 'provincianismo', 'psicossomatico', 'quantificacao',
    'questionamento', 'racionalizacao', 'radioatividade', 'reabilitacao', 'reaproveitamento', 'reciclabilidade', 'recredenciamento', 'redimensionamento', 'redistribuicao', 'reestruturacao',
    'referenciamento', 'reflorestamento', 'regulamentacao', 'reivindicacao', 'relacionamento', 'remanejamento', 'representacao', 'responsividade', 'ressarcimento', 'ressignificacao',
    'restabelecimento', 'retroatividade', 'reversibilidade', 'revitalizacao', 'rigorosamente', 'secularizacao', 'sedentarismo', 'sensacionalismo', 'sensibilizacao', 'sentimentalismo',
    'sequenciamento', 'simplificacao', 'sincronizacao', 'singularidade', 'sistematizacao', 'sobrecarregamento', 'sociabilidade', 'solidariedade', 'soberania', 'sofisticacao',
    'subdesenvolvimento', 'subjetividade', 'subordinacao', 'superficialidade', 'superlotacao', 'supervalorizacao', 'suplementacao', 'suscetibilidade', 'tangibilidade', 'telecomunicacao',
    'temperamental', 'tendenciosidade', 'territorialidade', 'transcendentalismo', 'transferibilidade', 'transformacao', 'transgressao', 'transparencia', 'transportadora', 'tridimensional',
    'uniformizacao', 'universalidade', 'vagarosamente', 'validacao', 'variabilidade', 'verossimilhanca', 'versatilidade', 'viabilizacao', 'vulnerabilizacao', 'zelosamente',
  ],
};

// ============================================================
// WORDS_DISPLAY — versões acentuadas (para feedback ao usuário)
// DEVE ter exatamente o mesmo número de entradas que WORDS
// ============================================================
export const WORDS_DISPLAY = {
  facil: [
    // — originais —
    'casa', 'gato', 'mesa', 'bola', 'pato', 'sapo', 'faca', 'dedo', 'sol', 'lua',
    'mar', 'rio', 'pão', 'avó', 'cama', 'livro', 'água', 'fogo', 'vento', 'flor',
    'pele', 'olho', 'boca', 'orelha', 'peixe', 'zebra', 'tigre', 'urso', 'lobo', 'rato',
    'porco', 'sino', 'lago', 'neve', 'nuvem', 'chuva', 'medo', 'amor', 'ilha', 'praia',
    'porta', 'janela', 'carro', 'trem', 'barco', 'avião', 'sapato', 'lápis', 'papel', 'caneta',
    'escola', 'cadeira', 'relógio', 'espelho', 'tapete', 'toalha', 'colher', 'garfo', 'prato', 'copo',
    // — animais novos —
    'ave', 'cobra', 'ganso', 'corvo', 'pombo', 'lebre', 'burro', 'cabra', 'cisne', 'puma',
    'tatu', 'anta', 'arara', 'tucano', 'mico', 'coruja', 'jabuti', 'ema', 'capim', 'bisão',
    // — comida e bebida —
    'uva', 'noz', 'mel', 'ovo', 'sal', 'café', 'bolo', 'torta', 'sopa', 'leite',
    'suco', 'manga', 'coco', 'pêra', 'figo', 'limão', 'milho', 'arroz', 'feijão', 'maçã',
    // — corpo humano —
    'nariz', 'dente', 'joelho', 'ombro', 'punho', 'unha', 'rosto', 'testa', 'queixo', 'tornozelo',
    // — casa e objetos —
    'sofá', 'vela', 'lata', 'fita', 'fio', 'balde', 'escova', 'cofre', 'quadro', 'luva',
    'mala', 'bolsa', 'chave', 'forno', 'gaveta', 'moldura', 'concha', 'cesta',
    // — cores —
    'azul', 'preto', 'branco', 'verde', 'roxo', 'rosa', 'cinza', 'bege',
    // — natureza —
    'rocha', 'onda', 'gota', 'lama', 'duna', 'folha', 'pedra', 'campo', 'vale', 'mato',
    'barro', 'areia', 'raio', 'geada', 'gruta',
    // — abstrato / cotidiano —
    'paz', 'dor', 'voz', 'luz', 'lei', 'hora', 'jogo', 'nota', 'obra', 'peso',
    'arte', 'bem', 'mal', 'rota', 'rede', 'tenda', 'lona', 'cabo', 'polo', 'ruído',
    // — vestuário —
    'cinto', 'farol', 'moto', 'mapa', 'alvo', 'arma', 'bomba', 'musgo', 'palco', 'pluma',
    'tribo', 'turma', 'beco', 'molde', 'curva', 'jaula', 'lenço', 'farda', 'coroa', 'dado',
    // — novas (100) —
    'asa', 'pé', 'mão', 'rei', 'fé', 'céu', 'chão', 'pai', 'mãe', 'filho',
    'neto', 'tio', 'braço', 'perna', 'barba', 'bigode', 'sonho', 'riso', 'grito', 'passo',
    'sinal', 'plano', 'lista', 'conta', 'pote', 'caixa', 'banco', 'tronco', 'ramo', 'raiz',
    'semente', 'fruto', 'casca', 'galho', 'ferro', 'cobre', 'prata', 'ouro', 'vidro', 'couro',
    'faixa', 'arco', 'tijolo', 'parede', 'teto', 'degrau', 'trilha', 'ponte', 'muro', 'cerca',
    'poço', 'fonte', 'brejo', 'selva', 'mata', 'bosque', 'sertão', 'ninho', 'teia', 'escama',
    'garra', 'chifre', 'rabo', 'pelo', 'pena', 'larva', 'vaca', 'ovelha', 'touro', 'bezerro',
    'potro', 'coelho', 'patinho', 'grilo', 'mosca', 'vespa', 'abelha', 'prego', 'martelo', 'tesoura',
    'pincel', 'vassoura', 'regador', 'lâmpada', 'tomada', 'pilha', 'flauta', 'tambor', 'violão', 'rabeca',
    'berço', 'frango', 'camarão', 'lagosta', 'marisco', 'polvo', 'lula', 'canudo', 'espeto', 'foice',
    // — novas (+100) —
    'dia', 'noite', 'tarde', 'manhã', 'semana', 'mês', 'ano', 'tempo', 'nome', 'amigo',
    'vizinho', 'povo', 'gente', 'festa', 'dança', 'canto', 'verso', 'conto', 'fada', 'bruxa',
    'anjo', 'monstro', 'herói', 'rainha', 'príncipe', 'castelo', 'torre', 'espada', 'escudo', 'lança',
    'flecha', 'tesouro', 'moeda', 'joia', 'anel', 'colar', 'brinco', 'pulseira', 'relva', 'horta',
    'pomar', 'roseira', 'cravo', 'lírio', 'tulipa', 'girassol', 'cacto', 'samambaia', 'trevo', 'junco',
    'broto', 'seiva', 'pólen', 'néctar', 'orvalho', 'neblina', 'granizo', 'trovão', 'relâmpago', 'brisa',
    'furacão', 'tufão', 'maremoto', 'terremoto', 'enchente', 'seca', 'clima', 'estação', 'outono', 'verão',
    'frio', 'calor', 'quente', 'morno', 'gelo', 'fumaça', 'brasa', 'chama', 'tocha', 'lampião',
    'abajur', 'cortina', 'lençol', 'travesseiro', 'manta', 'cobertor', 'almofada', 'cortiça', 'estante', 'armário',
    'cômoda', 'baú', 'cesto', 'jarra', 'tigela', 'frigideira', 'bule', 'xícara', 'caneca', 'bandeja',
  ],
  medio: [
    // — originais —
    'jardim', 'árvore', 'família', 'criança', 'caminho', 'beleza', 'cabelo', 'cabeça', 'coração', 'estrela',
    'cachorro', 'cozinha', 'barulho', 'alegria', 'palavra', 'guitarra', 'borracha', 'abacaxi', 'banana', 'laranja',
    'cenoura', 'batata', 'tomate', 'feijão', 'farinha', 'açúcar', 'manteiga', 'queijo', 'alface', 'arroz',
    'borboleta', 'tartaruga', 'elefante', 'girafa', 'macaco', 'pinguim', 'papagaio', 'golfinho', 'cavalo', 'baleia',
    'montanha', 'floresta', 'oceano', 'deserto', 'vulcão', 'tempestade', 'horizonte', 'hospital', 'farmácia', 'mercado',
    'padaria', 'restaurante', 'sorvete', 'chocolate', 'brigadeiro', 'caipirinha', 'cafezinho', 'churrasco', 'farofa', 'coxinha',
    // — lugares e serviços —
    'aeroporto', 'avenida', 'catedral', 'garagem', 'oficina', 'pousada', 'prefeitura', 'calçada', 'escadaria', 'armazém',
    // — animais —
    'formiga', 'galinha', 'guerreiro', 'mangueira', 'morango', 'motorista', 'pardal', 'peixaria', 'pescador', 'polvinho',
    // — comida brasileira —
    'feijoada', 'picanha', 'pastelão', 'laranjada', 'merenda', 'cerveja', 'garrafa', 'chaleira', 'geladeira', 'panela',
    // — sociedade e valores —
    'amizade', 'confiança', 'coragem', 'cultura', 'educação', 'emoção', 'emprego', 'energia', 'fortuna', 'história',
    'humildade', 'infância', 'inverno', 'jornada', 'justiça', 'leitura', 'liberdade', 'licença', 'melodia', 'memória',
    // — esporte e lazer —
    'atletismo', 'bicicleta', 'capoeira', 'carnaval', 'ciclismo', 'futebol', 'aventura', 'bandeira', 'cruzeiro', 'gigante',
    // — profissões e trabalho —
    'barbeiro', 'bombeiro', 'ferreiro', 'costureira', 'padeiro', 'policial',
    // — substantivos gerais —
    'acidente', 'agenda', 'ambiente', 'atitude', 'caminhão', 'centavos', 'cintura', 'clareza', 'colmeia', 'conjunto',
    'conselho', 'contrato', 'criatura', 'curiosidade', 'discurso', 'diversão', 'domínio', 'esforço', 'espírito', 'estrada',
    'fazenda', 'governo', 'gravata', 'herança', 'imposto', 'jantar', 'milagre', 'mineiro', 'mistura', 'música',
    'natureza', 'novidade', 'parceria', 'passagem', 'pensamento', 'perfeito', 'planilha', 'prática', 'proteção', 'receita',
    'reflexão', 'remédio', 'saudade', 'segredo', 'sensação', 'silêncio', 'sorriso', 'surpresa', 'trabalho', 'viagem',
    // — novas (100) —
    'abrigo', 'acervo', 'acesso', 'acordo', 'afeto', 'algodão', 'alimento', 'ameixa', 'amêndoa', 'amostra',
    'âncora', 'andorinha', 'antena', 'arquivo', 'assunto', 'atalho', 'automóvel', 'bagagem', 'bagunça', 'balanço',
    'barbante', 'batismo', 'boletim', 'botequim', 'caatinga', 'caiaque', 'calcário', 'caloria', 'canivete', 'canteiro',
    'cardápio', 'carteira', 'casamento', 'castanha', 'caverna', 'celeiro', 'cerimônia', 'chaminé', 'chocalho', 'cidadão',
    'clareira', 'colchão', 'colega', 'colheita', 'comarca', 'companhia', 'concerto', 'congresso', 'costela', 'cotovelo',
    'crepúsculo', 'crítica', 'culinária', 'delícia', 'dentista', 'depósito', 'derrame', 'desvio', 'dilema', 'dinheiro',
    'distrito', 'doçura', 'dragão', 'egoísmo', 'embrulho', 'encontro', 'enfeite', 'engano', 'estaleiro', 'estoque',
    'estrondo', 'exame', 'faxina', 'feriado', 'ferragem', 'figueira', 'folclore', 'freio', 'fronteira', 'galpão',
    'geleia', 'gengibre', 'gerência', 'gincana', 'gráfico', 'gratidão', 'guaraná', 'hóspede', 'incêndio', 'inseto',
    'jangada', 'lanterna', 'leiteiro', 'lendário', 'limoeiro', 'malandro', 'marmelada', 'mascote', 'maxixe', 'mexilhão',
    // — novas (+100) —
    'paisagem', 'ferramenta', 'brinquedo', 'presente', 'embalagem', 'mensagem', 'linguagem', 'vantagem', 'homenagem', 'personagem',
    'percentual', 'orçamento', 'pagamento', 'desconto', 'economia', 'comércio', 'indústria', 'fábrica', 'produto', 'serviço',
    'cliente', 'vendedor', 'gerente', 'diretor', 'funcionário', 'salário', 'profissão', 'carreira', 'formatura', 'diploma',
    'faculdade', 'professor', 'estudante', 'caderno', 'mochila', 'lousa', 'biblioteca', 'dicionário', 'gramática', 'redação',
    'resposta', 'pergunta', 'problema', 'solução', 'resultado', 'medalha', 'troféu', 'campeonato', 'torneio', 'partida',
    'jogador', 'torcida', 'estádio', 'ginásio', 'piscina', 'quadra', 'raquete', 'natação', 'corrida', 'ginástica',
    'boliche', 'xadrez', 'dominó', 'baralho', 'fantasia', 'desfile', 'festival', 'teatro', 'cinema', 'plateia',
    'palhaço', 'circo', 'mágica', 'orquestra', 'cantora', 'violino', 'trompete', 'saxofone', 'bateria', 'partitura',
    'refrão', 'cantiga', 'acorde', 'tonalidade', 'pintura', 'desenho', 'aquarela', 'retrato', 'galeria', 'exposição',
    'escultor', 'artista', 'talento', 'inspiração', 'criação', 'fábula', 'lenda', 'mitologia', 'heroísmo', 'aventureiro',
  ],
  dificil: [
    // — originais —
    'responsável', 'transmissão', 'exercício', 'silhueta', 'maravilhoso', 'escorpião', 'cogumelo', 'ambulância', 'hipopótamo', 'rinoceronte',
    'crocodilo', 'camaleão', 'crisântemo', 'bibliotecário', 'contribuição', 'tecnologia', 'eletricidade', 'democracia', 'constituição', 'psicologia',
    'astronomia', 'fotografia', 'arquitetura', 'engenharia', 'medicina', 'veterinário', 'microchipe', 'reciclagem', 'biodiversidade', 'sustentabilidade',
    'frequência', 'consequência', 'equivalente', 'questionário', 'desequilíbrio', 'irregularidade', 'inconveniência', 'insuficiência', 'compatibilidade', 'vulnerabilidade',
    'paleontologia', 'nanotecnologia', 'neurociência', 'criminalística', 'epidemiologia', 'meteorologia', 'dermatologia', 'hematologia', 'imunologia', 'traumatologia',
    // — ciências e áreas do conhecimento —
    'cardiologia', 'climatologia', 'cosmetologia', 'gerontologia', 'odontologia', 'oftalmologia', 'oncologia', 'ortopedia', 'patologia', 'radiologia',
    // — termos técnicos e abstratos —
    'abundância', 'adaptação', 'adolescente', 'aeronáutica', 'alcoolismo', 'alinhamento', 'alternativa', 'ambiguidade', 'arbitragem', 'arquipélago',
    'articulação', 'assassinato', 'assombrado', 'atmosfera', 'atrocidade', 'autarquia', 'avicultura', 'bacharelado', 'beneficência', 'burocracia',
    'cachoeira', 'calamidade', 'calorífico', 'camaradagem', 'capacitação', 'capitalismo', 'catástrofe', 'celebridade', 'cemitério', 'certificação',
    'coexistência', 'colaboração', 'colonização', 'comemoração', 'competência', 'comportamento', 'concordância', 'consolidação', 'contradição', 'controvérsia',
    'convivência', 'corporativo', 'criatividade', 'criminalidade', 'cronograma', 'curiosidade', 'desempenho', 'diagnóstico', 'discriminação', 'documentário',
    'eletrônico', 'enciclopédia', 'equilíbrio', 'erradicação', 'estabilidade', 'estereótipo', 'estratégia', 'estruturação', 'evangelismo', 'expectativa',
    'experiência', 'faturamento', 'federalismo', 'fenômeno', 'fertilizante', 'financiamento', 'formalidade', 'fotossíntese', 'generosidade', 'globalização',
    'habilitação', 'hereditário', 'hierarquia', 'hipocondria', 'identidade', 'iluminação', 'imperialismo', 'imprudência', 'influência', 'intolerância',
    'investigação', 'isolamento', 'jurisdição', 'legislação', 'legitimidade', 'materialidade', 'obsolescência', 'organizacional', 'padronização', 'patrimonial',
    // — novas (100) —
    'abominável', 'anarquismo', 'animosidade', 'antagonismo', 'antecipação', 'antiquário', 'aprendizado', 'artesanato', 'ascensão', 'assinatura',
    'assimilação', 'associação', 'autenticidade', 'avalanche', 'barricada', 'beneficiário', 'biotecnologia', 'calafrio', 'capacidade', 'caranguejo',
    'cativeiro', 'ceticismo', 'clausura', 'coletividade', 'colonialismo', 'comunicação', 'compulsão', 'condenação', 'consciência', 'constatação',
    'contemplação', 'continuidade', 'convocação', 'coordenação', 'cotidiano', 'cruzamento', 'cumplicidade', 'decrépito', 'deliberação', 'delinquência',
    'demarcação', 'denominação', 'deplorável', 'deposição', 'derrocada', 'desafiador', 'desaprovação', 'desfalque', 'desilusão', 'destituição',
    'determinação', 'devastação', 'diligência', 'dissidência', 'distribuição', 'durabilidade', 'ecossistema', 'efetividade', 'elaboração', 'eloquência',
    'emancipação', 'emigração', 'encarnação', 'enfermidade', 'equanimidade', 'escravidão', 'espiritismo', 'estagnação', 'evolução', 'exaltação',
    'excentricidade', 'exoneração', 'expropriação', 'exuberância', 'falibilidade', 'fermentação', 'fidelidade', 'frugalidade', 'fundamentação', 'humanização',
    'hipocrisia', 'igualdade', 'imaginação', 'implicação', 'impunidade', 'incerteza', 'inclusão', 'indignação', 'individualismo', 'inevitabilidade',
    'infidelidade', 'informalidade', 'ingenuidade', 'injustiça', 'inovação', 'inscrição', 'instalação', 'interlocutor', 'intimidade', 'intoxicação',
    // — novas (+100) —
    'jurisprudência', 'legitimação', 'liberalidade', 'longevidade', 'luminosidade', 'magnetismo', 'magnitude', 'manifestação', 'manuscrito', 'maquinaria',
    'masculinidade', 'maternidade', 'mecanismo', 'mediocridade', 'mensurável', 'mercantil', 'metabolismo', 'metodologia', 'migração', 'militância',
    'modalidade', 'moderação', 'modulação', 'monarquia', 'monopólio', 'moralidade', 'mortalidade', 'motivação', 'mobilidade', 'nacionalidade',
    'narrativa', 'natalidade', 'negociação', 'neutralidade', 'nobreza', 'nomenclatura', 'notoriedade', 'obediência', 'objetividade', 'obrigação',
    'ocorrência', 'ocupação', 'oficialização', 'operação', 'opressão', 'originalidade', 'ornamentação', 'oscilação', 'paciência', 'parlamento',
    'participação', 'passividade', 'penalidade', 'perplexidade', 'perseverança', 'personalidade', 'perspectiva', 'persuasão', 'pertinência', 'plausibilidade',
    'pluralidade', 'ponderação', 'popularidade', 'possibilidade', 'precariedade', 'precipitação', 'predominância', 'preferência', 'preliminar', 'preocupação',
    'prerrogativa', 'prevalência', 'privacidade', 'probabilidade', 'procedimento', 'produtividade', 'profundidade', 'prosperidade', 'providência', 'proximidade',
    'publicidade', 'qualificação', 'racionalidade', 'radicalismo', 'realidade', 'reciprocidade', 'reconciliação', 'recuperação', 'redundância', 'regularidade',
    'relevância', 'religiosidade', 'remuneração', 'renovação', 'rentabilidade', 'resiliência', 'resistência', 'respeitabilidade', 'responsabilização', 'reverberação',
  ],
  expert: [
    // — originais —
    'responsabilidade', 'extraordinário', 'desenvolvimento', 'inconstitucional', 'estabelecimento', 'representatividade', 'internacionalização', 'desdobramento', 'incompreensível', 'impermeabilização',
    'interoperabilidade', 'indispensável', 'superstição', 'quatrocentos', 'características', 'simultaneamente', 'pormenorizado', 'diametralmente', 'especificamente', 'revolucionário',
    'psicanalítico', 'cardiovascular', 'neurolinguística', 'epistemológico', 'fenomenológico', 'paleontológico', 'eletromagnético', 'termodinâmico', 'eletroencefalograma', 'descomunal',
    'recalcitrante', 'assintomático', 'hermenêutico', 'anticonstitucionalmente', 'contraproducente', 'pseudocientífico', 'paradoxalmente', 'indiscutivelmente', 'inquestionavelmente', 'inegavelmente',
    // — substantivos longos —
    'administrativo', 'amadurecimento', 'ambientalismo', 'analfabetismo', 'aperfeiçoamento', 'autoconhecimento', 'biodegradável', 'cardiologista', 'competitividade', 'contemporâneo',
    'cosmopolitismo', 'desigualdade', 'digitalização', 'discriminatório', 'diversificação', 'empreendedorismo', 'enriquecimento', 'espontaneidade', 'espiritualidade', 'estruturalismo',
    'exclusividade', 'experimentação', 'expressividade', 'familiarização', 'fundamentalismo', 'generalização', 'governabilidade', 'hierarquização', 'humanitarismo', 'hipoglicemia',
    'identificação', 'implementação', 'impossibilidade', 'imprescindível', 'industrialização', 'informatização', 'intelectualidade', 'intermediação', 'interpretação', 'jurisdicional',
    'marginalidade', 'materialismo', 'meritocracia', 'modernização', 'multiculturalismo', 'naturalização', 'neoliberalismo', 'normalização', 'organizacional', 'particularidade',
    'patrimonialismo', 'permeabilidade', 'construtivismo', 'determinismo', 'transitoriedade', 'contemporaneidade', 'desapropriação', 'hiperventilação', 'antiinflamatório', 'descredenciamento',
    // — advérbios e adjetivos complexos —
    'substancialmente', 'fundamentalmente', 'historicamente', 'definitivamente', 'democraticamente', 'necessariamente', 'compulsoriamente', 'proporcionalmente', 'coletivamente', 'individualmente',
    'horizontalmente', 'politicamente', 'economicamente', 'culturalmente', 'tecnologicamente', 'relativamente', 'eficientemente', 'efetivamente', 'corretamente', 'constantemente',
    'frequentemente', 'provavelmente', 'obrigatoriamente', 'voluntariamente', 'permanentemente', 'momentaneamente', 'anteriormente', 'posteriormente', 'respectivamente', 'consecutivamente',
    'consequentemente', 'adicionalmente', 'automaticamente', 'convenientemente', 'essencialmente', 'imediatamente', 'instantaneamente', 'cumulativamente', 'metodicamente', 'continuamente',
    'gradualmente', 'sistematicamente', 'paralelamente', 'independentemente', 'surpreendentemente', 'extraordinariamente', 'precipitadamente', 'meticulosamente', 'inconsequentemente', 'aparentemente',
    // — termos científicos e filosóficos —
    'incompatibilidade', 'irresponsabilidade', 'constitucionalidade', 'transubstanciação', 'desfragmentação', 'superdimensionado', 'constrangimento', 'comprometimento', 'desenvolvimentismo', 'descontextualizado',
    'multipolaridade', 'descredibilidade', 'intransigência', 'multidisciplinar', 'sobredeterminação', 'hiperinflação', 'contraordenação', 'retroalimentação', 'ultranacionalismo', 'autossuficiência',
    // — novas (100) —
    'abrangência', 'acessibilidade', 'agenciamento', 'amalgamação', 'ambivalência', 'anticoncepcional', 'antidemocrático', 'antidepressivo', 'antisséptico', 'apaziguamento',
    'aprimoramento', 'artificialidade', 'autodeterminação', 'autofinanciamento', 'autonomização', 'balanceamento', 'bioluminescência', 'burocratização', 'capitalização', 'caracterização',
    'circularidade', 'classificação', 'coletivização', 'comercialização', 'comissionamento', 'comunicabilidade', 'conscientização', 'contabilização', 'contextualizado', 'contrariedade',
    'contratualismo', 'convencionalismo', 'corresponsabilidade', 'credibilidade', 'criminalização', 'desburocratização', 'descentralização', 'desestruturação', 'desindexação', 'desmilitarização',
    'desmoronamento', 'desregulamentação', 'diferencialmente', 'discursivamente', 'economicidade', 'eletrodoméstico', 'elucidativo', 'empreendimento', 'encaminhamento', 'encarceramento',
    'endividamento', 'entorpecimento', 'equidistante', 'esclarecimento', 'esquematização', 'especialização', 'espontaneamente', 'estereotipização', 'estratificação', 'eventualidade',
    'exacerbação', 'excepcionalmente', 'exterioridade', 'extravagância', 'factibilidade', 'fantasiosamente', 'federalização', 'financeiramente', 'flexibilização', 'fragmentação',
    'fraternalmente', 'funcionalidade', 'genericamente', 'gerenciamento', 'gratuidade', 'habitualmente', 'hegemonicamente', 'heterogeneidade', 'homogeneidade', 'horizontalidade',
    'hostilidade', 'hipertensão', 'impermeabilidade', 'incomensurável', 'incongruência', 'indissociável', 'inevitavelmente', 'infraestrutura', 'instrumentalização', 'intangibilidade',
    'interculturalidade', 'interdependência', 'legitimamente', 'liberalização', 'maximização', 'metaforicamente', 'mobilização', 'municipalização', 'neurodesenvolvimento', 'oligarquização',
    // — novas (+100) —
    'otimização', 'paralelismo', 'parametrização', 'patenteamento', 'perfeccionismo', 'periodicidade', 'permissividade', 'personificação', 'pluralismo', 'pontualidade',
    'positividade', 'potencialização', 'pragmatismo', 'predestinação', 'preponderância', 'pressurização', 'previsibilidade', 'processamento', 'profissionalismo', 'profissionalização',
    'programação', 'progressividade', 'proibicionismo', 'proliferação', 'pronunciamento', 'proporcionalidade', 'protagonismo', 'provincianismo', 'psicossomático', 'quantificação',
    'questionamento', 'racionalização', 'radioatividade', 'reabilitação', 'reaproveitamento', 'reciclabilidade', 'recredenciamento', 'redimensionamento', 'redistribuição', 'reestruturação',
    'referenciamento', 'reflorestamento', 'regulamentação', 'reivindicação', 'relacionamento', 'remanejamento', 'representação', 'responsividade', 'ressarcimento', 'ressignificação',
    'restabelecimento', 'retroatividade', 'reversibilidade', 'revitalização', 'rigorosamente', 'secularização', 'sedentarismo', 'sensacionalismo', 'sensibilização', 'sentimentalismo',
    'sequenciamento', 'simplificação', 'sincronização', 'singularidade', 'sistematização', 'sobrecarregamento', 'sociabilidade', 'solidariedade', 'soberania', 'sofisticação',
    'subdesenvolvimento', 'subjetividade', 'subordinação', 'superficialidade', 'superlotação', 'supervalorização', 'suplementação', 'suscetibilidade', 'tangibilidade', 'telecomunicação',
    'temperamental', 'tendenciosidade', 'territorialidade', 'transcendentalismo', 'transferibilidade', 'transformação', 'transgressão', 'transparência', 'transportadora', 'tridimensional',
    'uniformização', 'universalidade', 'vagarosamente', 'validação', 'variabilidade', 'verossimilhança', 'versatilidade', 'viabilização', 'vulnerabilização', 'zelosamente',
  ],
};

// ============================================================
// WORDS_EN / WORDS_DISPLAY_EN — banco de palavras em inglês
// (sem acentos; os dois arrays são idênticos)
// ============================================================
export const WORDS_EN = {
  // Easy — 100 palavras comuns e curtas
  facil: [
    'cat', 'dog', 'sun', 'fish', 'bird', 'book', 'rain', 'snow', 'wind', 'fire',
    'star', 'rose', 'tree', 'door', 'road', 'lake', 'bell', 'cup', 'bed', 'wall',
    'roof', 'wing', 'claw', 'leaf', 'seed', 'root', 'soil', 'sand', 'wave', 'hill',
    'cave', 'ship', 'boat', 'farm', 'milk', 'meat', 'rice', 'corn', 'egg', 'bread',
    'salt', 'soup', 'tea', 'grape', 'plum', 'pear', 'lime', 'honey', 'water', 'stone',
    'cloud', 'river', 'bear', 'wolf', 'deer', 'fox', 'duck', 'frog', 'ant', 'bee',
    'fly', 'snake', 'horse', 'goat', 'cow', 'sheep', 'crab', 'whale', 'swan', 'crow',
    'owl', 'bat', 'blue', 'red', 'black', 'green', 'gold', 'gray', 'wood', 'iron',
    'glass', 'rope', 'nail', 'brush', 'spoon', 'fork', 'plate', 'bowl', 'lamp', 'clock',
    'chair', 'table', 'shirt', 'shoe', 'hat', 'ring', 'cake', 'moon', 'hand', 'name',
  ],
  // Medium — 100 palavras intermediárias com padrões variados
  medio: [
    'garden', 'window', 'bottle', 'market', 'camera', 'castle', 'bridge', 'mirror', 'butter', 'forest',
    'basket', 'ladder', 'pencil', 'needle', 'candle', 'carpet', 'pillow', 'wallet', 'finger', 'morning',
    'evening', 'silence', 'freedom', 'wisdom', 'justice', 'journey', 'lantern', 'dolphin', 'penguin', 'leopard',
    'spider', 'turtle', 'volcano', 'thunder', 'airport', 'library', 'factory', 'chimney', 'village', 'rainbow',
    'treasure', 'blanket', 'curtain', 'shelter', 'station', 'captain', 'channel', 'climate', 'comfort', 'council',
    'defense', 'display', 'fashion', 'feature', 'foreign', 'fortune', 'harbor', 'kingdom', 'leather', 'leisure',
    'license', 'million', 'mixture', 'palace', 'passion', 'plastic', 'police', 'problem', 'program', 'purpose',
    'ribbon', 'rubber', 'saddle', 'salmon', 'science', 'soldier', 'stomach', 'subject', 'success', 'surface',
    'symbol', 'system', 'temple', 'ticket', 'tongue', 'traffic', 'turkey', 'useful', 'walnut', 'western',
    'winter', 'wooden', 'yellow', 'balance', 'chapter', 'declare', 'destroy', 'explain', 'flower', 'modern',
  ],
  // Hard — 100 palavras avançadas, grafia complexa
  dificil: [
    'beautiful', 'wonderful', 'adventure', 'geography', 'chemistry', 'secretary', 'democracy', 'sculpture', 'invisible', 'recommend',
    'atmosphere', 'important', 'breakfast', 'chocolate', 'dangerous', 'different', 'something', 'everything', 'birthday', 'newspaper',
    'classroom', 'language', 'shoulder', 'suddenly', 'remember', 'tomorrow', 'community', 'technology', 'instrument', 'professor',
    'competition', 'achievement', 'celebration', 'arrangement', 'possibility', 'comfortable', 'interesting', 'magnificent', 'surrounding', 'opportunity',
    'performance', 'requirement', 'explanation', 'measurement', 'appreciate', 'parliament', 'ambulance', 'revolution', 'temporary', 'discovery',
    'emergency', 'necessary', 'knowledge', 'conscience', 'vocabulary', 'restaurant', 'individual', 'authority', 'hurricane', 'surrender',
    'enthusiasm', 'government', 'education', 'orchestra', 'environment', 'population', 'situation', 'conference', 'appearance', 'department',
    'experience', 'foundation', 'generation', 'historical', 'impression', 'indication', 'information', 'leadership', 'management', 'mechanical',
    'membership', 'medication', 'navigation', 'nomination', 'occupation', 'operation', 'opposition', 'percentage', 'permission', 'persistence',
    'plantation', 'possession', 'prevention', 'production', 'protection', 'regulation', 'reputation', 'separation', 'suggestion', 'development',
  ],
  // Expert — 100 palavras longas e desafiadoras
  expert: [
    'approximately', 'communication', 'understanding', 'international', 'demonstration', 'establishment', 'administration', 'concentration', 'independently', 'environmental',
    'uncomfortable', 'entertainment', 'extraordinary', 'congratulations', 'simultaneously', 'representative', 'professionally', 'unfortunately', 'accomplishment', 'acknowledgment',
    'straightforward', 'disappointment', 'circumstances', 'consciousness', 'recommendation', 'unprecedented', 'manifestation', 'infrastructure', 'categorically', 'fundamentally',
    'scientifically', 'significantly', 'traditionally', 'substantially', 'chronologically', 'physiologically', 'psychologically', 'archaeologically', 'technologically', 'philosophically',
    'anthropologically', 'characteristically', 'extraordinarily', 'enthusiastically', 'comprehensively', 'collaboratively', 'constructively', 'consistently', 'continuously', 'progressively',
    'deliberately', 'comparatively', 'quantitatively', 'systematically', 'unequivocally', 'unconditionally', 'understandably', 'unnecessarily', 'unpredictably', 'unquestionably',
    'predominantly', 'irreversibly', 'irreplaceable', 'irresponsible', 'inappropriately', 'interdependence', 'misrepresentation', 'counterproductive', 'misunderstanding', 'overrepresentation',
    'commemoration', 'hallucination', 'hospitalization', 'multiplication', 'naturalization', 'neutralization', 'perseverance', 'personification', 'precipitation', 'regeneration',
    'rehabilitation', 'representation', 'responsibility', 'transformation', 'transportation', 'undergraduate', 'unforgettable', 'vulnerability', 'wholesomeness', 'bureaucratically',
    'disproportionate', 'hyperventilation', 'metamorphosis', 'reincarnation', 'autobiography', 'confidentiality', 'disappointingly', 'exaggeration', 'globalization', 'parliamentarian',
  ],
};

// Inglês não usa acentos — arrays display são idênticos ao WORDS_EN
export const WORDS_DISPLAY_EN = WORDS_EN;

// ============================================================
// WORD_CATEGORIES_PT — listas temáticas (display = com acento)
// A versão sem acento é derivada automaticamente em pickWordByCategory
// ============================================================
export const WORD_CATEGORIES_PT = {
  animais: {
    label: '🐾 Animais',
    words: [
      'gato', 'cachorro', 'elefante', 'girafa', 'macaco', 'pinguim', 'leão', 'tigre', 'urso', 'lobo',
      'raposa', 'coelho', 'tartaruga', 'golfinho', 'baleia', 'tubarão', 'polvinha', 'lagarto', 'camaleão', 'escorpião',
      'arara', 'tucano', 'papagaio', 'coruja', 'flamingo', 'pelicano', 'cegonha', 'andorinha', 'beija-flor', 'gavião',
      'abelha', 'borboleta', 'formiga', 'louva-deus', 'libélula', 'grilo', 'besouro', 'joaninha', 'mosquito', 'lagarta',
      'rinoceronte', 'hipopótamo', 'crocodilo', 'anaconda', 'guepardo', 'leopardo', 'puma', 'lince', 'pantera', 'bisão',
      'capivara', 'tamanduá', 'preguiça', 'tatu', 'jabuti', 'piranha', 'jambu', 'onça', 'anta', 'veado',
    ],
  },
  comida: {
    label: '🍕 Comida',
    words: [
      'pizza', 'macarrão', 'arroz', 'feijão', 'churrasco', 'feijoada', 'coxinha', 'brigadeiro', 'pudim', 'paçoca',
      'tapioca', 'açaí', 'guaraná', 'caipirinha', 'pão de queijo', 'quindim', 'cajuzinho', 'goiabada', 'cocada', 'bolo',
      'sorvete', 'chocolate', 'amendoim', 'pipoca', 'biscoito', 'torta', 'croissant', 'lasanha', 'sushi', 'hambúrguer',
      'maçã', 'banana', 'laranja', 'manga', 'abacaxi', 'morango', 'uva', 'melancia', 'pêssego', 'cereja',
      'cenoura', 'batata', 'tomate', 'alface', 'cebola', 'alho', 'pimentão', 'brócolis', 'espinafre', 'abobrinha',
      'mel', 'manteiga', 'queijo', 'iogurte', 'creme', 'pimenta', 'canela', 'gengibre', 'coentro', 'manjericão',
    ],
  },
  paises: {
    label: '🌎 Países e Capitais',
    words: [
      'Brasil', 'Argentina', 'Chile', 'Peru', 'Colômbia', 'Venezuela', 'Equador', 'Bolívia', 'Paraguai', 'Uruguai',
      'Portugal', 'Espanha', 'França', 'Itália', 'Alemanha', 'Inglaterra', 'Holanda', 'Bélgica', 'Suíça', 'Áustria',
      'Japão', 'China', 'Índia', 'Coreia', 'Tailândia', 'Indonésia', 'Malásia', 'Vietnã', 'Filipinas', 'Singapura',
      'Egito', 'Marrocos', 'Nigéria', 'Etiópia', 'Quênia', 'África do Sul', 'Gana', 'Senegal', 'Angola', 'Moçambique',
      'Brasília', 'Buenos Aires', 'Santiago', 'Lima', 'Bogotá', 'Caracas', 'Quito', 'Assunção', 'Montevidéu', 'Lisboa',
      'Madri', 'Paris', 'Roma', 'Berlim', 'Londres', 'Amsterdã', 'Bruxelas', 'Berna', 'Viena', 'Oslo',
    ],
  },
  esportes: {
    label: '⚽ Esportes',
    words: [
      'futebol', 'basquete', 'vôlei', 'natação', 'atletismo', 'ciclismo', 'tênis', 'golfe', 'rugby', 'boxe',
      'judô', 'karatê', 'taekwondo', 'esgrima', 'ginástica', 'patinação', 'esqui', 'surfe', 'handebol', 'polo',
      'hipismo', 'remo', 'canoagem', 'vela', 'mergulho', 'escalada', 'triatlo', 'pentatlo', 'halterofilismo', 'wrestling',
      'gol', 'pênalti', 'escanteio', 'falta', 'impedimento', 'campeão', 'torneio', 'maratona', 'sprinter', 'medalhista',
      'árbitro', 'bandeirinha', 'técnico', 'goleiro', 'zagueiro', 'atacante', 'meio-campo', 'lateral', 'centroavante', 'meia',
      'Olimpíadas', 'Copa do Mundo', 'Grand Slam', 'Tour de France', 'Champions', 'Fórmula 1', 'MMA', 'UFC', 'NBA', 'NFL',
    ],
  },
  ciencia: {
    label: '🔬 Ciência',
    words: [
      'átomo', 'molécula', 'elétron', 'próton', 'nêutron', 'núcleo', 'órbita', 'energia', 'força', 'gravidade',
      'velocidade', 'aceleração', 'pressão', 'temperatura', 'voltagem', 'corrente', 'resistência', 'frequência', 'amplitude', 'espectro',
      'fotossíntese', 'mitose', 'meiose', 'genoma', 'cromossomo', 'proteína', 'enzima', 'bactéria', 'vírus', 'célula',
      'oxigênio', 'hidrogênio', 'carbono', 'nitrogênio', 'cálcio', 'sódio', 'potássio', 'ferro', 'cobre', 'zinco',
      'telescópio', 'microscópio', 'espectrógrafo', 'termômetro', 'barômetro', 'densímetro', 'voltímetro', 'amperímetro', 'osciloscópio', 'espirômetro',
      'evolução', 'seleção natural', 'mutação', 'fóssil', 'extinção', 'ecossistema', 'biodiversidade', 'habitat', 'nicho ecológico', 'cadeia alimentar',
    ],
  },
  musica: {
    label: '🎵 Música',
    words: [
      'violão', 'guitarra', 'baixo', 'piano', 'teclado', 'bateria', 'trompete', 'trombone', 'saxofone', 'clarinete',
      'flauta', 'violino', 'viola', 'violoncelo', 'contrabaixo', 'harpa', 'acordeão', 'gaita', 'pandeiro', 'berimbau',
      'samba', 'funk', 'axé', 'forró', 'baião', 'xote', 'frevo', 'pagode', 'bossa nova', 'MPB',
      'sertanejo', 'rock', 'pop', 'jazz', 'blues', 'reggae', 'hip-hop', 'eletrônico', 'clássico', 'ópera',
      'melodia', 'harmonia', 'ritmo', 'compasso', 'acorde', 'tonalidade', 'escala', 'arpejo', 'vibrato', 'staccato',
      'álbum', 'single', 'clipe', 'show', 'turnê', 'ensaio', 'estúdio', 'gravação', 'mixagem', 'masterização',
    ],
  },
  natureza: {
    label: '🌿 Natureza',
    words: [
      'floresta', 'selva', 'savana', 'deserto', 'tundra', 'taiga', 'pântano', 'mangue', 'recife', 'abismo',
      'montanha', 'colina', 'vale', 'planalto', 'planície', 'falha', 'vulcão', 'cratera', 'gêiser', 'gruta',
      'oceano', 'mar', 'baía', 'golfo', 'estreito', 'lago', 'lagoa', 'rio', 'riacho', 'cachoeira',
      'chuva', 'granizo', 'neve', 'tempestade', 'furacão', 'tornado', 'tsunami', 'avalanche', 'enchente', 'seca',
      'raio', 'trovão', 'arco-íris', 'aurora boreal', 'eclipse', 'maré', 'corrente marinha', 'deriva', 'erosão', 'sedimento',
      'árvore', 'arbusto', 'samambaia', 'musgo', 'cogumelo', 'alga', 'liquen', 'orquídea', 'bromélia', 'palmeira',
    ],
  },
  objetos: {
    label: '🏠 Objetos e Casa',
    words: [
      'sofá', 'poltrona', 'cadeira', 'mesa', 'cama', 'guarda-roupa', 'geladeira', 'fogão', 'micro-ondas', 'liquidificador',
      'televisão', 'computador', 'tablet', 'celular', 'controle remoto', 'roteador', 'impressora', 'câmera', 'fone de ouvido', 'caixa de som',
      'lâmpada', 'ventilador', 'ar-condicionado', 'aquecedor', 'aspirador', 'vassoura', 'rodo', 'balde', 'escova', 'esponja',
      'garfo', 'faca', 'colher', 'prato', 'copo', 'xícara', 'panela', 'frigideira', 'tábua', 'ralador',
      'martelo', 'chave de fenda', 'alicate', 'furadeira', 'parafuso', 'prego', 'fita adesiva', 'tesoura', 'régua', 'compasso',
      'mochila', 'mala', 'bolsa', 'carteira', 'relógio', 'óculos', 'guarda-chuva', 'bengala', 'boné', 'cachecol',
    ],
  },
};

// ============================================================
// pickWord — retorna { word (sem acento), display (com acento) }
// lang: 'pt' | 'en'
// category: chave de WORD_CATEGORIES_PT ou 'all' (default)
// ============================================================

function stripAccents(str) {
  return str.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function pickWord(difficulty, usedWords = [], lang = 'pt', category = 'all') {
  // Modo categorizado (PT only)
  if (category !== 'all' && lang === 'pt' && WORD_CATEGORIES_PT[category]) {
    const bank = WORD_CATEGORIES_PT[category].words;
    const pool = bank.filter(display => {
      const base = stripAccents(display).replace(/\s+/g, '');
      return !usedWords.includes(base);
    });
    const source = pool.length > 0 ? pool : bank;
    const display = source[Math.floor(Math.random() * source.length)];
    const word = stripAccents(display).replace(/\s+/g, '');
    return { word, display };
  }

  // Modo padrão por dificuldade
  const wordBank    = lang === 'en' ? WORDS_EN    : WORDS;
  const displayBank = lang === 'en' ? WORDS_DISPLAY_EN : WORDS_DISPLAY;
  const pool   = wordBank[difficulty].filter(w => !usedWords.includes(w));
  const source = pool.length > 0 ? pool : wordBank[difficulty];
  const idx    = Math.floor(Math.random() * source.length);
  const word   = source[idx];
  const diffIdx = wordBank[difficulty].indexOf(word);
  const display = displayBank[difficulty][diffIdx] || word;
  return { word, display };
}

// Contagem por categoria (útil para debug / UI)
export function wordCount() {
  return Object.fromEntries(
    Object.entries(WORDS).map(([k, v]) => [k, v.length])
  );
}
