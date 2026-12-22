import type { ImageMetadata } from 'astro';
import DryNeedling from '@images/dry-needling.jpg';
import Taping from '@images/sports-taping.webp';
import AnkleBand from '@images/ankle-resistance-band.webp';
import Electro from '@images/puncture.webp';
import ConsultaSala2 from '@images/consulta-sala2.jpg';
import Interview from '@images/interview.webp';
import type { Langs } from '@i18n/ui';

// Service landing pages rendered by src/pages/[lang]/services/[treatment].astro.
// Each entry is one page per language. Copy follows the same rule as the rest
// of the site: describe what happens in the consultation, never promise an
// outcome, and only mention training Jokin actually holds (see
// src/config/practitioner.ts).

type Item = { title: string; text: string };
type Faq = { q: string; a: string };

export type TreatmentCopy = {
	seoTitle: string;
	seoDescription: string;
	label: string;
	heroTitle: string;
	heroSubtitle: string;
	imageAlt: string;
	introAlt: string;
	whatIsTitle: string;
	whatIsText: string;
	detailText: string;
	sessionTitle: string;
	session: Item[];
	forWhomTitle: string;
	forWhom: Item[];
	goalsTitle: string;
	goals: string[];
	safetyTitle: string;
	safety: string[];
	faqTitle: string;
	faq: Faq[];
	card: string;
};

export type Treatment = {
	slug: string;
	// Hero photo. Vertical photos need the 'portrait' layout: the wide banner
	// crops them down to a strip that shows nothing.
	image: ImageMetadata;
	imageLayout: 'wide' | 'portrait';
	imagePosition: string;
	// A different photo for the intro, so the hero is not repeated below it.
	introImage: ImageMetadata;
	introPosition: string;
	copy: Record<Langs, TreatmentCopy>;
};

