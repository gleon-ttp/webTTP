/** Quello che le scene si dicono. salto: si sta andando ai contatti. corre: si sta seguendo una voce del menu. y: dove la regia ha portato la pagina, null se scorre da sola. su: la regia sta tornando indietro. */
export const scena: { salto: boolean; corre: boolean; y: number | null; su: boolean } = { salto: false, corre: false, y: null, su: false };
