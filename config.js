// Único lugar para trocar os dados da clínica. O site e o agente leem daqui.
// Deixe null no que a clínica ainda não confirmou: o site manda perguntar no WhatsApp.
// Prévia: mostra a faixa no topo e os blocos com a etiqueta "a confirmar" ou "exemplo".
// Para a versão final, troque para false: tudo o que é provisório some do site.
export const previa = true;

export const clinica = {
  nome: 'Miss Estética & Cosméticos',
  cidade: 'São José do Egito, PE',
  whatsapp: '5587999463458', // publicado em bio.site/missestetica e no Google
  instagram: 'https://www.instagram.com/missesteticaecosmeticos',
  endereco: 'Rua Dr. Arlindo Leite Lopes, 25', // casa nova
  mapa: 'https://www.google.com/maps/search/?api=1&query=Rua%20Dr.%20Arlindo%20Leite%20Lopes%2C%2025%2C%20S%C3%A3o%20Jos%C3%A9%20do%20Egito%2C%20PE',
  horario: null, // ex.: 'Segunda a sábado, das 9h às 17h'
  tratamentos: [
    { id: 'depilacao', nome: 'Depilação a laser', busca: ['depila', 'pelos ', 'virilha', 'axila', 'buco'],
      texto: 'Redução dos pelos em sessões, área por área. Pergunte pelas áreas atendidas.' },
    { id: 'endolaser', nome: 'Endolaser', busca: ['endolaser', 'endoleser', 'endo laser', 'flacidez', 'papada'],
      texto: 'Laser aplicado sob a pele por uma fibra fina. As áreas são definidas na avaliação.' },
    { id: 'limpeza', nome: 'Limpeza de pele', busca: ['limpeza', 'cravo', 'oleosidade'],
      texto: 'Remove cravos e impurezas e prepara a pele para os outros cuidados.' },
    { id: 'criolipolise', nome: 'Criolipólise', busca: ['criolip', 'gordura', 'congel'],
      texto: 'Resfriamento controlado sobre a gordura localizada. A avaliação mostra se é indicada para você.' },
    { id: 'drenagem', nome: 'Drenagem linfática', busca: ['drenagem', 'dreno', 'retencao', 'massagem', 'pos operatorio', 'pos-operatorio', 'cirurgia', 'lipo '],
      texto: 'Massagem suave que ajuda a eliminar líquidos. No pós-operatório, segue a orientação de quem operou você.' },
    { id: 'peeling', nome: 'Peeling de Espongila', busca: ['peeling', 'espongila', 'spongilla', 'pele de seda', 'mancha', 'textura'],
      texto: 'Estimula a renovação celular para melhorar a textura e deixar a aparência da pele mais uniforme.' },
    { id: 'botox', nome: 'Botox', busca: ['botox', 'toxina', 'ruga'],
      texto: 'Aplicação de toxina botulínica. A avaliação mostra se é indicada para você e em quais áreas.' },
    { id: 'emagrecer', nome: 'Emagrecimento', busca: ['emagre', 'perder peso', 'nutri'],
      texto: 'Protocolo que une nutrição, estética e acompanhamento médico, montado para cada pessoa.' },
    { id: 'dermatologia', nome: 'Dermatologia', busca: ['dermato', 'medica', 'espinha', 'acne', 'cabelo'],
      texto: 'Consulta com a Dra. Ana Clara para prevenção, saúde e tratamento da pele.' },
    { id: 'produtos', nome: 'Cosméticos Miss', busca: ['cosmetico', 'produto', 'creme', 'serum', 'sabonete', 'linha miss'],
      texto: 'Linha de cosméticos com a marca da clínica. A equipe indica o que combina com a sua pele.' },
  ],
  // Nomes, funções e registros copiados dos cartões de profissionais do Instagram.
  equipe: [
    { id: 'miss', nome: 'Miss', funcao: 'Esteta', faz: 'Consulta integrativa, EmagreSer, criolipólise, drenagem linfática, limpeza de pele e remoção de sinais',
      busca: ['remocao de sinais', 'integrativa'] },
    { id: 'ana-clara', nome: 'Dra. Ana Clara', funcao: 'Médica, CRM-PE 41176', faz: 'Dermatologia estética e patológica',
      busca: ['ana clara'] },
    { id: 'virginia', nome: 'Dra. Virgínia Souza', funcao: 'Fisioterapeuta dermatofuncional, registro 217707-F', faz: 'Botox, lábios, fios, harmonização facial, depilação a laser e endolaser',
      busca: ['virginia', 'labio', 'labial', 'fios ', 'harmonizacao facial'] },
    { id: 'guilherme', nome: 'Guilherme Villarim', funcao: 'Biomédico esteta', faz: 'Harmonização corporal e íntima',
      busca: ['guilherme', 'harmonizacao corporal', 'harmonizacao intima', 'intima'] },
    { id: 'veronica', nome: 'Verônica Alexandre', funcao: 'Nutricionista, CRN6 20383', faz: 'Nutrição clínica, doenças endócrinas e metabólicas',
      busca: ['veronica', 'alimentacao'] },
    { id: 'veronika', nome: 'Veronika', funcao: 'Esteticista facial', faz: 'Limpeza de pele e Modelle Dreno',
      busca: ['veronika', 'modelle'] },
    { id: 'edileide', nome: 'Edileide', funcao: 'Esteta', faz: 'Estrias e cicatrizes',
      busca: ['edileide', 'estria', 'cicatriz'] },
    { id: 'wesley', nome: 'Wesley Aaires', funcao: 'Remoção a laser', faz: 'Remoção de tatuagem e despigmentação de sobrancelhas',
      busca: ['wesley', 'tatuagem', 'despigment', 'sobrancelha'] },
    { id: 'acacia', nome: 'Dra. Acácia', funcao: 'Injetáveis', faz: 'Procedimentos injetáveis e vitaminas',
      busca: ['acacia', 'injetave', 'vitamina'] },
  ],
};

export const linkWhatsApp = (texto) =>
  `https://wa.me/${clinica.whatsapp}?text=${encodeURIComponent(texto)}`;