export const treatments: Treatment[] = [
	{
		slug: 'puncion-seca-gipuzkoa',
		image: DryNeedling,
		imageLayout: 'portrait',
		imagePosition: 'center 70%',
		introImage: Electro,
		introPosition: 'center 40%',
		copy: {
			es: {
				seoTitle: 'Punción seca en Urnieta, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Punción seca en Urnieta con fisioterapeuta colegiado y máster en fisioterapia invasiva. Para dolor muscular y puntos gatillo. Cerca de Hernani, Andoain y Donostia.',
				label: 'Punción seca',
				heroTitle: 'Punción seca en Gipuzkoa',
				heroSubtitle:
					'Fisioterapia invasiva para el dolor muscular, en Urnieta y siempre tras una valoración',
				imageAlt:
					'Tratamiento de punción seca en Laguntza Fisioterapia, Urnieta',
				introAlt: 'Agujas de punción con electroestimulación en una pierna',
				whatIsTitle: '¿Qué es la punción seca?',
				whatIsText:
					'La punción seca es una técnica de fisioterapia invasiva en la que se introduce una aguja muy fina, sin ninguna sustancia, en un punto concreto del músculo. Se utiliza sobre todo en puntos gatillo miofasciales: zonas del músculo sensibles a la presión que pueden estar relacionadas con dolor y con limitación del movimiento.',
				detailText:
					'No es acupuntura ni un tratamiento aislado. La planteo como una herramienta más dentro de un plan que suele incluir terapia manual y ejercicio, y solo cuando la exploración indica que puede tener sentido en tu caso. Si prefieres no utilizar agujas, buscamos otra opción.',
				sessionTitle: 'Cómo es una sesión con punción seca',
				session: [
					{
						title: 'Valoración previa',
						text: 'Hablamos de tu dolor, tu salud y tu medicación. Exploro la zona y localizo los puntos que reproducen tus síntomas.'
					},
					{
						title: 'Te explico la técnica',
						text: 'Te cuento qué voy a hacer, qué puedes notar y qué alternativas hay. Solo sigo adelante con tu consentimiento.'
					},
					{
						title: 'Aplicación',
						text: 'Utilizo agujas estériles de un solo uso. Es habitual notar una contracción breve del músculo o una molestia pasajera. Puedes pedirme parar en cualquier momento.'
					},
					{
						title: 'Después',
						text: 'La zona puede quedar sensible uno o dos días, como unas agujetas. Te indico qué hacer en casa y qué ejercicio acompaña al tratamiento.'
					}
				],
				forWhomTitle: '¿Cuándo puede tener sentido?',
				forWhom: [
					{
						title: 'Dolor de cuello y espalda',
						text: 'Cuando la exploración apunta a un componente muscular en el dolor cervical, dorsal o lumbar.'
					},
					{
						title: 'Hombro, codo y cadera',
						text: 'Como parte del tratamiento de sobrecargas y tendinopatías, junto con ejercicio progresivo.'
					},
					{
						title: 'Sobrecarga deportiva',
						text: 'En gemelos, isquiotibiales, cuádriceps o glúteos, ajustando el momento al calendario de entrenamientos.'
					},
					{
						title: 'Cefalea tensional y mandíbula',
						text: 'Cuando la musculatura del cuello o de la masticación participa en los síntomas.'
					}
				],
				goalsTitle: 'Qué buscamos',
				goals: [
					'Reducir la sensibilidad de un punto doloroso',
					'Facilitar un movimiento que está limitado',
					'Tolerar mejor el ejercicio y la carga',
					'Combinarla con trabajo activo, no sustituirlo',
					'Revisar la respuesta antes de repetirla'
				],
				safetyTitle: 'Seguridad y contraindicaciones',
				safety: [
					'La punción seca es un acto sanitario. Soy fisioterapeuta colegiado (COFPV 3618), con máster en fisioterapia invasiva y formación específica en técnicas miofasciales y punción seca.',
					'No se aplica en todos los casos. Avísame si tomas anticoagulantes, si estás embarazada, si tienes miedo a las agujas, alergia a metales, una infección o una enfermedad que afecte a las defensas. En esas situaciones valoramos si conviene o elegimos otra técnica.'
				],
				faqTitle: 'Preguntas frecuentes sobre punción seca',
				faq: [
					{
						q: '¿Duele la punción seca?',
						a: 'Puede resultar molesta durante unos segundos, sobre todo cuando el músculo responde con una contracción breve. Después es frecuente notar la zona cargada durante uno o dos días. Adapto la técnica a lo que toleras.'
					},
					{
						q: '¿Cuántas sesiones hacen falta?',
						a: 'Depende de cada caso. Tras la primera aplicación revisamos cómo has respondido y decidimos si tiene sentido repetirla. No es una técnica que se aplique en todas las sesiones.'
					},
					{
						q: '¿En qué se diferencia de la acupuntura?',
						a: 'Usan agujas parecidas, pero parten de planteamientos distintos. La punción seca se basa en la exploración anatómica y neuromuscular, y se dirige a puntos concretos del músculo identificados en la valoración.'
					},
					{
						q: '¿Puedo hacer deporte después?',
						a: 'Normalmente puedes seguir con actividad suave. Te recomendaré evitar esfuerzos intensos con esa zona durante las primeras 24 a 48 horas, según cómo te encuentres.'
					},
					{
						q: '¿Dónde se hace la punción seca?',
						a: 'En la consulta de Laguntza Fisioterapia, en Zubitxo Plaza 3, Urnieta. Vienen pacientes de Hernani, Andoain, Lasarte-Oria y Donostia. Se atiende con cita previa.'
					}
				],
				card: 'Fisioterapia invasiva para el dolor muscular y los puntos gatillo, tras una valoración individual.'
			},
			eu: {
				seoTitle: 'Puntzio lehorra Urnietan, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Puntzio lehorra Urnietan, fisioterapeuta elkargokide eta fisioterapia inbaditzaileko masterdunarekin. Muskulu-minerako eta gatillo-puntuetarako. Hernani, Andoain eta Donostiatik gertu.',
				label: 'Puntzio lehorra',
				heroTitle: 'Puntzio lehorra Gipuzkoan',
				heroSubtitle:
					'Fisioterapia inbaditzailea muskulu-minerako, Urnietan eta beti balorazio baten ondoren',
				imageAlt:
					'Puntzio lehorreko tratamendua Laguntza Fisioterapian, Urnietan',
				introAlt: 'Puntzio-orratzak elektroestimulazioarekin hanka batean',
				whatIsTitle: 'Zer da puntzio lehorra?',
				whatIsText:
					'Puntzio lehorra fisioterapia inbaditzaileko teknika bat da: orratz oso fin bat, inolako substantziarik gabe, muskuluaren puntu jakin batean sartzen da. Batez ere gatillo-puntu miofaszialetan erabiltzen da, hau da, presioarekiko sentikorrak diren eta minarekin edo mugimenduaren mugarekin lotuta egon daitezkeen muskulu-guneetan.',
				detailText:
					'Ez da akupuntura, ezta tratamendu isolatu bat ere. Plan baten barruko tresna bat gehiago da niretzat, normalean terapia manualarekin eta ariketarekin batera, eta azterketak zure kasuan zentzua izan dezakeela adierazten duenean bakarrik erabiltzen dut. Orratzik nahi ez baduzu, beste aukera bat bilatuko dugu.',
				sessionTitle: 'Nolakoa da puntzio lehorreko saio bat',
				session: [
					{
						title: 'Aurretiko balorazioa',
						text: 'Zure minaz, osasunaz eta botikez hitz egingo dugu. Gunea aztertu eta zure sintomak eragiten dituzten puntuak bilatuko ditut.'
					},
					{
						title: 'Teknika azalduko dizut',
						text: 'Zer egingo dudan, zer nabari dezakezun eta zer aukera dauden esango dizut. Zure baimenarekin bakarrik jarraituko dut.'
					},
					{
						title: 'Aplikazioa',
						text: 'Erabilera bakarreko orratz esterilak erabiltzen ditut. Ohikoa da muskuluaren uzkurdura labur bat edo une bateko ondoeza nabaritzea. Edozein unetan gelditzeko eska dezakezu.'
					},
					{
						title: 'Ondoren',
						text: 'Gunea sentikor gera daiteke egun batez edo biz, aguxetak balira bezala. Etxean zer egin eta tratamenduarekin batera zer ariketa egin azalduko dizut.'
					}
				],
				forWhomTitle: 'Noiz izan dezake zentzua?',
				forWhom: [
					{
						title: 'Lepoko eta bizkarreko mina',
						text: 'Azterketak lepoko, bizkarreko edo gerrialdeko minean muskulu-osagai bat dagoela adierazten duenean.'
					},
					{
						title: 'Sorbalda, ukondoa eta aldaka',
						text: 'Gainkargen eta tendinopatien tratamenduaren zati gisa, ariketa progresiboarekin batera.'
					},
					{
						title: 'Kirol-gainkarga',
						text: 'Bikietan, iskiotibialetan, kuadrizepsean edo gluteoetan, unea entrenamendu-egutegira egokituz.'
					},
					{
						title: 'Tentsio-buruko mina eta masailezurra',
						text: 'Lepoko edo mastekatzeko muskuluek sintometan parte hartzen dutenean.'
					}
				],
				goalsTitle: 'Zer bilatzen dugu',
				goals: [
					'Puntu mingarri baten sentikortasuna gutxitzea',
					'Mugatuta dagoen mugimendu bat erraztea',
					'Ariketa eta karga hobeto jasatea',
					'Lan aktiboarekin uztartzea, ez ordezkatzea',
					'Erantzuna berrikustea errepikatu aurretik'
				],
				safetyTitle: 'Segurtasuna eta kontraindikazioak',
				safety: [
					'Puntzio lehorra osasun-ekintza bat da. Fisioterapeuta elkargokidea naiz (COFPV 3618), fisioterapia inbaditzaileko masterra eta teknika miofaszialetan eta puntzio lehorrean prestakuntza espezifikoa ditut.',
					'Ez da kasu guztietan aplikatzen. Esan iezadazu antikoagulanteak hartzen badituzu, haurdun bazaude, orratzei beldurra badiezu, metalei alergia baduzu, edo infekzio bat edo defentsei eragiten dien gaixotasun bat baduzu. Egoera horietan komeni den baloratuko dugu, edo beste teknika bat aukeratuko dugu.'
				],
				faqTitle: 'Puntzio lehorrari buruzko ohiko galderak',
				faq: [
					{
						q: 'Min ematen du puntzio lehorrak?',
						a: 'Segundo batzuez deserosoa izan daiteke, batez ere muskuluak uzkurdura labur batekin erantzuten duenean. Ondoren, ohikoa da gunea kargatuta nabaritzea egun batez edo biz. Teknika zuk jasaten duzunera egokitzen dut.'
					},
					{
						q: 'Zenbat saio behar dira?',
						a: 'Kasuaren araberakoa da. Lehen aplikazioaren ondoren nola erantzun duzun aztertuko dugu, eta errepikatzeak zentzurik duen erabakiko dugu. Ez da saio guztietan aplikatzen den teknika.'
					},
					{
						q: 'Zertan bereizten da akupunturatik?',
						a: 'Antzeko orratzak erabiltzen dituzte, baina abiapuntu desberdina dute. Puntzio lehorra azterketa anatomiko eta neuromuskularrean oinarritzen da, eta balorazioan identifikatutako muskulu-puntu jakinetara zuzentzen da.'
					},
					{
						q: 'Kirola egin dezaket ondoren?',
						a: 'Normalean jarduera arinarekin jarrai dezakezu. Lehen 24-48 orduetan gune horrekin ahalegin handiak saihestea gomendatuko dizut, nola zauden kontuan hartuta.'
					},
					{
						q: 'Non egiten da puntzio lehorra?',
						a: 'Laguntza Fisioterapiako kontsultan, Urnietako Zubitxo Plaza 3an. Hernani, Andoain, Lasarte-Oria eta Donostiatik etortzen dira pazienteak. Aldez aurreko hitzorduarekin artatzen da.'
					}
				],
				card: 'Fisioterapia inbaditzailea muskulu-minerako eta gatillo-puntuetarako, banakako balorazio baten ondoren.'
			}
		}
	},
	{
		slug: 'fisioterapia-deportiva-gipuzkoa',
		image: Taping,
		imageLayout: 'portrait',
		imagePosition: 'center 45%',
		introImage: AnkleBand,
		introPosition: 'center 60%',
		copy: {
			es: {
				seoTitle:
					'Fisioterapia deportiva en Urnieta, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Fisioterapia deportiva y readaptación de lesiones en Urnieta. Fisioterapeuta del Deusto FC con máster en readaptación deportiva. Cerca de Hernani, Andoain y Donostia.',
				label: 'Fisioterapia deportiva',
				heroTitle: 'Fisioterapia deportiva en Gipuzkoa',
				heroSubtitle:
					'Lesiones deportivas y vuelta a la actividad, en Urnieta y a tu ritmo',
				imageAlt: 'Vendaje neuromuscular en la rodilla de un deportista',
				introAlt: 'Ejercicio de tobillo con banda elástica',
				whatIsTitle: '¿Qué es la fisioterapia deportiva?',
				whatIsText:
					'La fisioterapia deportiva se ocupa de las lesiones y molestias relacionadas con el deporte y la actividad física: desde una sobrecarga o un esguince hasta la recuperación después de una operación. El objetivo no es solo que deje de doler, sino que puedas volver a entrenar o competir con confianza.',
				detailText:
					'Trabajo como fisioterapeuta del equipo sénior del Deusto FC y tengo un máster en readaptación deportiva. Eso me permite acompañarte en todo el recorrido: la valoración de la lesión, el tratamiento en camilla cuando hace falta y, sobre todo, la progresión de carga hasta tu deporte. Da igual que corras, juegues a fútbol o a pelota, vayas al monte o hagas CrossFit.',
				sessionTitle: 'Cómo trabajamos una lesión deportiva',
				session: [
					{
						title: 'Entender la lesión',
						text: 'Cómo ocurrió, qué deporte haces, cuánto entrenas y qué tienes por delante. Exploro la zona y las capacidades que tu deporte te exige.'
					},
					{
						title: 'Calmar y proteger',
						text: 'En la fase inicial ajustamos la carga para que el tejido se recupere sin parar más de lo necesario. Terapia manual o punción seca si encajan.'
					},
					{
						title: 'Recuperar capacidad',
						text: 'Fuerza, movilidad y control con ejercicios que progresan según tu respuesta, no según un calendario fijo.'
					},
					{
						title: 'Volver a tu deporte',
						text: 'Reintroducimos carrera, saltos, cambios de dirección o gestos específicos de forma gradual, con criterios claros para cada paso.'
					}
				],
				forWhomTitle: 'Lesiones que veo con frecuencia',
				forWhom: [
					{
						title: 'Lesiones musculares',
						text: 'Roturas de fibras y sobrecargas en isquiotibiales, gemelos, cuádriceps o aductores.'
					},
					{
						title: 'Esguinces y rodilla',
						text: 'Esguince de tobillo, dolor de rodilla al correr y recuperación tras cirugía de menisco o ligamento.'
					},
					{
						title: 'Tendinopatías',
						text: 'Tendón de Aquiles, rotuliano, hombro o codo, con un plan de carga progresiva.'
					},
					{
						title: 'Prevención y carga',
						text: 'Si encadenas molestias o vuelves tras un parón, revisamos cómo entrenas y qué te falta reforzar.'
					}
				],
				goalsTitle: 'Qué buscamos',
				goals: [
					'Saber qué tienes y qué puedes seguir haciendo',
					'Parar solo lo necesario',
					'Recuperar fuerza y confianza en la zona lesionada',
					'Volver a entrenar con una progresión clara',
					'Reducir el riesgo de recaída'
				],
				safetyTitle: 'Coordinación con tu entorno',
				safety: [
					'Si te ha visto un traumatólogo o un médico deportivo, trabajo con sus indicaciones y con las pruebas que tengas. Si durante la valoración aparece algo que conviene que revise un médico, te lo diré.',
					'Cuando entrenas con un club o un preparador, podemos coordinar la carga para que la recuperación y el entrenamiento vayan en la misma dirección.'
				],
				faqTitle: 'Preguntas frecuentes sobre fisioterapia deportiva',
				faq: [
					{
						q: '¿Tengo que dejar de entrenar?',
						a: 'No necesariamente. En muchos casos se puede seguir con parte de la actividad, adaptando la carga. Lo decidimos tras la valoración y lo revisamos según evolucionas.'
					},
					{
						q: '¿Cuándo debo ir al fisio tras una lesión?',
						a: 'Cuanto antes tengas una valoración, antes sabrás qué hacer y qué evitar. Si hay mucha hinchazón, deformidad o no puedes apoyar, acude primero a un servicio médico.'
					},
					{
						q: '¿Atiendes solo a deportistas federados?',
						a: 'No. Atiendo a cualquier persona activa: quien compite, quien sale a correr o al monte los fines de semana y quien quiere empezar a moverse sin lesionarse.'
					},
					{
						q: '¿Cuánto tardaré en volver?',
						a: 'Depende de la lesión, del deporte y de tu punto de partida. Tras la valoración puedo darte una orientación y los criterios que marcarán cada fase.'
					},
					{
						q: '¿Dónde está la consulta?',
						a: 'En Zubitxo Plaza 3, Urnieta, cerca de Hernani, Andoain, Lasarte-Oria y Donostia. Se atiende con cita previa por WhatsApp o teléfono.'
					}
				],
				card: 'Lesiones deportivas y readaptación para volver a entrenar y competir con confianza.'
			},
			eu: {
				seoTitle:
					'Kirol-fisioterapia Urnietan, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Kirol-fisioterapia eta lesioen erreadaptazioa Urnietan. Deusto FCko fisioterapeuta, kirol-erreadaptazioko masterrarekin. Hernani, Andoain eta Donostiatik gertu.',
				label: 'Kirol-fisioterapia',
				heroTitle: 'Kirol-fisioterapia Gipuzkoan',
				heroSubtitle:
					'Kirol-lesioak eta jarduerara itzulera, Urnietan eta zure erritmoan',
				imageAlt: 'Bendaje neuromuskularra kirolari baten belaunean',
				introAlt: 'Orkatilako ariketa banda elastikoarekin',
				whatIsTitle: 'Zer da kirol-fisioterapia?',
				whatIsText:
					'Kirol-fisioterapiak kirolarekin eta jarduera fisikoarekin lotutako lesioak eta ondoezak lantzen ditu: gainkarga edo bihurritu batetik hasi eta ebakuntza baten ondorengo errekuperazioraino. Helburua ez da mina kentzea bakarrik, baizik eta berriro konfiantzaz entrenatu edo lehiatu ahal izatea.',
				detailText:
					'Deusto FCko senior taldeko fisioterapeuta naiz, eta kirol-erreadaptazioko masterra dut. Horri esker, bide osoan lagun zaitzaket: lesioaren balorazioan, behar denean ohatilako tratamenduan eta, batez ere, zure kirolera iritsi arteko karga-progresioan. Berdin dio korrika egiten duzun, futbolean edo pilotan jokatzen duzun, mendira joaten zaren edo CrossFit egiten duzun.',
				sessionTitle: 'Nola lantzen dugu kirol-lesio bat',
				session: [
					{
						title: 'Lesioa ulertu',
						text: 'Nola gertatu zen, zer kirol egiten duzun, zenbat entrenatzen duzun eta zer duzun aurretik. Gunea eta zure kirolak eskatzen dizkizun gaitasunak aztertuko ditut.'
					},
					{
						title: 'Lasaitu eta babestu',
						text: 'Hasierako fasean karga egokituko dugu, ehuna berreskura dadin behar baino gehiago gelditu gabe. Terapia manuala edo puntzio lehorra, egokiak badira.'
					},
					{
						title: 'Gaitasuna berreskuratu',
						text: 'Indarra, mugikortasuna eta kontrola, zure erantzunaren arabera aurrera egiten duten ariketekin, ez egutegi finko baten arabera.'
					},
					{
						title: 'Zure kirolera itzuli',
						text: 'Lasterketa, jauziak, norabide-aldaketak edo keinu espezifikoak pixkanaka sartuko ditugu berriro, urrats bakoitzerako irizpide argiekin.'
					}
				],
				forWhomTitle: 'Maiz ikusten ditudan lesioak',
				forWhom: [
					{
						title: 'Muskulu-lesioak',
						text: 'Zuntz-hausturak eta gainkargak iskiotibialetan, bikietan, kuadrizepsean edo aduktoreetan.'
					},
					{
						title: 'Bihurrituak eta belauna',
						text: 'Orkatilako bihurritua, korrika egitean belauneko mina, eta menisko edo lotailuko ebakuntzaren ondorengo errekuperazioa.'
					},
					{
						title: 'Tendinopatiak',
						text: 'Akilesen tendoia, tendoi errotulianoa, sorbalda edo ukondoa, karga progresiboko plan batekin.'
					},
					{
						title: 'Prebentzioa eta karga',
						text: 'Ondoezak kateatzen badituzu edo geldialdi baten ondoren itzultzen bazara, nola entrenatzen duzun eta zer indartu behar duzun aztertuko dugu.'
					}
				],
				goalsTitle: 'Zer bilatzen dugu',
				goals: [
					'Zer duzun eta zer egiten jarrai dezakezun jakitea',
					'Behar dena bakarrik gelditzea',
					'Lesionatutako gunean indarra eta konfiantza berreskuratzea',
					'Progresio argi batekin entrenatzera itzultzea',
					'Berriro lesionatzeko arriskua gutxitzea'
				],
				safetyTitle: 'Zure ingurunearekin koordinazioa',
				safety: [
					'Traumatologo edo kirol-mediku batek ikusi bazaitu, haren jarraibideekin eta dituzun probekin lan egingo dut. Balorazioan mediku batek berrikustea komeni den zerbait agertzen bada, esango dizut.',
					'Klub edo prestatzaile batekin entrenatzen baduzu, karga koordina dezakegu, errekuperazioa eta entrenamendua norabide berean joan daitezen.'
				],
				faqTitle: 'Kirol-fisioterapiari buruzko ohiko galderak',
				faq: [
					{
						q: 'Entrenatzeari utzi behar diot?',
						a: 'Ez nahitaez. Kasu askotan jardueraren zati batekin jarrai daiteke, karga egokituz. Balorazioaren ondoren erabakiko dugu, eta zure bilakaeraren arabera berrikusiko dugu.'
					},
					{
						q: 'Noiz joan behar dut fisioterapeutarengana lesio baten ondoren?',
						a: 'Zenbat eta lehenago balorazio bat izan, orduan eta lehenago jakingo duzu zer egin eta zer saihestu. Hantura handia, deformazioa edo oina bermatzeko ezintasuna badago, joan lehenengo mediku-zerbitzu batera.'
					},
					{
						q: 'Kirolari federatuak bakarrik artatzen dituzu?',
						a: 'Ez. Pertsona aktibo oro artatzen dut: lehiatzen dena, asteburuetan korrika edo mendira ateratzen dena eta lesionatu gabe mugitzen hasi nahi duena.'
					},
					{
						q: 'Zenbat denbora beharko dut itzultzeko?',
						a: 'Lesioaren, kirolaren eta zure abiapuntuaren araberakoa da. Balorazioaren ondoren orientazio bat eta fase bakoitza markatuko duten irizpideak eman diezazkizuket.'
					},
					{
						q: 'Non dago kontsulta?',
						a: 'Urnietako Zubitxo Plaza 3an, Hernani, Andoain, Lasarte-Oria eta Donostiatik gertu. Aldez aurreko hitzorduarekin artatzen da, WhatsApp edo telefono bidez.'
					}
				],
				card: 'Kirol-lesioak eta erreadaptazioa, konfiantzaz entrenatzera eta lehiatzera itzultzeko.'
			}
		}
	},
	{
		slug: 'ecografia-musculoesqueletica-gipuzkoa',
		image: ConsultaSala2,
		imageLayout: 'portrait',
		imagePosition: '32% 60%',
		introImage: Interview,
		introPosition: 'center center',
		copy: {
			es: {
				seoTitle:
					'Ecografía musculoesquelética en Urnieta, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Ecografía musculoesquelética en consulta en Urnieta para valoración fisioterapéutica de lesiones deportivas, tendinopatías y fisioterapia invasiva guiada. Cerca de Hernani, Andoain y Donostia.',
				label: 'Ecografía musculoesquelética',
				heroTitle: 'Ecografía musculoesquelética en Gipuzkoa',
				heroSubtitle:
					'Valoración por imagen en consulta para lesiones deportivas, tendinopatías y fisioterapia invasiva en Urnieta.',
				imageAlt:
					'Segunda sala de tratamiento de Laguntza Fisioterapia con ecógrafo en consulta, Urnieta',
				introAlt:
					'Valoración clínica y seguimiento en la consulta de Laguntza Fisioterapia en Urnieta',
				whatIsTitle: '¿Qué es la ecografía musculoesquelética?',
				whatIsText:
					'La ecografía musculoesquelética es una herramienta de valoración por imagen en tiempo real, indolora y sin radiación, que permite observar músculos, tendones, ligamentos, bursas y articulaciones directamente en nuestra consulta de Urnieta.',
				detailText:
					'Integrar el ecógrafo en la sesión de fisioterapia complementa la exploración física, permite valorar el tejido en reposo y en movimiento, seguir la evolución de una lesión y aportar referencia visual en técnicas de fisioterapia invasiva cuando están indicadas. Es una herramienta de valoración funcional en fisioterapia y no sustituye a una prueba de radiología ni a un diagnóstico médico.',
				sessionTitle: 'Cómo es una sesión con ecografía musculoesquelética',
				session: [
					{
						title: 'Valoración clínica previa',
						text: 'Hablamos de tus síntomas, cómo aparecieron y qué actividad realizas. Realizo la exploración física habitual para contextualizar lo que vamos a observar.'
					},
					{
						title: 'Exploración ecográfica en consulta',
						text: 'Aplico gel conductor y exploro la zona con la sonda en tiempo real, tanto en reposo como con pruebas dinámicas en movimiento si el caso lo requiere.'
					},
					{
						title: 'Integración en el plan de fisioterapia',
						text: 'Con la información de la exploración física y la imagen, acordamos el tratamiento más adecuado: terapia manual, ejercicio progresivo o técnicas invasivas guiadas cuando proceden.'
					},
					{
						title: 'Seguimiento de la evolución',
						text: 'En lesiones musculares o tendinopatías, la ecografía puede servir de apoyo en revisiones posteriores para valorar cómo responde el tejido junto con tus síntomas y tu capacidad de carga.'
					}
				],
				forWhomTitle: '¿Cuándo suele aportar valor?',
				forWhom: [
					{
						title: 'Lesiones musculares y deportivas',
						text: 'Valoración fisioterapéutica y seguimiento de roturas de fibras, sobrecargas o molestias persistentes en isquiotibiales, gemelos, cuádriceps o aductores.'
					},
					{
						title: 'Tendinopatías',
						text: 'Exploración en consulta del tendón de Aquiles, rotuliano, manguito rotador del hombro o epicóndilo para orientar la progresión de carga.'
					},
					{
						title: 'Ligamentos y articulaciones',
						text: 'Apoyo en la valoración funcional tras esguinces de tobillo, molestias de rodilla, bursitis o sobrecargas articulares.'
					},
					{
						title: 'Apoyo en fisioterapia invasiva',
						text: 'Referencia anatómica en tiempo real cuando se plantean técnicas como la punción seca o la neuromodulación percutánea.'
					}
				],
				goalsTitle: 'Qué buscamos',
				goals: [
					'Complementar la exploración física con imagen en tiempo real en consulta',
					'Valorar músculos y tendones tanto en reposo como en movimiento',
					'Orientar con más criterio la progresión de ejercicio y carga',
					'Aportar referencia visual en técnicas de fisioterapia invasiva cuando están indicadas',
					'Seguir la evolución funcional a lo largo de la recuperación'
				],
				safetyTitle: 'Seguridad y alcance en fisioterapia',
				safety: [
					'Soy fisioterapeuta colegiado (COFPV 3618), graduado en Fisioterapia por la UPNA, con máster en fisioterapia invasiva y máster en readaptación deportiva. La ecografía musculoesquelética funciona mediante ultrasonidos: no emite radiación, no duele y no tiene contraindicaciones generales.',
					'En Laguntza Fisioterapia utilizamos el ecógrafo exclusivamente como apoyo a la valoración funcional fisioterapéutica y como guía en técnicas de fisioterapia. No emitimos informes radiológicos ni sustituimos el diagnóstico médico; si durante la exploración aparece algún hallazgo que conviene que valore un médico o traumatólogo, te lo indicaré.'
				],
				faqTitle: 'Preguntas frecuentes sobre ecografía musculoesquelética',
				faq: [
					{
						q: '¿La ecografía musculoesquelética duele o tiene radiación?',
						a: 'No. Utiliza ultrasonidos, por lo que no emite radiación y es una exploración indolora. Solo notarás el contacto del gel y una ligera presión de la sonda sobre la piel.'
					},
					{
						q: '¿Es lo mismo que una ecografía médica o radiológica?',
						a: 'No. En fisioterapia la ecografía es una herramienta de valoración funcional y de guía para el tratamiento, no una prueba diagnóstica médica ni un informe radiológico. Si necesitas un diagnóstico médico o una prueba reglada, te orientaré para que consultes con tu médico.'
					},
					{
						q: '¿Se realiza dentro de la sesión de fisioterapia?',
						a: 'Sí. El ecógrafo está disponible en la sala 2 de nuestra consulta de Urnieta y lo integramos dentro de la valoración o del seguimiento fisioterapéutico cuando aporta información útil para tu caso.'
					},
					{
						q: '¿Qué lesiones se valoran habitualmente con ecografía?',
						a: 'Sobre todo lesiones musculares deportivas, tendinopatías de hombro, codo, rodilla o Aquiles, esguinces de ligamentos y molestias en tejidos blandos donde interesa observar la estructura en movimiento.'
					},
					{
						q: '¿Dónde se realiza la valoración con ecografía?',
						a: 'En la consulta de Laguntza Fisioterapia, en Zubitxo Plaza 3, Urnieta (Gipuzkoa), cerca de Hernani, Andoain, Lasarte-Oria y Donostia. Se atiende con cita previa por WhatsApp o teléfono.'
					}
				],
				card: 'Valoración fisioterapéutica por imagen en consulta para lesiones deportivas, tendinopatías y técnicas guiadas.'
			},
			eu: {
				seoTitle:
					'Ekografia muskulueskeletikoa Urnietan, Gipuzkoa | Laguntza Fisioterapia',
				seoDescription:
					'Ekografia muskulueskeletikoa Urnietako kontsultan, kirol-lesioen, tendinopatien eta fisioterapia inbaditzaile gidatuaren balorazio fisioterapeutikorako. Hernani, Andoain eta Donostiatik gertu.',
				label: 'Ekografia muskulueskeletikoa',
				heroTitle: 'Ekografia muskulueskeletikoa Gipuzkoan',
				heroSubtitle:
					'Irudi bidezko balorazioa kontsultan kirol-lesioetarako, tendinopatietarako eta fisioterapia inbaditzailerako, Urnietan.',
				imageAlt:
					'Laguntza Fisioterapiaren bigarren tratamendu gela, ekografoarekin kontsultan, Urnietan',
				introAlt:
					'Balorazio klinikoa eta jarraipena Urnietako Laguntza Fisioterapiako kontsultan',
				whatIsTitle: 'Zer da ekografia muskulueskeletikoa?',
				whatIsText:
					'Ekografia muskulueskeletikoa denbora errealeko irudi bidezko balorazio-tresna da, minik eta erradiaziorik gabekoa, muskuluak, tendoiak, lotailuak, boltsak eta artikulazioak gure Urnietako kontsultan bertan ikusteko aukera ematen duena.',
				detailText:
					'Ekografoa fisioterapia-saioan txertatzeak azterketa fisikoa osatzen du, ehuna atsedenaldian zein mugimenduan baloratzeko aukera ematen du, lesio baten bilakaera jarraitzen laguntzen du eta erreferentzia bisuala eskaintzen du fisioterapia inbaditzaileko tekniketan egokiak direnean. Fisioterapiako balorazio funtzionalerako tresna da, eta ez du erradiologia-proba edo mediku-diagnostiko bat ordezkatzen.',
				sessionTitle: 'Nolakoa da ekografia muskulueskeletikoko saio bat',
				session: [
					{
						title: 'Aurretiko balorazio klinikoa',
						text: 'Zure sintomez, nola agertu ziren eta zer jarduera egiten duzun hitz egingo dugu. Ohiko azterketa fisikoa egingo dut, ikusiko dugunari testuingurua emateko.'
					},
					{
						title: 'Azterketa ekografikoa kontsultan',
						text: 'Gel eroalea aplikatu eta gunea zundarekin aztertuko dut denbora errealean, atsedenaldian zein mugimenduko proba dinamikoekin kasuak eskatzen badu.'
					},
					{
						title: 'Fisioterapia-planean txertatzea',
						text: 'Azterketa fisikoaren eta irudiaren informazioarekin, tratamendu egokiena adostuko dugu: terapia manuala, ariketa progresiboa edo teknika inbaditzaile gidatuak egokiak direnean.'
					},
					{
						title: 'Bilakaeraren jarraipena',
						text: 'Muskulu-lesioetan edo tendinopatietan, ekografia lagungarria izan daiteke ondorengo berrikuspenetan, ehunaren erantzuna zure sintomekin eta karga-gaitasunarekin batera baloratzeko.'
					}
				],
				forWhomTitle: 'Noiz izan ohi da lagungarria?',
				forWhom: [
					{
						title: 'Muskulu-lesioak eta kirol-lesioak',
						text: 'Zuntz-hausturen, gainkargen edo iskiotibial, biki, kuadrizeps eta aduktoreetako ondoez iraunkorren balorazio fisioterapeutikoa eta jarraipena.'
					},
					{
						title: 'Tendinopatiak',
						text: 'Akilesen tendoiaren, tendoi errotulianoaren, sorbaldako mahuka birakariaren edo ukondoaren azterketa kontsultan, karga-progresioa bideratzeko.'
					},
					{
						title: 'Lotailuak eta artikulazioak',
						text: 'Balorazio funtzionalerako laguntza orkatilako bihurrituen, belauneko ondoezen, bursitien edo artikulazioetako gainkargen ondoren.'
					},
					{
						title: 'Fisioterapia inbaditzailean laguntza',
						text: 'Denbora errealeko erreferentzia anatomikoa puntzio lehorra edo neuromodulazio perkutaneoa bezalako teknikak planteatzen direnean.'
					}
				],
				goalsTitle: 'Zer bilatzen dugu',
				goals: [
					'Azterketa fisikoa kontsultan bertan denbora errealeko irudiarekin osatzea',
					'Muskuluak eta tendoiak atsedenaldian zein mugimenduan baloratzea',
					'Ariketaren eta kargaren progresioa irizpide gehiagorekin bideratzea',
					'Fisioterapia inbaditzaileko tekniketan erreferentzia bisuala ematea egokiak direnean',
					'Errekuperazioan zehar bilakaera funtzionalaren jarraipena egitea'
				],
				safetyTitle: 'Segurtasuna eta irismena fisioterapian',
				safety: [
					'Fisioterapeuta elkargokidea naiz (COFPV 3618), Nafarroako Unibertsitate Publikoan (UPNA) Fisioterapian graduatua, eta fisioterapia inbaditzaileko masterra eta kirol-erreadaptazioko masterra ditut. Ekografia muskulueskeletikoak ultrasoinuen bidez funtzionatzen du: ez du erradiaziorik ematen, ez du minik ematen eta ez du kontraindikazio orokorrik.',
					'Laguntza Fisioterapian ekografoa fisioterapiako balorazio funtzionalerako eta fisioterapia-tekniketarako gida gisa soilik erabiltzen dugu. Ez dugu erradiologia-txostenik egiten eta ez dugu mediku-diagnostikoa ordezkatzen; azterketan mediku edo traumatologo batek baloratzea komeni den zerbait agertzen bada, esango dizut.'
				],
				faqTitle: 'Ekografia muskulueskeletikoari buruzko ohiko galderak',
				faq: [
					{
						q: 'Ekografia muskulueskeletikoak min ematen du edo erradiaziorik du?',
						a: 'Ez. Ultrasoinuak erabiltzen dituenez, ez du erradiaziorik ematen eta minik gabeko azterketa da. Gelaren kontaktua eta zundaren presio arin bat bakarrik nabarituko dituzu azalean.'
					},
					{
						q: 'Mediku-ekografia edo erradiologia-proba baten berdina da?',
						a: 'Ez. Fisioterapian ekografia balorazio funtzionalerako eta tratamendua gidatzeko tresna bat da, ez mediku-diagnostiko proba edo erradiologia-txosten bat. Mediku-diagnostiko bat edo proba arautu bat behar baduzu, zure medikuarengana jotzea gomendatuko dizut.'
					},
					{
						q: 'Fisioterapia-saioaren barruan egiten da?',
						a: 'Bai. Ekografoa Urnietako gure kontsultako 2. gelan dago eskuragarri, eta balorazioaren edo jarraipen fisioterapeutikoaren barruan txertatzen dugu zure kasurako informazio erabilgarria ematen duenean.'
					},
					{
						q: 'Zer lesio baloratzen dira normalean ekografiarekin?',
						a: 'Batez ere kirol-lesio muskularrak, sorbaldako, ukondoko, belauneko edo Akilesen tendoiko tendinopatiak, lotailuetako bihurrituak eta mugimenduan ikustea interesatzen den ehun bigunetako ondoezak.'
					},
					{
						q: 'Non egiten da ekografia bidezko balorazioa?',
						a: 'Laguntza Fisioterapiako kontsultan, Urnietako Zubitxo Plaza 3an (Gipuzkoa), Hernani, Andoain, Lasarte-Oria eta Donostiatik gertu. Aldez aurreko hitzorduarekin artatzen da, WhatsApp edo telefono bidez.'
					}
				],
				card: 'Irudi bidezko balorazio fisioterapeutikoa kontsultan, kirol-lesioetarako, tendinopatietarako eta teknika gidatuetarako.'
			}
		}
	}
];
