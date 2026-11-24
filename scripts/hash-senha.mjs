// Gera o hash de uma senha para colocar nas variáveis de ambiente.
// Uso: npm run hash-senha -- "sua-senha-forte"
import { randomBytes, scryptSync } from 'node:crypto';

const senha = process.argv[2];
if (!senha || senha.length < 10) {
  console.error('Informe uma senha com pelo menos 10 caracteres: npm run hash-senha -- "sua-senha"');
  process.exit(1);
}
const sal = randomBytes(16);
const hash = scryptSync(senha, sal, 64);
console.log(`scrypt:${sal.toString('hex')}:${hash.toString('hex')}`);
