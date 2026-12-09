// Welcome email (es-AR, first person as EmprendeIAE). HTML design lives in emails/bienvenida.html.
import HTML from './welcome-html.js';
export const SIGNUP = 'https://www.emprendeiae.com/users/sign_up';
export const SUBJECT = 'Te falta poco para entrar al club EmprendeIAE';
export const welcomeHtml = (email) => email ? HTML.replace(SIGNUP + '"', `${SIGNUP}?user%5Bemail%5D=${encodeURIComponent(email)}"`) : HTML;
export const welcomeText = (email) => `Te falta poco para entrar al club.

Ya estás en la lista. Para entrar al club, completá estos 3 pasos:
1. Completá tu perfil.
2. Validá tu email.
3. Validá tu WhatsApp.

Crear mi cuenta: ${SIGNUP}${email ? '?user%5Bemail%5D=' + encodeURIComponent(email) : ''}
¿Ya tenés cuenta? Ingresá y completá lo que falte: https://www.emprendeiae.com/users/sign_in

Ya dentro del club:
- Mentores y jurados: conectá con nuestra red.
- Startup School: de la idea a tu primera ronda.
- Match: encontrá socio o equipo.
- Desafíos y programas: enterate antes que nadie.

¿Dudas? Respondé este mail y te contestamos.
Equipo EmprendeIAE

Centro de Entrepreneurship · IAE Business School · Universidad Austral
Recibiste este mail porque te sumaste en nuestra web. Si no fuiste vos, ignoralo.
`;
