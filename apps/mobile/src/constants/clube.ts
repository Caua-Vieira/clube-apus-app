/**
 * Dados fixos do clube usados nas telas de Contato e Sobre.
 * Os números de WhatsApp estão vazios de propósito: preencha antes de publicar
 * (formato internacional, só dígitos, ex.: 5515999998888).
 */
export const CONTATOS = {
  grupoDosPais: '', // link de convite do grupo, ex.: https://chat.whatsapp.com/...
  diretoria: [
    { nome: 'Cauã', cargo: 'Diretor', whatsapp: '' },
    { nome: 'Mateus', cargo: 'Diretor associado', whatsapp: '' },
    { nome: 'Francine', cargo: 'Diretora associada', whatsapp: '' },
    { nome: 'Andreza', cargo: 'Secretária', whatsapp: '' },
  ],
} as const;
